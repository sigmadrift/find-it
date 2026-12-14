import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/model/authStore';
import { fetchProfileByNickname, updateProfile } from '@/lib/api/profile';
import InputForm from '@/features/auth/sign-in/ui/InputForm';
import useSidoList from '@/features/auth/sign-in/hooks/useSidoList';
import useGunguList from '@/features/auth/sign-in/hooks/useGunguList';
import useSidoCode from '@/features/auth/sign-in/hooks/useSidoCode';
import ButtonVariable from '@/shared/ui/buttons/ButtonVariable';
import ButtonSelectItem from '@/shared/ui/select/ButtonSelectItem';
import SelectCategoryList from '@/shared/ui/select/SelectCategoryList';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import AccountFormFrame from '@/pages/account/components/AccountFormFrame';
import { logger } from '@/lib/utils/logger';

/** 소셜 계정으로 처음 가입한 뒤 닉네임과 거주 지역을 받는 화면 */
const ProfileSetupPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const patchUser = useAuthStore((s) => s.patchUser);
  const logout = useAuthStore((s) => s.logout);
  const nicknameRef = useRef(null);

  const [nickname, setNickname] = useState('');
  const [isNicknameVerified, setIsNicknameVerified] = useState(false);
  const [isCheckingNickname, setIsCheckingNickname] = useState(false);
  const [alertNickname, setAlertNickname] = useState<
    '' | 'invalidValue' | 'doubleCheckNickname'
  >('');

  const resetNickname = (value: string) => {
    setNickname(value);
    setAlertNickname('');
    setIsNicknameVerified(false);
  };

  const handleNicknameDoubleCheck = async () => {
    const trimmed = nickname.trim();
    if (!trimmed) {
      setAlertNickname('invalidValue');
      return;
    }
    setIsCheckingNickname(true);
    setAlertNickname('');
    try {
      const records = await fetchProfileByNickname(trimmed);
      const taken = records.some((record) => record.id !== user?.id);
      setAlertNickname(taken ? 'doubleCheckNickname' : '');
      setIsNicknameVerified(!taken);
    } catch (error) {
      logger.error('닉네임 중복 확인 실패', error);
      setAlertNickname('invalidValue');
    } finally {
      setIsCheckingNickname(false);
    }
  };

  // 시/도를 고르면 군/구를 비우고 다시 고르게 한다.
  const [sido, setSido] = useState('');
  const [gungu, setGungu] = useState('');
  const [openList, setOpenList] = useState<'sido' | 'gungu' | null>(null);
  const sidoList = useSidoList();
  const sidoCode = useSidoCode(sido);
  const gunguList = useGunguList(sidoCode || sido);

  const remaining = [
    !isNicknameVerified && '닉네임 중복 확인',
    !(sido && gungu) && '거주 지역 선택'
  ].filter(Boolean);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || remaining.length > 0 || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);
    const changes = { nickname: nickname.trim(), state: sido, city: gungu };
    try {
      await updateProfile(user.id, changes);
      patchUser(changes);
      navigate('/welcome', { replace: true });
    } catch (error) {
      logger.error('가입 마무리 저장 실패', error);
      setSubmitError('저장하지 못했으니 잠시 후 다시 누르세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useHeaderConfig(() => ({ children: '가입 마무리', empty: true }), []);

  return (
    <>
      <AccountFormFrame>
        <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
          가입 마무리
        </h1>
        <p className="text-body text-slate md:mt-2">
          계정을 만들었습니다. 게시판에 보일 닉네임과 거주 지역을 정하면 가입이
          끝납니다.
        </p>
        <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
          <InputForm
            ref={nicknameRef}
            label="닉네임"
            type="text"
            title="nickname"
            placeholder="게시판에 보이는 이름"
            value={nickname}
            onChange={(e) => resetNickname(e.target.value)}
            iconDoubleCheck={true}
            iconDelete={!!nickname}
            onClickDoubleCheck={handleNicknameDoubleCheck}
            onClickDelete={() => resetNickname('')}
            alertCase={alertNickname}
            confirmCase={isNicknameVerified ? 'doubleCheckNickname' : ''}
            disabledDoubleCheck={isCheckingNickname || nickname.trim() === ''}
          />
          <div>
            <p className="text-body text-ink font-semibold">거주 지역</p>
            <div className="mt-1.5">
              <ButtonSelectItem
                firstName={sido || '시/도'}
                secondName={gungu || '군/구'}
                onClickFirst={() => {
                  setGungu('');
                  setOpenList('sido');
                }}
                onClickSecond={() => setOpenList('gungu')}
                disabledSecond={!sido}
              />
            </div>
          </div>
          {submitError && (
            <p role="alert" className="text-body text-lost">
              {submitError}
            </p>
          )}
          <div className="mt-1">
            <ButtonVariable
              buttonText={isSubmitting ? '저장하는 중' : '가입 마치기'}
              variant={
                remaining.length === 0 && !isSubmitting ? 'submit' : 'disabled'
              }
            />
            {remaining.length > 0 && (
              <p className="text-caption text-slate mt-2">
                {remaining.join(', ')}을 마치면 가입이 끝납니다.
              </p>
            )}
          </div>
        </form>
        <p className="text-body text-slate mt-5">
          다른 계정을 쓰려면{' '}
          <button
            type="button"
            onClick={() => {
              void logout().then(() => navigate('/signin', { replace: true }));
            }}
            className="text-signal underline-offset-4 hover:underline"
          >
            로그아웃
          </button>
          하세요.
        </p>
      </AccountFormFrame>
      {openList === 'sido' && (
        <SelectCategoryList
          title="시/도 선택"
          dataList={sidoList}
          getSelectItem={setSido}
          onClose={() => setOpenList(null)}
        />
      )}
      {openList === 'gungu' && (
        <SelectCategoryList
          title="군/구 선택"
          dataList={gunguList}
          getSelectItem={setGungu}
          onClose={() => setOpenList(null)}
        />
      )}
    </>
  );
};

export default ProfileSetupPage;
