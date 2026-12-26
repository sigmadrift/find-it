export type AlertCase =
  | 'doubleCheckEmail'
  | 'doubleCheckNickname'
  | 'doubleCheckPassword'
  | 'invalidValue'
  | 'invalidEmail'
  | 'invalidPassword'
  | 'userEmail'
  | 'userEmailDouble'
  | 'userNicknameDouble'
  | 'nicknameCheckFailed'
  | 'nicknameRejected'
  | 'withdrawFailed';

const ALERT_MESSAGES: Record<Exclude<AlertCase, 'nicknameRejected'>, string> = {
  doubleCheckEmail: '이미 쓰고 있는 이메일입니다.',
  doubleCheckNickname: '이미 쓰고 있는 닉네임입니다.',
  doubleCheckPassword: '비밀번호가 서로 다릅니다.',
  invalidValue: '이메일이나 비밀번호를 다시 확인하세요.',
  invalidEmail: '이메일 형식에 맞게 입력하세요.',
  invalidPassword: '영어, 숫자, 특수문자를 넣어 8자 이상으로 정하세요.',
  userEmail: '이메일을 확인하세요.',
  userEmailDouble: '가입한 이메일과 다릅니다.',
  userNicknameDouble: '내 닉네임과 다릅니다.',
  nicknameCheckFailed: '닉네임을 확인하지 못했습니다. 잠시 뒤 다시 확인하세요.',
  withdrawFailed: '탈퇴하지 못했습니다. 잠시 뒤 다시 시도하세요.'
};

interface AlertTextProps {
  alertCase?: AlertCase | '';
  /** nicknameRejected 일 때 보여 줄, 서버가 준 이유 */
  message?: string;
  id?: string;
}

/** 입력창 아래 오류 문구 */
const AlertText = ({ alertCase, message, id }: AlertTextProps) => {
  if (!alertCase) return null;
  return (
    <p id={id} role="alert" className="text-caption text-lost mt-1.5">
      {alertCase === 'nicknameRejected' ? message : ALERT_MESSAGES[alertCase]}
    </p>
  );
};

export default AlertText;
