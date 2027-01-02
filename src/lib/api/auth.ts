import { logger } from '@/lib/utils/logger';

export interface AuthUser {
  id: string;
  /** 카카오에서 이메일 제공에 동의하지 않은 소셜 가입자는 null이다. */
  email: string | null;
  nickname: string | null;
  state: string | null;
  city: string | null;
  keywords: string | null;
  avatarUrl: string | null;
  /** false면 소셜 계정으로만 가입해 비밀번호가 없다. 이 필드가 없는 옛 응답은 비밀번호가 있다고 본다. */
  hasPassword?: boolean;
  /** 관리자인지. 이 필드가 없는 옛 응답은 관리자가 아니라고 본다. */
  admin?: boolean;
}

interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface SignUpPayload {
  email: string;
  password: string;
  nickname: string;
  state?: string | null;
  city?: string | null;
}

const resolveApiBaseUrl = () => {
  const base = (
    import.meta.env.VITE_API_BASE_URL as string | undefined
  )?.replace(/\/$/, '');
  if (!base) {
    logger.warn('VITE_API_BASE_URL이 없어 같은 출처의 /api 를 부릅니다.');
    return '/api';
  }
  return base;
};

export const API_BASE_URL = resolveApiBaseUrl();

// 서버는 업로드 파일 주소를 자기 출처 기준 경로(/uploads/...)로 준다.
// 프론트와 API 서버의 출처가 달라도 열리도록 응답을 읽을 때 절대 주소로 바꾸고,
// 서버에 다시 보낼 때는 경로로 되돌려 저장값이 호스팅 주소에 묶이지 않게 한다.
const apiOrigin = new URL(API_BASE_URL, window.location.origin).origin;

export const toUploadUrl = (value: string): string =>
  value.startsWith('/') && !value.startsWith('//')
    ? `${apiOrigin}${value}`
    : value;

export const toUploadPath = (value: string): string =>
  value.startsWith(`${apiOrigin}/`) ? value.slice(apiOrigin.length) : value;

const withUploadUrls = (user: AuthUser): AuthUser => ({
  ...user,
  avatarUrl: user.avatarUrl ? toUploadUrl(user.avatarUrl) : user.avatarUrl
});

const API_SECURITY_KEY = import.meta.env.VITE_API_SECURITY_KEY as
  string | undefined;

const STORAGE_KEY = 'findit_auth';

interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

const readTokens = (): StoredTokens | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredTokens) : null;
  } catch {
    return null;
  }
};

const writeTokens = (tokens: StoredTokens) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
};

export const clearTokens = () => {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
};

export const hasToken = () => !!readTokens()?.accessToken;
export const getAccessToken = () => readTokens()?.accessToken;

/** 공용 헤더 (X-API-KEY + 선택적 JSON + Bearer) */
export const buildHeaders = (opts?: {
  json?: boolean;
  auth?: boolean;
}): Record<string, string> => {
  const headers: Record<string, string> = {};
  if (opts?.json) headers['Content-Type'] = 'application/json';
  if (API_SECURITY_KEY) headers['X-API-KEY'] = API_SECURITY_KEY;
  if (opts?.auth) {
    const token = readTokens()?.accessToken;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

/** 서버가 실패로 답한 요청. status는 HTTP 상태 코드이고, 응답을 받지 못했으면 0이다. */
export class AuthError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
  }
}

const parseResponse = async <T>(response: Response): Promise<T> => {
  let json: ApiResponse<T> | null = null;
  try {
    json = (await response.json()) as ApiResponse<T>;
  } catch {
    json = null;
  }
  if (!response.ok || !json || json.success === false) {
    throw new AuthError(
      json?.message || '요청을 처리하지 못했습니다.',
      response.status
    );
  }
  return json.data;
};

// 토큰을 저장하고 사용자를 돌려준다. 이메일 로그인, 가입, 소셜 로그인이 같이 쓴다.
const saveSession = (data: AuthTokenResponse): AuthUser => {
  writeTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken
  });
  return withUploadUrls(data.user);
};

/** 액세스 토큰 만료 시 1회 재발급 후 재시도하는 인증 fetch */
export const authorizedFetch = async (
  path: string,
  init: RequestInit = {},
  retry = true
): Promise<Response> => {
  const doFetch = () =>
    fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        // 파일을 보낼 때는 브라우저가 Content-Type을 정한다.
        ...buildHeaders({
          json: !!init.body && !(init.body instanceof FormData),
          auth: true
        }),
        ...(init.headers as Record<string, string> | undefined)
      }
    });

  let response = await doFetch();
  if (response.status === 401 && retry) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      response = await doFetch();
    }
  }
  return response;
};

// 동시에 여러 요청이 401을 받아도 리프레시는 단 한 번만 수행한다(토큰 회전 레이스 방지).
let refreshPromise: Promise<boolean> | null = null;

const performRefresh = async (): Promise<boolean> => {
  const tokens = readTokens();
  if (!tokens?.refreshToken) return false;
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: buildHeaders({ json: true }),
      body: JSON.stringify({ refreshToken: tokens.refreshToken })
    });
    const data = await parseResponse<AuthTokenResponse>(response);
    writeTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken
    });
    return true;
  } catch (error) {
    logger.warn('토큰 재발급 실패', error);
    clearTokens();
    onSessionExpired?.();
    return false;
  }
};

const tryRefresh = (): Promise<boolean> => {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

// 세션이 만료되어 토큰이 폐기될 때 호출되는 콜백(authStore가 등록).
let onSessionExpired: (() => void) | null = null;
export const setOnSessionExpired = (cb: (() => void) | null) => {
  onSessionExpired = cb;
};

export const login = async (
  email: string,
  password: string
): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: buildHeaders({ json: true }),
    body: JSON.stringify({ email, password })
  });
  return saveSession(await parseResponse<AuthTokenResponse>(response));
};

export const signUp = async (payload: SignUpPayload): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: 'POST',
    headers: buildHeaders({ json: true }),
    body: JSON.stringify({
      email: payload.email,
      password: payload.password,
      nickname: payload.nickname,
      state: payload.state ?? null,
      city: payload.city ?? null
    })
  });
  return saveSession(await parseResponse<AuthTokenResponse>(response));
};

// 소셜 로그인(인가 코드 방식). 클라이언트 ID는 서버에만 있다.
export const OAUTH_PROVIDERS = ['google', 'kakao'] as const;
export type OAuthProvider = (typeof OAUTH_PROVIDERS)[number];

export const isOAuthProvider = (value: unknown): value is OAuthProvider =>
  OAUTH_PROVIDERS.includes(value as OAuthProvider);

/** 서버가 켜 둔 제공자 목록. 모르는 이름은 버린다. */
export const fetchOAuthProviders = async (): Promise<OAuthProvider[]> => {
  const response = await fetch(`${API_BASE_URL}/auth/oauth/providers`, {
    headers: buildHeaders()
  });
  const data = await parseResponse<{ providers?: unknown }>(response);
  const list = Array.isArray(data?.providers) ? data.providers : [];
  return list.filter(isOAuthProvider);
};

/** 제공자 동의 화면 주소와 state를 받는다. */
export const startOAuth = async (
  provider: OAuthProvider,
  redirectUri: string
): Promise<{ authorizationUrl: string; state: string }> => {
  const response = await fetch(`${API_BASE_URL}/auth/oauth/${provider}/start`, {
    method: 'POST',
    headers: buildHeaders({ json: true }),
    body: JSON.stringify({ redirectUri })
  });
  const data = await parseResponse<{
    authorizationUrl?: unknown;
    state?: unknown;
  }>(response);
  const { authorizationUrl, state } = data ?? {};
  if (
    typeof authorizationUrl !== 'string' ||
    typeof state !== 'string' ||
    new URL(authorizationUrl).protocol !== 'https:'
  ) {
    throw new AuthError('동의 화면 주소가 올바르지 않습니다.', response.status);
  }
  return { authorizationUrl, state };
};

/**
 * 인가 코드를 토큰으로 바꾼다. 이메일 로그인과 같은 방식으로 토큰을 저장한다.
 * 응답의 isNewUser는 쓰지 않는다. 닉네임 입력 화면은 user.nickname으로 정한다.
 */
export const loginWithOAuth = async (
  provider: OAuthProvider,
  payload: { code: string; state: string; redirectUri: string }
): Promise<AuthUser> => {
  const response = await fetch(`${API_BASE_URL}/auth/oauth/${provider}/login`, {
    method: 'POST',
    headers: buildHeaders({ json: true }),
    body: JSON.stringify(payload)
  });
  return saveSession(await parseResponse<AuthTokenResponse>(response));
};

export const getMe = async (): Promise<AuthUser> => {
  const response = await authorizedFetch('/auth/me', { method: 'GET' });
  return withUploadUrls(await parseResponse<AuthUser>(response));
};

export const logout = async (): Promise<void> => {
  try {
    await authorizedFetch('/auth/logout', { method: 'POST' }, false);
  } catch (error) {
    logger.warn('로그아웃 요청 실패(토큰은 폐기됨)', error);
  } finally {
    clearTokens();
  }
};

export const changePassword = async (
  currentPassword: string,
  newPassword: string
): Promise<void> => {
  const response = await authorizedFetch('/auth/password', {
    method: 'PATCH',
    body: JSON.stringify({ currentPassword, newPassword })
  });
  await parseResponse<null>(response);
};

export const deleteAccount = async (): Promise<void> => {
  const response = await authorizedFetch('/auth/me', { method: 'DELETE' });
  await parseResponse<null>(response);
  clearTokens();
};

export const requestPasswordReset = async (email: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/auth/request-password-reset`, {
    method: 'POST',
    headers: buildHeaders({ json: true }),
    body: JSON.stringify({ email })
  });
  await parseResponse<null>(response);
};

export const resetPassword = async (
  token: string,
  newPassword: string
): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: buildHeaders({ json: true }),
    body: JSON.stringify({ token, newPassword })
  });
  await parseResponse<null>(response);
};
