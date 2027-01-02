import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AuthError } from '@/lib/api/auth';
import {
  REPORT_REASON_LABELS,
  REPORT_TARGET_LABELS,
  sendReport,
  type ReportReason,
  type ReportTarget
} from '@/lib/api/report';

const DETAIL_MAX = 300;
const REASONS = Object.entries(REPORT_REASON_LABELS) as [
  ReportReason,
  string
][];

const PRIMARY =
  'rounded-control bg-signal text-body hover:bg-signal/90 disabled:bg-line disabled:text-slate disabled:hover:bg-line h-11 px-4 font-semibold text-white transition-colors disabled:cursor-not-allowed';
const SECONDARY =
  'rounded-control border-line bg-paper text-body text-ink hover:bg-ground h-11 border px-4 font-semibold transition-colors';

type Step =
  | { name: 'form'; error?: string }
  | { name: 'sending' }
  | { name: 'done'; title: string; description?: string };

interface ReportDialogProps {
  target: ReportTarget;
  onClose: () => void;
}

/** 글이나 댓글을 신고하는 대화상자. 포커스 가두기와 Esc 닫기는 dialog 요소가 맡는다. */
const ReportDialog = ({ target, onClose }: ReportDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const detailId = useId();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [detail, setDetail] = useState('');
  const [step, setStep] = useState<Step>({ name: 'form' });
  const targetLabel = REPORT_TARGET_LABELS[target.type];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // 닫으면 dialog가 포커스를 신고 버튼으로 돌려주고 close 이벤트로 onClose를 부른다.
  const close = () => dialogRef.current?.close();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reason || step.name === 'sending') return;
    setStep({ name: 'sending' });
    try {
      await sendReport(target, reason, detail);
      setStep({
        name: 'done',
        title: '신고했어요',
        description: '관리자가 확인할게요.'
      });
    } catch (error) {
      if (error instanceof AuthError && error.status === 409) {
        setStep({ name: 'done', title: `이미 신고한 ${targetLabel}이에요` });
        return;
      }
      setStep({
        name: 'form',
        error:
          error instanceof AuthError && error.status === 429
            ? '신고를 너무 자주 보냈어요. 1분 뒤에 다시 시도해 주세요.'
            : error instanceof AuthError
              ? error.message
              : '신고를 보내지 못했어요. 잠시 후 다시 시도해 주세요.'
      });
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="rounded-surface border-line bg-paper text-ink backdrop:bg-ink/40 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-[440px] overflow-y-auto border p-5"
    >
      {step.name === 'done' ? (
        <>
          <h2 id={titleId} className="text-lead font-bold">
            {step.title}
          </h2>
          {step.description && (
            <p className="text-body text-slate mt-1.5">{step.description}</p>
          )}
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              autoFocus
              aria-describedby={titleId}
              onClick={close}
              className={PRIMARY}
            >
              닫기
            </button>
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <h2 id={titleId} className="text-lead font-bold">
            {targetLabel} 신고
          </h2>
          <fieldset className="mt-3">
            <legend className="text-body text-slate">
              신고하는 이유를 하나 골라 주세요.
            </legend>
            <div className="mt-1.5">
              {REASONS.map(([value, label]) => (
                <label
                  key={value}
                  className="text-lead flex min-h-11 cursor-pointer items-center gap-2.5"
                >
                  <input
                    type="radio"
                    name="report-reason"
                    value={value}
                    checked={reason === value}
                    onChange={() => setReason(value)}
                    className="accent-signal h-4 w-4 shrink-0"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="text-body mt-3 flex items-baseline justify-between">
            <label htmlFor={detailId} className="font-semibold">
              자세한 내용 (선택)
            </label>
            <span className="text-caption text-slate tabular-nums">
              {detail.length}/{DETAIL_MAX}
            </span>
          </div>
          <textarea
            id={detailId}
            rows={3}
            maxLength={DETAIL_MAX}
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            className="rounded-control border-line bg-paper text-lead focus:border-signal focus:ring-signal mt-2 block w-full resize-y border px-3 py-2.5 transition-colors outline-none focus:ring-1"
          />
          {step.name === 'form' && step.error && (
            <p role="alert" className="text-body text-lost mt-2">
              {step.error}
            </p>
          )}
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={close} className={SECONDARY}>
              취소
            </button>
            <button
              type="submit"
              disabled={!reason || step.name === 'sending'}
              className={PRIMARY}
            >
              {step.name === 'sending' ? '보내는 중' : '신고 보내기'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
};

export default ReportDialog;
