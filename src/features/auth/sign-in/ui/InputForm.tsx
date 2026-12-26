import { forwardRef, useId, useState } from 'react';
import { CircleX, Eye, EyeOff } from 'lucide-react';
import AlertText, { type AlertCase } from '@/shared/ui/feedback/AlertText';
import ConfirmText, { type ConfirmCase } from '@/shared/ui/feedback/ConfirmText';

interface InputFormProps {
  /** 입력창 위에 보이는 이름 */
  label: string;
  type?: string;
  /** input의 name */
  title: string;
  placeholder?: string;
  value: string;
  alertCase?: AlertCase | '';
  alertMessage?: string;
  confirmCase?: ConfirmCase | '';

  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  iconDoubleCheck?: boolean;
  iconDelete?: boolean;
  iconEyeToggle?: boolean;
  onClickDoubleCheck?: () => void;
  onClickDelete?: () => void;
  onClickEye?: () => void;
  disabledDoubleCheck?: boolean;
}

const ICON_BUTTON =
  'rounded-control text-slate hover:text-ink flex h-9 w-9 shrink-0 items-center justify-center transition-colors';

// 비밀번호 보기 버튼. 보이는 상태는 부모의 type과 함께 바뀐다.
const EyeToggle = ({ onClickEye }: { onClickEye?: () => void }) => {
  const [isEyeOn, setIsEyeOn] = useState(false);
  const toggleEye = () => {
    setIsEyeOn((prev) => !prev);
    onClickEye?.();
  };
  return (
    <button
      type="button"
      onClick={toggleEye}
      aria-label={isEyeOn ? '비밀번호 숨기기' : '비밀번호 보기'}
      aria-pressed={isEyeOn}
      className={ICON_BUTTON}
    >
      {isEyeOn ? (
        <Eye size={18} strokeWidth={1.75} aria-hidden />
      ) : (
        <EyeOff size={18} strokeWidth={1.75} aria-hidden />
      )}
    </button>
  );
};

const InputForm: React.ForwardRefRenderFunction<
  HTMLInputElement,
  InputFormProps
> = (
  {
    label,
    type = 'text',
    title,
    placeholder,
    value,
    alertCase,
    alertMessage,
    confirmCase,
    onChange,
    iconDoubleCheck,
    iconDelete,
    iconEyeToggle,
    onClickDoubleCheck,
    onClickDelete,
    onClickEye,
    disabledDoubleCheck
  },
  ref
) => {
  const inputId = useId();
  const alertId = useId();

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && typeof ref === 'object' && ref?.current) {
      ref.current.blur();
    }
  };

  return (
    <div>
      <label htmlFor={inputId} className="text-body text-ink font-semibold">
        {label}
      </label>
      <div className="mt-1.5 flex gap-2">
        <div
          className={`rounded-control bg-paper focus-within:border-signal focus-within:ring-signal flex h-11 min-w-0 flex-1 items-center border pr-1 transition-colors focus-within:ring-1 ${
            alertCase ? 'border-lost' : 'border-line'
          }`}
        >
          <input
            id={inputId}
            className="text-lead text-ink placeholder:text-slate h-full min-w-0 flex-1 bg-transparent px-3 outline-none"
            ref={ref}
            type={type}
            name={title}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            onKeyDown={handleKeyDown}
            aria-invalid={alertCase ? true : undefined}
            aria-describedby={alertCase ? alertId : undefined}
          />
          {iconDelete && (
            <button
              type="button"
              onClick={onClickDelete}
              aria-label={`${label} 지우기`}
              className={ICON_BUTTON}
            >
              <CircleX size={18} strokeWidth={1.75} aria-hidden />
            </button>
          )}
          {iconEyeToggle && <EyeToggle onClickEye={onClickEye} />}
        </div>
        {iconDoubleCheck && (
          <button
            type="button"
            onClick={onClickDoubleCheck}
            disabled={disabledDoubleCheck}
            className="rounded-control border-line bg-paper text-body text-ink hover:bg-ground disabled:bg-ground disabled:text-slate h-11 shrink-0 border px-3 font-semibold transition-colors disabled:cursor-not-allowed"
          >
            중복 확인
          </button>
        )}
      </div>
      <AlertText alertCase={alertCase} message={alertMessage} id={alertId} />
      <ConfirmText confirmCase={confirmCase} />
    </div>
  );
};

const InputFormRef = forwardRef(InputForm);
export default InputFormRef;
