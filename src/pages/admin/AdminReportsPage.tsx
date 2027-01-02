import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth/model/authStore';
import {
  REPORT_TARGET_LABELS,
  decideReport,
  fetchReports,
  type ReportAction,
  type ReportStatus,
  type ReportedItem
} from '@/lib/api/report';
import { getTimeDiff } from '@/lib/utils/getTimeDiff';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import EmptyState from '@/shared/ui/EmptyState';
import Pager from '@/shared/ui/Pager';
import QueryState from '@/shared/ui/QueryState';
import Segmented from '@/shared/ui/Segmented';

const TABS: { value: ReportStatus; label: string }[] = [
  { value: 'OPEN', label: '처리 대기' },
  { value: 'RESOLVED', label: '처리 완료' }
];

const TEXT_LINK = 'text-signal underline-offset-4 hover:underline';
const BADGE =
  'rounded-control border-line text-caption inline-flex items-center border px-1.5 whitespace-nowrap';
const BUTTON =
  'rounded-control border-line bg-paper text-body hover:bg-ground disabled:bg-ground disabled:text-slate h-11 border px-4 font-semibold transition-colors disabled:cursor-not-allowed';

interface ReportCardProps {
  item: ReportedItem;
  busy: boolean;
  /** 없으면 이미 처리한 신고라 단추를 두지 않는다. */
  onDecide?: (action: ReportAction) => void;
}

const ReportCard = ({ item, busy, onDecide }: ReportCardProps) => {
  const label = REPORT_TARGET_LABELS[item.target.type];

  const handleRemove = () => {
    if (window.confirm(`이 ${label}을 삭제할까요? 되돌릴 수 없어요.`)) {
      onDecide?.('REMOVE');
    }
  };

  return (
    <li className="rounded-surface border-line bg-paper border p-4">
      <div className="flex items-center gap-2">
        <span className={`${BADGE} text-slate`}>{label}</span>
        {item.hidden && <span className={`${BADGE} text-lost`}>숨겨짐</span>}
        {item.resolution && (
          <span className={`${BADGE} text-slate`}>
            {item.resolution === 'REMOVE' ? '삭제함' : '문제없음'}
          </span>
        )}
        <span className="text-body text-ink ml-auto font-semibold tabular-nums">
          신고 {item.reportCount.toLocaleString('ko-KR')}건
        </span>
      </div>

      <h2 className="text-lead text-ink mt-2 font-bold">{item.postTitle}</h2>
      <p className="text-body text-ink mt-1 whitespace-pre-wrap">
        {item.excerpt}
      </p>
      <p className="text-body text-slate mt-2 flex flex-wrap gap-x-3">
        {item.authorNickname && <span>작성자 {item.authorNickname}</span>}
        {item.targetDeleted ? (
          <span>지워진 {label}이에요</span>
        ) : (
          <Link to={`/postdetail/${item.postId}`} className={TEXT_LINK}>
            원문 보기
          </Link>
        )}
      </p>

      <div className="border-line mt-3 border-t pt-3">
        <ul
          aria-label="신고 이유"
          className="text-body text-ink flex flex-wrap gap-x-3 gap-y-1"
        >
          {item.reasons.map((reason) => (
            <li key={reason.label}>
              {reason.label}{' '}
              <span className="text-slate tabular-nums">{reason.count}건</span>
            </li>
          ))}
        </ul>
        {item.details.length > 0 && (
          <ul
            aria-label="신고한 사람이 적은 내용"
            className="rounded-control bg-ground text-body text-ink mt-2 space-y-1.5 px-3 py-2"
          >
            {item.details.map((detail, index) => (
              <li key={index} className="whitespace-pre-wrap">
                {detail}
              </li>
            ))}
          </ul>
        )}
        <p className="text-caption text-slate mt-2 flex flex-wrap gap-x-3 tabular-nums">
          <time dateTime={item.firstReportedAt}>
            첫 신고 {getTimeDiff({ createdAt: item.firstReportedAt })}
          </time>
          <time dateTime={item.lastReportedAt}>
            마지막 신고 {getTimeDiff({ createdAt: item.lastReportedAt })}
          </time>
          {item.resolvedAt && (
            <time dateTime={item.resolvedAt}>
              처리 {getTimeDiff({ createdAt: item.resolvedAt })}
            </time>
          )}
        </p>
      </div>

      {onDecide && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onDecide('KEEP')}
            className={`${BUTTON} text-ink`}
          >
            {item.hidden ? '문제없음, 다시 보이기' : '문제없음, 그대로 두기'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleRemove}
            className={`${BUTTON} text-lost`}
          >
            삭제하기
          </button>
        </div>
      )}
    </li>
  );
};

const ReportBoard = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<ReportStatus>('OPEN');
  const [page, setPage] = useState(0);

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['adminReports', status, page],
    queryFn: () => fetchReports(status, page),
    // 쪽을 넘길 때만 앞 목록을 남긴다. 처리 대기와 처리 완료의 목록은 섞이지 않게 한다.
    placeholderData: (previous, query) =>
      query?.queryKey[1] === status ? previous : undefined
  });

  const decision = useMutation({
    mutationFn: ({
      item,
      action
    }: {
      item: ReportedItem;
      action: ReportAction;
    }) => decideReport(item.target, action),
    onError: (error) => alert(error.message),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['adminReports'] })
  });

  // 마지막 쪽의 신고를 다 처리해 그 쪽이 없어지면 남은 마지막 쪽으로 옮긴다.
  const totalPages = data?.totalPages ?? 0;
  useEffect(() => {
    if (data && page > 0 && page >= totalPages) {
      setPage(Math.max(0, totalPages - 1));
    }
  }, [data, page, totalPages]);

  let doneMessage = '';
  if (decision.isSuccess) {
    const { item, action } = decision.variables;
    const label = REPORT_TARGET_LABELS[item.target.type];
    if (action === 'REMOVE') doneMessage = `${label}을 삭제했어요.`;
    else if (item.hidden) doneMessage = `${label}을 다시 보이게 했어요.`;
    else doneMessage = `${label}을 그대로 두었어요.`;
  }

  return (
    <>
      <Segmented
        label="처리 상태"
        options={TABS}
        value={status}
        onChange={(next) => {
          setStatus(next);
          setPage(0);
          decision.reset();
        }}
      />
      <p role="status" className="text-body text-slate mt-4 empty:mt-0">
        {doneMessage}
      </p>
      <div className="mt-4">
        <QueryState
          isLoading={isLoading}
          isError={isError}
          onRetry={() => void refetch()}
          loadingFallback={
            <p className="text-body text-slate">신고를 불러오는 중이에요.</p>
          }
        >
          {data?.items.length === 0 ? (
            <EmptyState
              title={
                status === 'OPEN'
                  ? '처리할 신고가 없어요.'
                  : '아직 처리한 신고가 없어요.'
              }
              description={
                status === 'OPEN'
                  ? '새 신고가 들어오면 여기에 나와요.'
                  : '처리한 신고는 여기에 모여요.'
              }
            />
          ) : (
            <ul className="space-y-3">
              {data?.items.map((item) => (
                <ReportCard
                  key={`${item.target.type}-${item.target.id}`}
                  item={item}
                  busy={decision.isPending || isFetching}
                  onDecide={
                    status === 'OPEN'
                      ? (action) => decision.mutate({ item, action })
                      : undefined
                  }
                />
              ))}
            </ul>
          )}
        </QueryState>
      </div>
      <Pager
        page={page}
        totalPages={totalPages}
        busy={isFetching}
        onChange={setPage}
      />
    </>
  );
};

const AdminReports = () => {
  const isAdmin = useAuthStore((s) => s.user?.admin === true);

  useHeaderConfig(
    () => ({ isShowPrev: true, children: '신고 처리', empty: true }),
    []
  );

  return (
    <div className="min-h-nav-safe">
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-16 md:px-6 md:pt-10">
        <h1 className="text-display text-ink mb-6 hidden font-bold md:block">
          신고 처리
        </h1>
        <div className="max-w-[720px]">
          {isAdmin ? (
            <ReportBoard />
          ) : (
            <EmptyState
              title="관리자만 볼 수 있는 화면이에요."
              action={
                <Link to="/" className={TEXT_LINK}>
                  홈으로 가기
                </Link>
              }
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
