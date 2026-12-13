export type ConfirmCase = 'doubleCheckEmail' | 'doubleCheckNickname';

const CONFIRM_MESSAGES: Record<ConfirmCase, string> = {
  doubleCheckEmail: '쓸 수 있는 이메일입니다.',
  doubleCheckNickname: '쓸 수 있는 닉네임입니다.'
};

interface ConfirmTextProps {
  confirmCase?: ConfirmCase | '';
}

/** 입력창 아래 확인 문구 */
const ConfirmText = ({ confirmCase }: ConfirmTextProps) => {
  if (!confirmCase) return null;
  return (
    <p role="status" className="text-caption text-signal mt-1.5">
      {CONFIRM_MESSAGES[confirmCase]}
    </p>
  );
};

export default ConfirmText;
