import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchOAuthProviders, type OAuthProvider } from '@/lib/api/auth';
import { beginOAuth, startFailureMessage } from '@/features/auth/oauth/oauthFlow';
import { logger } from '@/lib/utils/logger';

// 카카오는 버튼 문구를 디자인 지침이 정한 것 중에서 써야 한다.
const BUTTON_LABEL: Record<OAuthProvider, string> = {
  google: 'Google로 계속하기',
  kakao: '카카오 로그인'
};

// 공식 Google "G" 로고(표준 색)
const GoogleLogo = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden>
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

// 카카오 말풍선 심벌(#000000)
const KakaoSymbol = () => (
  <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden>
    <path
      fill="#000000"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.00002 0.599976C4.02917 0.599976 0 3.71296 0 7.55226C0 9.94002 1.55847 12.0452 3.93152 13.2969L2.93303 16.9443C2.84481 17.2666 3.21341 17.5236 3.49646 17.3368L7.87334 14.4481C8.2427 14.4837 8.61808 14.5046 9.00002 14.5046C13.9705 14.5046 18 11.3917 18 7.55226C18 3.71296 13.9705 0.599976 9.00002 0.599976Z"
    />
  </svg>
);

// 두 버튼만 브랜드 지침의 색을 쓴다. 높이·모서리·글자는 화면의 다른 버튼과 같다.
const BUTTON: Record<OAuthProvider, { className: string; logo: JSX.Element }> =
  {
    google: {
      className: 'border border-[#747775] bg-white text-[#1F1F1F]',
      logo: <GoogleLogo />
    },
    kakao: {
      className: 'bg-[#FEE500] text-black/85',
      logo: <KakaoSymbol />
    }
  };

interface SocialLoginButtonsProps {
  /** 이메일 폼 앞 구분선에 붙는 말. 예: "이메일로 로그인" */
  dividerLabel: string;
  /** 로그인 뒤 돌아갈 경로 */
  from: string | null;
}

/** 서버가 켜 둔 제공자 버튼. 목록을 못 받거나 비면 구분선까지 아무것도 그리지 않는다. */
const SocialLoginButtons = ({
  dividerLabel,
  from
}: SocialLoginButtonsProps) => {
  const { data: providers } = useQuery({
    queryKey: ['oauthProviders'],
    queryFn: fetchOAuthProviders,
    retry: false,
    staleTime: Infinity
  });
  const [leaving, setLeaving] = useState<OAuthProvider | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  if (!providers?.length) return null;

  const handleClick = (provider: OAuthProvider) => {
    setLeaving(provider);
    setStartError(null);
    beginOAuth(provider, from).catch((error: unknown) => {
      logger.warn('소셜 로그인 시작 실패', error);
      setLeaving(null);
      setStartError(startFailureMessage(provider, error));
    });
  };

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-2">
        {providers.map((provider) => (
          <button
            key={provider}
            type="button"
            onClick={() => handleClick(provider)}
            disabled={leaving !== null}
            aria-busy={leaving === provider}
            className={`rounded-control text-body flex h-11 w-full items-center justify-center gap-2.5 px-4 font-semibold transition hover:brightness-95 disabled:cursor-wait disabled:opacity-70 ${BUTTON[provider].className}`}
          >
            {BUTTON[provider].logo}
            {BUTTON_LABEL[provider]}
          </button>
        ))}
      </div>
      {startError && (
        <p role="alert" className="text-body text-lost mt-2">
          {startError}
        </p>
      )}
      <div className="mt-6 flex items-center gap-3">
        <span className="text-caption text-slate shrink-0">{dividerLabel}</span>
        <span className="bg-line h-px flex-1" aria-hidden />
      </div>
    </div>
  );
};

export default SocialLoginButtons;
