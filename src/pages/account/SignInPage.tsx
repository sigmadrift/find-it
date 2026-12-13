import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/model/authStore';
import InputForm from '@/features/auth/sign-in/ui/InputForm';
import ButtonVariable from '@/shared/ui/buttons/ButtonVariable';
import SocialLoginButtons from '@/features/auth/oauth/SocialLoginButtons';
import AccountFormFrame from '@/pages/account/components/AccountFormFrame';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { logger } from '@/lib/utils/logger';

//알럿창 타입 정의
type AlertProps =
  | 'doubleCheckEmail'
  | 'doubleCheckNickname'
  | 'doubleCheckPassword'
  | 'invalidValue'
  | 'invalidEmail'
  | 'invalidPassword'
  | 'userEmail'
  | 'userEmailDouble'
  | '';

const SignIn = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // 인증가드(useAuthGuard)가 넘긴 원래 경로. 로그인 후 그쪽으로 복귀.
  // 소셜 로그인 콜백이 실패하면 oauthError에 알릴 문장을 담아 돌려보낸다.
  const { from, oauthError } =
    (location.state as { from?: string; oauthError?: string } | null) ?? {};
  const login = useAuthStore((s) => s.login);
  // 변수
  const [emailValue, setEmailValue] = useState('');
  const [passwordValue, setPasswordValue] = useState('');
  const [passwordType, setPasswordType] = useState('password');

  const [alertEmail, setAlertEmail] = useState<AlertProps>();
  const [alertPassword, setAlertPassword] = useState<AlertProps>();

  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // 입력 함수
  const handleEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const newValue = e.target.value;
    setEmailValue(newValue);
    setAlertEmail('');
  };
  const handlePassword = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setPasswordValue(newValue);
    setAlertPassword('');
  };

  // 비밀번호 눈 보이기
  const handleEyePassword = () => {
    setPasswordType((current) =>
      current === 'password' ? 'text' : 'password'
    );
  };

  // 삭제 버튼
  const handleDeleteEmail = () => {
    setEmailValue('');
    setAlertEmail('');
  };
  const handleDeletePassword = () => {
    setPasswordValue('');
    setAlertPassword('');
  };
  // 로그인 버튼 활성화 조건 : 빈문자열만 아니면 됨
  const [variant, setVariant] = useState<'submit' | 'disabled'>('disabled');
  useEffect(() => {
    if (emailValue.trim() !== '' && passwordValue !== '') {
      setVariant('submit');
    } else {
      setVariant('disabled');
    }
  }, [emailValue, passwordValue]);

  // 최종 로그인 버튼
  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAlertEmail('');
    setAlertPassword('');

    try {
      await login(emailValue.trim(), passwordValue);
      navigate(from ?? '/', { replace: true });
    } catch (error) {
      logger.warn('로그인 실패', error);
      setAlertPassword('invalidValue');
    }
  };
  // 마크업
  useHeaderConfig(() => ({ isShowPrev: true }), []);

  return (
    <AccountFormFrame>
      <h1 className="text-title text-ink md:text-display font-bold">로그인</h1>
      <p className="text-body text-slate mt-2">
        로그인하면 북마크와 키워드 알림을 쓸 수 있습니다.
      </p>

      {oauthError && (
        <p role="alert" className="text-body text-lost mt-5">
          {oauthError}
        </p>
      )}

      <SocialLoginButtons dividerLabel="이메일로 로그인" from={from ?? null} />

      <form className="mt-6" onSubmit={handleSignIn}>
        <div className="flex flex-col gap-4">
          <InputForm
            ref={emailRef}
            label="이메일"
            type="email"
            title="useremail"
            placeholder="name@example.com"
            value={emailValue}
            onChange={handleEmail}
            iconDelete={!!emailValue}
            onClickDelete={handleDeleteEmail}
            alertCase={alertEmail}
          />
          <InputForm
            ref={passwordRef}
            label="비밀번호"
            type={passwordType}
            title="userpassword"
            value={passwordValue}
            onChange={handlePassword}
            iconDelete={!!passwordValue}
            iconEyeToggle={true}
            onClickDelete={handleDeletePassword}
            onClickEye={handleEyePassword}
            alertCase={alertPassword}
          />
        </div>

        <div className="mt-6">
          <ButtonVariable buttonText="로그인" variant={variant} />
        </div>
      </form>

      <p className="text-body text-slate mt-5">
        계정이 없으면 먼저{' '}
        <Link
          to="/signup"
          state={from ? { from } : undefined}
          className="text-signal underline-offset-4 hover:underline"
        >
          회원가입
        </Link>
        하세요.
      </p>
    </AccountFormFrame>
  );
};

export default SignIn;
