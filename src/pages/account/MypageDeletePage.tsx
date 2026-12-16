import { useEffect, useRef, useState } from 'react';
import InputForm from '@/features/auth/sign-in/ui/InputForm';
import ButtonVariable from '@/shared/ui/buttons/ButtonVariable';
import ModalComp from '@/shared/ui/modal/ModalComp';
import AlertText from '@/shared/ui/feedback/AlertText';
import { useAuthStore } from '@/features/auth/model/authStore';
import { deleteAccount } from '@/lib/api/auth';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import AccountFormFrame from '@/pages/account/components/AccountFormFrame';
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
  | 'userNicknameDouble'
  | '';

const MypageDelete = () => {
  const user = useAuthStore((s) => s.user);
  // 이메일 없이 소셜로 가입한 사용자는 닉네임으로 확인한다.
  const confirmBy = user?.email
    ? {
        label: '이메일',
        value: user.email,
        type: 'email',
        guide: '가입한 이메일'
      }
    : {
        label: '닉네임',
        value: user?.nickname ?? '',
        type: 'text',
        guide: '닉네임'
      };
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
  const [deleting, setDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [variant, setVariant] = useState<'submit' | 'disabled'>('disabled');
  useEffect(() => {
    if (
      !deleting &&
      emailValue !== '' &&
      emailCheckValue !== '' &&
      emailCheckValue === emailValue
    ) {
      setVariant('submit');
    } else {
      setVariant('disabled');
    }
  }, [emailValue, emailCheckValue, deleting]);

  const [isModalOpen, setIsModalOpen] = useState(false);

  // 서버가 탈퇴를 마친 뒤에만 완료 창을 띄운다. 실패하면 계정이 그대로이므로 화면에 알리고 다시 시도하게 한다.
  const deleteData = async () => {
    if (!userId || deleting) return;
    setDeleting(true);
    setDeleteFailed(false);
    try {
      await deleteAccount();
      setIsModalOpen(true);
    } catch (error) {
      logger.error('회원 탈퇴 실패', error);
      setDeleteFailed(true);
    } finally {
      setDeleting(false);
    }
  };

  const isComplete = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (emailValue !== confirmBy.value) {
      setAlertEmail(user?.email ? 'userEmailDouble' : 'userNicknameDouble');
    } else {
      setAlertEmail('');
      deleteData();
    }
  };
  // 로그인 상태는 완료 창을 닫을 때 비운다. 먼저 비우면 로그인이 필요한 이 화면이 로그인 화면으로 바뀐다.
  const onClickConfirm = () => {
    setIsModalOpen(false);
    useAuthStore.setState({ user: null, status: 'guest' });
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
    <>
      <AccountFormFrame>
        <h1 className="text-title text-ink md:text-display font-bold">
          회원 탈퇴
        </h1>
        <p className="text-body text-ink mt-2">
          탈퇴하면 계정을 되돌릴 수 없습니다.
        </p>
        <p className="text-body text-slate mt-1">
          확인을 위해 {confirmBy.guide}을 두 번 입력하세요.
        </p>
        <form className="mt-6 flex flex-col gap-4" onSubmit={isComplete}>
          <InputForm
            ref={emailRef}
            label={confirmBy.label}
            type={confirmBy.type}
            title="useremail"
            value={emailValue}
            onChange={handleEmail}
            iconDelete={!!emailValue}
            onClickDelete={handleDeleteEmail}
            alertCase={alertEmail}
          />
          <InputForm
            ref={emailCheckRef}
            label={`${confirmBy.label} 확인`}
            type={confirmBy.type}
            title="useremailCheck"
            value={emailCheckValue}
            onChange={handleEmailCheck}
            iconDelete={!!emailCheckValue}
            onClickDelete={handleDeleteEmailCheck}
          />
          <div className="mt-2">
            <ButtonVariable buttonText="탈퇴하기" variant={variant} />
            <AlertText alertCase={deleteFailed ? 'withdrawFailed' : ''} />
          </div>
        </form>
      </AccountFormFrame>
      {isModalOpen && (
        <ModalComp
          children="탈퇴했습니다."
          confirmText="홈으로"
          onClickConfirm={onClickConfirm}
        />
      )}
    </>
  );
};

export default MypageDelete;
