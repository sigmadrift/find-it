import { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description?: string;
  /** 다음에 할 일(링크·버튼) */
  action?: ReactNode;
}

const EmptyState = ({ title, description, action }: EmptyStateProps) => {
  return (
    <div className="rounded-surface border border-line bg-paper px-5 py-8">
      <p className="text-lead font-semibold text-ink">{title}</p>
      {description && (
        <p className="mt-1.5 text-body text-slate">{description}</p>
      )}
      {action && (
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-body">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
