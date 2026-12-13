interface ButtonVariableProps {
  buttonText: string;
  /** submit: 주 버튼, disabled: 누를 수 없는 주 버튼, lineStyle: 보조 버튼 */
  variant: 'submit' | 'disabled' | 'lineStyle';
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'reset' | 'submit';
}

const BASE =
  'rounded-control text-body h-11 w-full px-4 font-semibold transition-colors';

// 주 버튼은 signal로 꽉 차고, 누를 수 없으면 line으로 꽉 찬 회색 버튼이 된다.
// 테두리만 남기면 비활성 입력칸과 같아 보여 버튼으로 읽히지 않는다.
const PRIMARY =
  'bg-signal hover:bg-signal/90 disabled:bg-line disabled:text-slate disabled:hover:bg-line text-white disabled:cursor-not-allowed';

const VARIANT_CLASS = {
  submit: PRIMARY,
  disabled: PRIMARY,
  lineStyle: 'border-line bg-paper text-ink hover:bg-ground border'
};

const ButtonVariable = ({
  buttonText,
  variant,
  onClick,
  type
}: ButtonVariableProps) => (
  <button
    type={type ?? (variant === 'submit' ? 'submit' : 'button')}
    onClick={onClick}
    disabled={variant === 'disabled'}
    className={`${BASE} ${VARIANT_CLASS[variant]}`}
  >
    {buttonText}
  </button>
);

export default ButtonVariable;
