import {
  AuthError,
  hasToken,
  isOAuthProvider,
  startOAuth,
  type OAuthProvider
} from '@/lib/api/auth';
import { useAuthStore } from '@/features/auth/model/authStore';
import { needsProfileSetup } from '@/features/auth/model/useProfileSetupGate';
import { logger } from '@/lib/utils/logger';

export const PROVIDER_NAME: Record<OAuthProvider, string> = {
  google: 'Google',
  kakao: '카카오'
};

// 동의 화면으로 떠나기 전에 남겨 두고, 돌아온 콜백에서 한 번만 꺼내 쓴다.
interface PendingLogin {
  provider: OAuthProvider;
  state: string;
  from: string | null;
}

const PENDING_KEY = 'findit_oauth_pending';

const takePending = (): PendingLogin | null => {
  try {
    const raw = window.sessionStorage.getItem(PENDING_KEY);
    window.sessionStorage.removeItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as PendingLogin) : null;
  } catch {
    return null;
  }
};

const redirectUriFor = (provider: OAuthProvider) =>
  `${window.location.origin}/auth/callback/${provider}`;

/** 서버에서 동의 화면 주소를 받아 그리로 떠난다. 실패하면 던진다. */
export const beginOAuth = async (
  provider: OAuthProvider,
  from: string | null
) => {
  const { authorizationUrl, state } = await startOAuth(
    provider,
    redirectUriFor(provider)
  );
  const pending: PendingLogin = { provider, state, from };
  window.sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  window.location.assign(authorizationUrl);
};

type Failure =
  | 'cancelled'
  | 'providerError'
  | 'stateMismatch'
  | 'badCode'
  | 'unauthorized'
  | 'unavailable'
  | 'providerDown'
  | 'tooMany'
  | 'unknown';

// 로그인 화면에 띄울 한 문장: 무슨 일이 있었는지와 다음에 할 일.
const FAILURE_MESSAGE: Record<Failure, (name: string) => string> = {
  cancelled: (name) =>
    `${name} 로그인을 취소했으니 계속하려면 버튼을 다시 누르세요.`,
  providerError: (name) =>
    `${name}에서 로그인을 마치지 못했으니 잠시 후 버튼을 다시 누르세요.`,
  stateMismatch: () =>
    '로그인 요청이 만료됐으니 버튼을 다시 눌러 처음부터 하세요.',
  badCode: (name) =>
    `${name}에서 받은 인증 정보가 만료됐으니 버튼을 다시 눌러 처음부터 하세요.`,
  unauthorized: (name) =>
    `${name} 계정을 확인하지 못했으니 버튼을 다시 눌러 처음부터 하세요.`,
  unavailable: (name) =>
    `지금은 ${name} 로그인을 쓸 수 없으니 이메일로 로그인하세요.`,
  providerDown: (name) =>
    `${name} 서버가 응답하지 않으니 잠시 후 다시 시도하세요.`,
  tooMany: () => '로그인 요청이 너무 잦으니 1분 뒤에 다시 누르세요.',
  unknown: () => '로그인하지 못했으니 잠시 후 다시 시도하세요.'
};

const FAILURE_BY_STATUS: Record<number, Failure> = {
  400: 'badCode',
  401: 'unauthorized',
  404: 'unavailable',
  429: 'tooMany',
  502: 'providerDown'
};

const failureOf = (error: unknown): Failure =>
  FAILURE_BY_STATUS[error instanceof AuthError ? error.status : 0] ?? 'unknown';

/** 버튼을 눌렀는데 동의 화면으로 떠나지 못했을 때 버튼 아래에 띄울 문장 */
export const startFailureMessage = (
  provider: OAuthProvider,
  error: unknown
) => {
  const failure = failureOf(error);
  const name = PROVIDER_NAME[provider];
  return failure === 'tooMany' || failure === 'unavailable'
    ? FAILURE_MESSAGE[failure](name)
    : `${name} 로그인을 시작하지 못했으니 잠시 후 다시 누르세요.`;
};

export type OAuthOutcome =
  | { kind: 'signedIn'; needsProfile: boolean; from: string | null }
  | { kind: 'alreadySignedIn' }
  | { kind: 'failed'; message: string; from: string | null };

const complete = async (
  providerParam: string | undefined,
  search: string
): Promise<OAuthOutcome> => {
  const pending = takePending();
  const from = pending?.from ?? null;
  const provider = isOAuthProvider(providerParam) ? providerParam : null;
  const name = provider ? PROVIDER_NAME[provider] : '소셜';
  const fail = (failure: Failure): OAuthOutcome => ({
    kind: 'failed',
    message: FAILURE_MESSAGE[failure](name),
    from
  });

  const params = new URLSearchParams(search);
  const error = params.get('error');
  if (error)
    return fail(error === 'access_denied' ? 'cancelled' : 'providerError');

  // 이미 쓴 콜백 주소로 다시 들어왔고 그때 로그인을 마쳤다면 조용히 넘어간다.
  if (!pending && hasToken()) return { kind: 'alreadySignedIn' };

  const code = params.get('code');
  const state = params.get('state');
  if (
    !provider ||
    !code ||
    !pending ||
    pending.provider !== provider ||
    pending.state !== state
  ) {
    return fail('stateMismatch');
  }

  try {
    const user = await useAuthStore.getState().oauthLogin(provider, {
      code,
      state,
      redirectUri: redirectUriFor(provider)
    });
    return { kind: 'signedIn', needsProfile: needsProfileSetup(user), from };
  } catch (err) {
    logger.warn('소셜 로그인 실패', err);
    return fail(failureOf(err));
  }
};

// 콜백 주소 하나에 login은 한 번만 부른다. StrictMode에서 effect가 두 번 돌아도
// 같은 약속을 받는다. 새로고침이면 남겨 둔 state가 이미 지워져 다시 부르지 않는다.
const attempts = new Map<string, Promise<OAuthOutcome>>();

export const completeOAuth = (provider: string | undefined, search: string) => {
  const key = `${provider}${search}`;
  let attempt = attempts.get(key);
  if (!attempt) {
    attempt = complete(provider, search);
    attempts.set(key, attempt);
  }
  return attempt;
};
