import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PasswordResetFormCard from '@/pages/account/components/password-change/PasswordResetFormCard';
import { hasToken } from '@/lib/api/auth';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';

const ResetPasswordPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const resetToken = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('token');
  }, [location.search]);

  const canRenderForm = Boolean(resetToken);

  useEffect(() => {
    if (canRenderForm) return;
    navigate(hasToken() ? '/' : '/signin', { replace: true });
  }, [canRenderForm, navigate]);

  useHeaderConfig(
    () => ({ isShowPrev: true, children: '비밀번호 재설정', empty: true }),
    []
  );

  if (!canRenderForm) {
    return null;
  }

  return (
    <main id="main-content" className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <div className="max-w-[440px]">
          <PasswordResetFormCard token={resetToken as string} />
        </div>
      </div>
    </main>
  );
};

export default ResetPasswordPage;
