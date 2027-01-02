import { AuthError, authorizedFetch } from '@/lib/api/auth';

export const REPORT_REASON_LABELS = {
  SPAM: '스팸·광고',
  ABUSE: '욕설·비방',
  PERSONAL_INFO: '개인정보 노출',
  FRAUD: '사기 의심',
  OTHER: '기타'
} as const;
export type ReportReason = keyof typeof REPORT_REASON_LABELS;

export interface ReportTarget {
  type: 'POST' | 'COMMENT';
  id: string;
}

export const REPORT_TARGET_LABELS: Record<ReportTarget['type'], string> = {
  POST: '글',
  COMMENT: '댓글'
};

export type ReportStatus = 'OPEN' | 'RESOLVED';
export type ReportAction = 'KEEP' | 'REMOVE';

/** 신고가 들어온 글이나 댓글 하나. 같은 대상에 들어온 신고를 서버가 묶어 준다. */
export interface ReportedItem {
  target: ReportTarget;
  postId: string;
  postTitle: string;
  excerpt: string;
  /** 지워진 글이나 댓글이면 null이다. */
  authorNickname: string | null;
  reportCount: number;
  reasons: { label: string; count: number }[];
  details: string[];
  hidden: boolean;
  firstReportedAt: string;
  lastReportedAt: string;
  /** 처리하기 전이면 null이다. */
  resolution: ReportAction | null;
  resolvedAt: string | null;
  /** 신고된 글이나 댓글이 지워졌는지. */
  targetDeleted: boolean;
}

export interface ReportPage {
  items: ReportedItem[];
  totalElements: number;
  totalPages: number;
}

interface ReportedItemApi {
  targetType: ReportTarget['type'];
  targetId: string;
  postId: string;
  postTitle?: string | null;
  excerpt?: string | null;
  authorNickname?: string | null;
  reportCount: number;
  reasons?: { reason: string; count: number }[] | null;
  details?: string[] | null;
  hidden?: boolean | null;
  firstReportedAt: string;
  lastReportedAt: string;
  resolution?: ReportAction | null;
  resolvedAt?: string | null;
  targetDeleted?: boolean | null;
}

const toReportedItem = (r: ReportedItemApi): ReportedItem => ({
  target: { type: r.targetType, id: r.targetId },
  postId: r.postId,
  postTitle: r.postTitle || '제목 없음',
  excerpt: r.excerpt ?? '',
  authorNickname: r.authorNickname ?? null,
  reportCount: r.reportCount,
  reasons: (r.reasons ?? []).map(({ reason, count }) => ({
    label: REPORT_REASON_LABELS[reason as ReportReason] ?? reason,
    count
  })),
  details: r.details ?? [],
  hidden: r.hidden ?? false,
  firstReportedAt: r.firstReportedAt,
  lastReportedAt: r.lastReportedAt,
  resolution: r.resolution ?? null,
  resolvedAt: r.resolvedAt ?? null,
  targetDeleted: r.targetDeleted ?? false
});

// 실패한 응답을 서버 문구와 상태 코드가 담긴 오류로 던진다.
const ensureOk = async (response: Response, fallback: string) => {
  if (response.ok) return;
  const json = (await response.json().catch(() => null)) as {
    message?: string;
  } | null;
  throw new AuthError(json?.message || fallback, response.status);
};

/** 글이나 댓글을 신고한다. 이미 신고한 대상이면 status 409인 AuthError를 던진다. */
export const sendReport = async (
  target: ReportTarget,
  reason: ReportReason,
  detail: string
): Promise<void> => {
  const path =
    target.type === 'POST'
      ? `/community/${target.id}/reports`
      : `/community/comments/${target.id}/reports`;
  const response = await authorizedFetch(path, {
    method: 'POST',
    body: JSON.stringify({ reason, detail: detail.trim() || undefined })
  });
  await ensureOk(
    response,
    '신고를 보내지 못했어요. 잠시 후 다시 시도해 주세요.'
  );
};

/** 신고 목록(관리자만). */
export const fetchReports = async (
  status: ReportStatus,
  page: number
): Promise<ReportPage> => {
  const response = await authorizedFetch(
    `/admin/reports?status=${status}&page=${page}&size=20`,
    { method: 'GET' }
  );
  await ensureOk(response, '신고 목록을 불러오지 못했어요.');
  const json = (await response.json()) as {
    data?: ReportedItemApi[] | null;
    totalElements?: number;
    totalPages?: number;
  };
  return {
    items: (json.data ?? []).map(toReportedItem),
    totalElements: json.totalElements ?? 0,
    totalPages: json.totalPages ?? 0
  };
};

/** 신고를 처리한다(관리자만). KEEP은 다시 보이게 하고 REMOVE는 지운다. */
export const decideReport = async (
  target: ReportTarget,
  action: ReportAction
): Promise<void> => {
  const response = await authorizedFetch(
    `/admin/reports/${target.type}/${target.id}/decision`,
    { method: 'POST', body: JSON.stringify({ action }) }
  );
  await ensureOk(response, '처리하지 못했어요. 잠시 후 다시 시도해 주세요.');
};
