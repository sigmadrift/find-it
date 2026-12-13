import { useEffect, useRef, useState } from 'react';
import InputForm from '@/features/auth/sign-in/ui/InputForm';
import ButtonVariable from '@/shared/ui/buttons/ButtonVariable';
import ModalComp from '@/shared/ui/modal/ModalComp';
import { useAuthStore } from '@/features/auth/model/authStore';
import { deleteAccount } from '@/lib/api/auth';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { logger } from '@/lib/utils/logger';

// 타입 정의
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

const MypageDelete = () => {
  const user = useAuthStore((s) => s.user);
  const userEmail = user?.email ?? '';
  const userId = user?.id ?? '';

  const [emailValue, setEmailValue] = useState('');
  const [emailCheckValue, setEmailCheckValue] = useState('');
  const [alertEmail, setAlertEmail] = useState<AlertProps>();

  const emailRef = useRef(null);
  const emailCheckRef = useRef(null);

  const handleEmail = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const newValue = e.target.value;
    setEmailValue(newValue);
    setAlertEmail('');
  };
  const handleEmailCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    const newValue = e.target.value;
    setEmailCheckValue(newValue);
  };

  const handleDeleteEmail = () => {
    setEmailValue('');
    setAlertEmail('');
  };
  const handleDeleteEmailCheck = () => {
    setEmailCheckValue('');
  };
  const [variant, setVariant] = useState<'submit' | 'disabled'>('disabled');
  useEffect(() => {
    if (
      emailValue !== '' &&
      emailCheckValue !== '' &&
      emailCheckValue === emailValue
    ) {
      setVariant('submit');
    } else {
      setVariant('disabled');
    }
  }, [emailValue, emailCheckValue]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const deleteData = async () => {
    if (!userId) return;
    try {
      await deleteAccount();
      useAuthStore.setState({ user: null, status: 'guest' });
    } catch (error) {
      logger.error('사용자 데이터 삭제 오류', error);
    }
  };

  const isComplete = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (emailValue !== userEmail) {
      setAlertEmail('userEmailDouble');
    } else {
      setAlertEmail('');
      deleteData();
      setIsModalOpen(true);
    }
  };
  const onClickConfirm = () => {
    setIsModalOpen(false);
    window.location.href = '/';
  };

  useHeaderConfig(
    () => ({
      isShowPrev: true,
      children: '',
      empty: true
    }),
    []
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <div className="max-w-[440px]">
          <h1 className="text-title text-ink md:text-display font-bold">
            회원 탈퇴
          </h1>
          <p className="text-body text-ink mt-2">
            탈퇴하면 계정을 되돌릴 수 없습니다.
          </p>
          <p className="text-body text-slate mt-1">
            확인을 위해 가입한 이메일을 두 번 입력하세요.
          </p>
          <form className="mt-6 flex flex-col gap-4" onSubmit={isComplete}>
            <InputForm
              ref={emailRef}
              label="이메일"
              type="email"
              title="useremail"
              value={emailValue}
              onChange={handleEmail}
              iconDelete={!!emailValue}
              onClickDelete={handleDeleteEmail}
              alertCase={alertEmail}
            />
            <InputForm
              ref={emailCheckRef}
              label="이메일 확인"
              type="email"
              title="useremailCheck"
              value={emailCheckValue}
              onChange={handleEmailCheck}
              iconDelete={!!emailCheckValue}
              onClickDelete={handleDeleteEmailCheck}
            />
            <div className="mt-2">
              <ButtonVariable buttonText="탈퇴하기" variant={variant} />
            </div>
          </form>
        </div>
      </div>
      {isModalOpen && (
        <ModalComp
          children="탈퇴했습니다."
          confirmText="홈으로"
          onClickConfirm={onClickConfirm}
        />
      )}
    </div>
  );
};

export default MypageDelete;
