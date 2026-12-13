import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { isOAuthProvider } from '@/lib/api/auth';
import { completeOAuth, PROVIDER_NAME } from '@/features/auth/oauth/oauthFlow';
import { PROFILE_SETUP_PATH } from '@/features/auth/model/useProfileSetupGate';
import AccountFormFrame from '@/pages/account/components/AccountFormFrame';

/** 제공자 동의 화면에서 돌아오는 곳: /auth/callback/:provider?code=..&state=.. */
const OAuthCallbackPage = () => {
  const { provider } = useParams();
  const { search } = useLocation();
  const navigate = useNavigate();
  const name = isOAuthProvider(provider) ? PROVIDER_NAME[provider] : '소셜';

  useEffect(() => {
    let active = true;
    void completeOAuth(provider, search).then((outcome) => {
      if (!active) return;
      switch (outcome.kind) {
        case 'failed':
          navigate('/signin', {
            replace: true,
            state: {
              oauthError: outcome.message,
              from: outcome.from ?? undefined
            }
          });
          break;
        case 'alreadySignedIn':
          navigate('/', { replace: true });
          break;
        case 'signedIn':
          navigate(
            outcome.needsProfile ? PROFILE_SETUP_PATH : (outcome.from ?? '/'),
            { replace: true }
          );
      }
    });
    return () => {
      active = false;
    };
  }, [provider, search, navigate]);

  return (
    <AccountFormFrame>
      <div role="status">
        <h1 className="text-title text-ink md:text-display font-bold">
          {name} 계정을 확인하는 중입니다
        </h1>
        <p className="text-body text-slate mt-2">
          확인이 끝나면 다음 화면으로 넘어갑니다.
        </p>
      </div>
    </AccountFormFrame>
  );
};

export default OAuthCallbackPage;
