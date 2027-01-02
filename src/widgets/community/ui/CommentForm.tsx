import { FormEvent, useEffect, useRef, useState } from 'react';

interface CommentFormProps {
  inputId: string;
  noun: '댓글' | '답글';
  /** 비밀로 남기면 누가 볼 수 있는지. 없으면 비밀 선택을 두지 않는다. */
  secretHint?: string;
  defaultSecret?: boolean;
  /** 나타날 때 입력창으로 포커스를 옮긴다. */
  focusOnMount?: boolean;
  /** 등록에 성공하면 true. 실패하면 쓴 내용을 그대로 둔다. */
  onSubmit: (content: string, secret: boolean) => Promise<boolean>;
}

/** 댓글과 답글이 함께 쓰는 입력 한 줄 */
const CommentForm = ({
  inputId,
  noun,
  secretHint,
  defaultSecret = false,
  focusOnMount = false,
  onSubmit
}: CommentFormProps) => {
  const [text, setText] = useState('');
  const [isSecret, setIsSecret] = useState(defaultSecret);
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!focusOnMount) return;
    inputRef.current?.focus({ preventScroll: true });
    formRef.current?.scrollIntoView({ block: 'nearest' });
  }, [focusOnMount]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || submitting) return;
    setSubmitting(true);
    const saved = await onSubmit(content, isSecret && Boolean(secretHint));
    setSubmitting(false);
    if (saved) setText('');
  };

  return (
    // 모바일 아래 내비에 가리지 않을 만큼 스크롤 여백을 둔다.
    <form ref={formRef} onSubmit={handleSubmit} className="scroll-my-24">
      {secretHint && (
        <label className="text-body text-ink mb-2 flex w-fit cursor-pointer items-start gap-2">
          <input
            type="checkbox"
            checked={isSecret}
            onChange={(e) => setIsSecret(e.target.checked)}
            className="accent-signal mt-0.5 h-4 w-4 shrink-0"
          />
          <span className="flex flex-wrap items-baseline gap-x-2">
            비밀 {noun}
            <span className="text-caption text-slate">{secretHint}</span>
          </span>
        </label>
      )}
      <div className="flex items-center gap-2">
        <label htmlFor={inputId} className="sr-only">
          {noun}
        </label>
        <input
          id={inputId}
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`${noun}을 입력하세요`}
          className="rounded-control border-line bg-paper text-lead text-ink placeholder:text-slate focus:border-signal focus:ring-signal h-11 min-w-0 flex-1 border px-3 outline-none transition-colors focus:ring-1"
        />
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="rounded-control bg-signal text-body hover:bg-signal/90 disabled:border-line disabled:bg-ground disabled:text-slate disabled:hover:bg-ground h-11 shrink-0 px-4 font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:border"
        >
          {noun} 등록
        </button>
      </div>
    </form>
  );
};

export default CommentForm;
