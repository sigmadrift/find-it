interface ButtonVariableProps {
  buttonText: string;
  /** submit: 주 버튼, disabled: 누를 수 없는 주 버튼, lineStyle: 보조 버튼 */
  variant: 'submit' | 'disabled' | 'lineStyle';
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'reset' | 'submit';
}

const BASE =
  'rounded-control text-body h-11 w-full px-4 font-semibold transition-colors';

// 주 버튼은 signal로 꽉 차고, 누를 수 없으면 테두리만 있는 ground 면이 된다.
const PRIMARY =
  'bg-signal hover:bg-signal/90 disabled:border-line disabled:bg-ground disabled:text-slate disabled:hover:bg-ground text-white disabled:cursor-not-allowed disabled:border';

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
