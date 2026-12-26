import {
  getNicknameRejection,
  updateProfile,
  type ProfileChanges
} from '@/lib/api/profile';
import { useAuthStore } from '@/features/auth/model/authStore';
import { requestPasswordReset } from '@/lib/api/auth';
import { Link } from 'react-router-dom';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GUNGU_BY_SIDO, SIDO_LIST } from '@/features/auth/sign-in/constants/regions';
import InputForm from '@/features/auth/sign-in/ui/InputForm';
import ButtonVariable from '@/shared/ui/buttons/ButtonVariable';
import ButtonSelectItem from '@/shared/ui/select/ButtonSelectItem';
import SelectCategoryList from '@/shared/ui/select/SelectCategoryList';
import ModalComp from '@/shared/ui/modal/ModalComp';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import AccountFormFrame from '@/pages/account/components/AccountFormFrame';
import { logger } from '@/lib/utils/logger';

// 타입 정의
type AlertProps =
  | 'doubleCheckNickname'
  | 'doubleCheckPassword'
  | 'invalidValue'
  | 'invalidPassword'
  | 'nicknameCheckFailed'
  | 'nicknameRejected'
  | '';
type ConfirmProps = 'doubleCheckEmail' | 'doubleCheckNickname' | '';

const MypageEdit = () => {
  const user = useAuthStore((s) => s.user);
  const patchUser = useAuthStore((s) => s.patchUser);
    // 유효성 검사
  const [userNickname, setUserNickname] = useState('');
  const [userId, setUserId] = useState('');
  const [userSido, setUserSido] = useState('');
  const [userGungu, setUserGungu] = useState('');
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    if (!user) return;
    setUserId(user.id);
    setUserEmail(user.email ?? '');
    setUserNickname(user.nickname ?? '');
    setUserSido(user.state ?? '');
    setUserGungu(user.city ?? '');
  }, [user]);

    // 입력값

  const [nicknameValue, setNicknameValue] = useState('');
  const [valiNickDouble, setValiNickDouble] = useState(false);
  const [alertNickname, setAlertNickname] = useState<AlertProps>();
  const [confirmNickname, setConfirmNickname] = useState<ConfirmProps>();
  const [isSendingPasswordReset, setIsSendingPasswordReset] = useState(false);
  const [passwordResetMessage, setPasswordResetMessage] = useState<string | null>(null);

  const nicknameRef = useRef(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  //닉네임 입력 & 중복검사 문구 지우기, 중복검사 상태 지우기
  const handleNickname = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setNicknameValue(newValue);
    setAlertNickname('');
    setConfirmNickname('');
    setValiNickDouble(false);
  };

  const [nicknameRejection, setNicknameRejection] = useState('');
  // 닉네임 중복확인
  const handleDoubleCheckNickname = async () => {
    try {
      const trimmed = nicknameValue.trim();
      if (trimmed === '') {
        setAlertNickname('invalidValue');
        setValiNickDouble(false);
        return;
      }

      const rejection = await getNicknameRejection(trimmed);
      if (rejection) {
        setNicknameRejection(rejection);
        setAlertNickname('nicknameRejected');
        setConfirmNickname('');
        setValiNickDouble(false);
        return;
      }

      setAlertNickname('');
      setConfirmNickname('doubleCheckNickname');
      setValiNickDouble(true);
    } catch (error) {
      logger.error('닉네임 중복 확인에 실패했습니다.', error);
      setAlertNickname('nicknameCheckFailed');
      setConfirmNickname('');
      setValiNickDouble(false);
    }
  };
  // 삭제 버튼
  const handleDeleteNickname = () => {
    setNicknameValue('');
    setAlertNickname('');
    setConfirmNickname('');
    setValiNickDouble(false);
    setSubmit(false);
  };

  const handleSendPasswordReset = () => {
    if (!userEmail) {
      alert('계정 이메일 정보를 찾을 수 없습니다.');
      return;
    }

    setPasswordResetMessage(null);
    setIsSendingPasswordReset(true);

    void (async () => {
      try {
        await requestPasswordReset(userEmail);
        setPasswordResetMessage(
          '재설정 메일을 보냈습니다. 메일함을 확인하세요.'
        );
      } catch (error) {
        logger.error('비밀번호 재설정 메일 전송 실패', error);
        setPasswordResetMessage('메일을 보내지 못했습니다. 잠시 후 다시 시도하세요.');
      } finally {
        setIsSendingPasswordReset(false);
      }
    })();
  };

    // 지역 선택 버튼

  // 대분류 버튼 클릭시 대분류 리스트 랜더링 & 소분류 비활성화 & 소분류 초기화
  const [renderFirstList, setRenderFirstList] = useState(false);
  const [disabledSecond, setDisabledSecond] = useState(true);
  const handleFirstItem = () => {
    setRenderFirstList(true);
    setSelectSecondItem('');
    setDisabledSecond(true);
  };
  // 소분류 버튼 클릭시 소분류 리스트 랜더링
  const [renderSecondList, setRenderSecondList] = useState(false);
  const handleSecondItem = () => {
    setRenderSecondList(true);
  };

  // 렌더된 리스트 (SelectCategoryList 컴포넌트) 에서 찍은거 가져오기
  // // 첫번째 아이템 리스트
  const [selectFirstItem, setSelectFirstItem] = useState('');
  const handleSelectFirstItem = (item: string) => {
    setSelectFirstItem(item);
    setSelectSecondItem(''); // 시/도가 바뀌면 군/구를 다시 고른다
  };
  // 두번째 아이템 리스트
  const [selectSecondItem, setSelectSecondItem] = useState('');
  const handleSelectSecondItem = (item: string) => {
    setSelectSecondItem(item);
  };
  const secondItemList = GUNGU_BY_SIDO[selectFirstItem] ?? [];

  // 완료 조건
  const [submit, setSubmit] = useState(false);

  useEffect(() => {
    const hasNicknameChange = nicknameValue.trim() !== '' && valiNickDouble;
    const hasLocationChange =
      selectFirstItem.trim() !== '' && selectSecondItem.trim() !== '';

    setSubmit(hasNicknameChange || hasLocationChange);
  }, [nicknameValue, valiNickDouble, selectFirstItem, selectSecondItem]);
  //완료 버튼 & 서버 보내고 모달창 뜨우기
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [PWModalOpen, setPWModalOpen] = useState(false);

  const buttonSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userId) {
      logger.warn('사용자 정보를 찾을 수 없어 프로필을 수정할 수 없습니다.');
      return;
    }

    const profileUpdates: ProfileChanges = {};
    if (nicknameValue.trim() && valiNickDouble) {
      profileUpdates.nickname = nicknameValue.trim();
    }
    if (selectFirstItem && selectSecondItem) {
      profileUpdates.state = selectFirstItem;
      profileUpdates.city = selectSecondItem;
    }

    try {
      if (Object.keys(profileUpdates).length > 0) {
        await updateProfile(userId, profileUpdates);
        patchUser({
          ...(profileUpdates.nickname !== undefined && {
            nickname: profileUpdates.nickname
          }),
          ...(profileUpdates.state !== undefined && {
            state: profileUpdates.state
          }),
          ...(profileUpdates.city !== undefined && { city: profileUpdates.city })
        });
      }

      setIsModalOpen(true);
    } catch (error) {
      logger.error('프로필 수정 페이지 통신 오류', error);
      setPWModalOpen(true);
    }
  };
  const onClickConfirm = () => {
    setPWModalOpen(false);
    setIsModalOpen(false);
    window.location.href = '/mypage';
  };

  const handleHeaderSubmit = useCallback(() => {
    formRef.current?.requestSubmit();
  }, []);

  useHeaderConfig(
    () => ({
      isShowPrev: true,
      children: '정보 수정',
      isShowSubmit: submit,
      onSubmitClick: handleHeaderSubmit
    }),
    [submit, handleHeaderSubmit]
  );

  // 마크업
  return (
    <>
      <AccountFormFrame>
        <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
          정보 수정
        </h1>
        <form ref={formRef} className="md:mt-2" onSubmit={buttonSubmit}>
          {/* 모바일은 칸마다 paper 면에 올리고, 넓은 화면은 틀의 면 하나에 둔다. */}
          <div className="rounded-surface border-line bg-paper divide-line divide-y border md:rounded-none md:border-0 md:bg-transparent">
            <div className="p-4 md:px-0">
              <InputForm
                ref={nicknameRef}
                label="닉네임"
                type="text"
                title="nickname"
                placeholder={userNickname}
                value={nicknameValue}
                onChange={handleNickname}
                iconDoubleCheck={true}
                iconDelete={!!nicknameValue}
                onClickDoubleCheck={handleDoubleCheckNickname}
                onClickDelete={handleDeleteNickname}
                alertCase={alertNickname}
                alertMessage={nicknameRejection}
                confirmCase={confirmNickname}
                disabledDoubleCheck={!nicknameValue}
              />
            </div>
            <div className="p-4 md:px-0">
              <p className="text-body text-ink font-semibold">비밀번호</p>
              {user?.hasPassword === false ? (
                <p className="text-body text-slate mt-1">
                  소셜 계정으로 가입해 비밀번호가 없습니다. 로그인할 때는 가입한
                  소셜 계정 버튼을 누르세요.
                </p>
              ) : (
                <>
                  <p className="text-body text-slate mt-1">
                    가입한 이메일로 재설정 링크를 보냅니다. 링크에서 새 비밀번호를
                    정하세요.
                  </p>
                  <button
                    type="button"
                    onClick={handleSendPasswordReset}
                    disabled={isSendingPasswordReset}
                    className="rounded-control border-line bg-paper text-body text-ink hover:bg-ground disabled:bg-ground disabled:text-slate mt-3 h-9 border px-3 font-semibold transition-colors disabled:cursor-not-allowed"
                  >
                    {isSendingPasswordReset ? '보내는 중' : '재설정 메일 보내기'}
                  </button>
                  {passwordResetMessage && (
                    <p role="status" className="text-body text-ink mt-2">
                      {passwordResetMessage}
                    </p>
                  )}
                </>
              )}
            </div>
            <div className="p-4 md:px-0">
              <p className="text-body text-ink font-semibold">거주 지역</p>
              <div className="mt-1.5">
                <ButtonSelectItem
                  firstName={selectFirstItem || userSido || '시/도'}
                  secondName={
                    selectSecondItem ||
                    (!selectFirstItem && userGungu) ||
                    '군/구'
                  }
                  onClickFirst={handleFirstItem}
                  onClickSecond={handleSecondItem}
                  disabledSecond={disabledSecond}
                />
              </div>
            </div>
          </div>

          {/* 모바일은 헤더의 완료 버튼으로 저장한다. */}
          <div className="mt-6 hidden md:block">
            <ButtonVariable
              buttonText="저장"
              variant={submit ? 'submit' : 'disabled'}
            />
          </div>

          <p className="text-body text-slate mt-6">
            더 쓰지 않으려면{' '}
            <Link
              to="/mypagedelete"
              className="text-signal underline-offset-4 hover:underline"
            >
              회원 탈퇴
            </Link>
            를 할 수 있습니다.
          </p>
        </form>
      </AccountFormFrame>
      {renderFirstList && (
        <SelectCategoryList
          title="시/도 선택"
          dataList={SIDO_LIST}
          getSelectItem={handleSelectFirstItem} // 선택 아이템 가져옴
          onClose={() => setRenderFirstList(false)} // 바깥 영역 누르면 사라짐
        />
      )}
      {renderSecondList && (
        <SelectCategoryList
          title="군/구 선택"
          dataList={secondItemList}
          getSelectItem={handleSelectSecondItem}
          onClose={() => setRenderSecondList(false)}
        />
      )}
      {isModalOpen && (
        <ModalComp
          children="정보를 저장했습니다."
          confirmText="확인"
          onClickConfirm={onClickConfirm}
        />
      )}
      {PWModalOpen && (
        <ModalComp
          children="저장하지 못했습니다. 잠시 후 다시 시도하세요."
          confirmText="확인"
          onClickConfirm={onClickConfirm}
        />
      )}
    </>
  );
};

export default MypageEdit;
