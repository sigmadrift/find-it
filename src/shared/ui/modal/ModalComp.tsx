import { useId, type ReactNode } from 'react';

interface ModalCompProps {
  children: ReactNode;
  confirmText: string;
  onClickConfirm: () => void;
}

/** 알림 한 줄과 확인 버튼 하나만 있는 대화상자 */
const ModalComp = ({ children, confirmText, onClickConfirm }: ModalCompProps) => {
  const messageId = useId();
  return (
    <div className="bg-ink/40 fixed inset-0 z-[10001] flex items-center justify-center px-4">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-describedby={messageId}
        className="rounded-surface border-line bg-paper w-full max-w-[360px] border p-5"
      >
        <p id={messageId} className="text-lead text-ink">
          {children}
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            autoFocus
            onClick={onClickConfirm}
            className="rounded-control bg-signal text-body hover:bg-signal/90 h-11 px-4 font-semibold text-white transition-colors"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalComp;
