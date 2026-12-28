import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, ChevronLeft, Phone, Share2 } from 'lucide-react';
import KakaoMap from '@/shared/ui/KakaoMap';
import { mapTarget } from '@/entities/item/model/mapTarget';
import { LoadError } from '@/shared/ui/QueryState';
import { ItemPhoto } from '@/shared/ui/item/CategoryThumb';
import { getCategoryIcon } from '@/shared/config/categoryMeta';
import formatDisplayDate from '@/lib/utils/formatDisplayDate';
import { getSearchId } from '@/lib/utils/getAPIData';
import { lostSearchId } from '@/lib/utils/lostAPIData';
import { logger } from '@/lib/utils/logger';
import { useAuthGuard } from '@/features/auth/model/useAuthGuard';
import { useBookmarkStore } from '@/features/bookmark/model/bookmarkStore';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import type { ItemKind } from '@/entities/item/model/itemRow';
import type { DetailData } from '@/types/types';

const KIND: Record<
  ItemKind,
  {
    label: string;
    labelClass: string;
    placeLabel: string;
    dateLabel: string;
    listPath: string;
    fetch: (id: string) => Promise<DetailData>;
  }
> = {
  get: {
    label: '습득물',
    labelClass: 'text-signal',
    placeLabel: '보관 장소',
    dateLabel: '습득일',
    listPath: '/getlist',
    fetch: getSearchId
  },
  lost: {
    label: '분실물',
    labelClass: 'text-lost',
    placeLabel: '분실 장소',
    dateLabel: '분실일',
    listPath: '/lostlist',
    fetch: lostSearchId
  }
};

const PAGE = 'mx-auto w-full max-w-[1120px] px-4 pt-5 md:px-6 md:pt-8';
const SECONDARY_BUTTON =
  'rounded-control border-line bg-paper text-body hover:bg-ground flex h-11 items-center justify-center gap-2 border px-4 font-semibold transition-colors';

const canNativeShare = () =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function';

type ShareResult = 'copied' | 'failed' | null;

/** 공유 시트를 연다. 공유 시트가 없는 브라우저에서는 주소를 복사한다. */
const shareLink = async (title: string): Promise<ShareResult> => {
  const url = window.location.href;
  if (canNativeShare()) {
    try {
      await navigator.share({ title, url });
      return null;
    } catch (error) {
      // 사용자가 공유 시트를 닫은 경우다. 복사로 넘어가지 않는다.
      if (error instanceof DOMException && error.name === 'AbortError') {
        return null;
      }
      logger.warn('Native share failed, fallback to clipboard', error);
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch (error) {
    logger.error('Clipboard write failed', error);
    return 'failed';
  }
};

const SHARE_MESSAGE: Record<Exclude<ShareResult, null>, string> = {
  copied: '이 물품의 주소를 복사했습니다.',
  failed: '주소를 복사하지 못했습니다. 주소창의 주소를 직접 복사해 주세요.'
};

const InfoRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="border-line grid grid-cols-[80px_minmax(0,1fr)] gap-x-4 border-b py-3 md:grid-cols-[96px_minmax(0,1fr)]">
    <dt className="text-body text-slate">{label}</dt>
    <dd className="text-body text-ink min-w-0 break-words">{children}</dd>
  </div>
);

interface ItemDetailProps {
  detail: DetailData;
  kind: ItemKind;
}

const ItemDetail = ({ detail, kind }: ItemDetailProps) => {
  const navigate = useNavigate();
  const ensureAuth = useAuthGuard();
  const bookmarked = useBookmarkStore((s) => s.ids.has(detail.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggle);
  const [shareResult, setShareResult] = useState<ShareResult>(null);
  const meta = KIND[kind];
  const isGet = kind === 'get';
  const Icon = getCategoryIcon(detail.item_type);

  const handleBookmark = () => {
    if (!ensureAuth()) return; // 게스트면 로그인 페이지로
    void toggleBookmark({
      itemId: detail.id,
      itemType: kind,
      name: detail.item_name,
      place: detail.place,
      imageUrl: detail.image,
      category: detail.item_type,
      itemDate: detail.date
    });
  };

  const handleShare = async () => {
    setShareResult(await shareLink(`${detail.item_name} | 찾아줘`));
  };

  // 앱 안에서 들어왔으면 뒤로, 주소로 바로 들어왔으면 목록으로 간다.
  const goBack = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(meta.listPath);
  };

  // 습득물 내용은 대개 "<물품명>을 습득하여 보관하고 있습니다." 같은 문장이다. 물품명과 같으면 두지 않는다.
  const extra = detail.extra;
  // 기관이 적은 안내가 있으면 그것을 쓴다. 특이사항까지 들어 있다.
  const description =
    extra?.notes ||
    (detail.description.trim() !== detail.item_name.trim()
      ? detail.description.trim()
      : '');
  // 시각은 0~23 의 숫자일 때만 붙인다.
  const foundHour = /^\d{1,2}$/.test(extra?.foundHour ?? '')
    ? ` ${Number(extra?.foundHour)}시`
    : '';

  const buttons = (width: string) => (
    <>
      <button
        type="button"
        onClick={handleBookmark}
        aria-pressed={bookmarked}
        className={`${SECONDARY_BUTTON} ${bookmarked ? 'text-signal' : 'text-ink'} ${width}`}
      >
        <Bookmark
          aria-hidden
          size={18}
          strokeWidth={1.75}
          fill={bookmarked ? 'currentColor' : 'none'}
        />
        {bookmarked ? '북마크 해제' : '북마크에 저장'}
      </button>
      <button
        type="button"
        onClick={() => void handleShare()}
        className={`${SECONDARY_BUTTON} text-ink ${width}`}
      >
        <Share2 aria-hidden size={18} strokeWidth={1.75} />
        {canNativeShare() ? '공유하기' : '주소 복사'}
      </button>
      {extra?.tel && (
        <a
          href={`tel:${extra.tel.replace(/[^\d+]/g, '')}`}
          className={`rounded-control bg-signal text-body hover:bg-signal/90 flex h-11 items-center justify-center gap-2 px-4 font-semibold text-white transition-colors md:hidden ${width}`}
        >
          <Phone aria-hidden size={18} strokeWidth={1.75} />
          전화
        </a>
      )}
    </>
  );

  const shareStatus = shareResult && (
    <p role="status" className="text-caption text-slate">
      {SHARE_MESSAGE[shareResult]}
    </p>
  );

  const info = (
    <div className="min-w-0">
      <p className={`text-caption font-semibold ${meta.labelClass}`}>
        {meta.label}
      </p>
      <h1 className="text-title text-ink md:text-display mt-1 font-bold break-words">
        {detail.item_name}
      </h1>

      <dl className="border-line mt-5 border-t">
        {extra?.status && (
          <InfoRow label="보관 상태">
            <span className="font-semibold">{extra.status}</span>
          </InfoRow>
        )}
        <InfoRow label={meta.placeLabel}>
          {detail.place || '알 수 없음'}
          {extra?.orgName && extra.orgName !== detail.place && (
            <span className="text-slate"> ({extra.orgName})</span>
          )}
        </InfoRow>
        {extra?.tel && (
          <InfoRow label="전화">
            <a
              href={`tel:${extra.tel.replace(/[^\d+]/g, '')}`}
              className="text-signal tabular-nums underline-offset-4 hover:underline"
            >
              {extra.tel}
            </a>
          </InfoRow>
        )}
        {extra?.foundPlace && (
          <InfoRow label="습득 장소">{extra.foundPlace}</InfoRow>
        )}
        <InfoRow label={meta.dateLabel}>
          <span className="tabular-nums">
            {formatDisplayDate(detail.date)}
            {foundHour}
          </span>
        </InfoRow>
        <InfoRow label="분류">{detail.item_type || '알 수 없음'}</InfoRow>
        <InfoRow label="관리번호">
          <span className="tabular-nums">{detail.id}</span>
        </InfoRow>
      </dl>

      {description && (
        <section className="mt-6">
          <h2 className="text-lead text-ink font-semibold">내용</h2>
          <p className="text-body text-ink mt-2 whitespace-pre-line">
            {description}
          </p>
        </section>
      )}

      <p className="text-body text-slate mt-6">
        {isGet
          ? extra?.tel
            ? '물건을 찾으러 가기 전에 위 번호로 전화해 보관 중인지 확인하세요. 찾을 때는 신분증이 필요합니다.'
            : '물건을 찾으러 가기 전에 보관 장소에 연락해 보관 중인지 확인하세요.'
          : '이 물건을 주웠다면 가까운 경찰서에 맡겨 주세요.'}
      </p>

      <div className="mt-6 hidden gap-3 md:flex">{buttons('')}</div>
      <div className="mt-2 hidden md:block">{shareStatus}</div>
    </div>
  );

  return (
    <div className="min-h-nav-safe pb-32 md:pb-16">
      <div className={PAGE}>
        <button
          type="button"
          onClick={goBack}
          className="text-body text-slate hover:text-ink -ml-1 mb-6 hidden items-center gap-1 transition-colors md:flex"
        >
          <ChevronLeft aria-hidden size={18} strokeWidth={1.75} />
          뒤로
        </button>

        {isGet ? (
          // 데스크톱: 왼쪽에 사진과 지도, 오른쪽에 정보. 모바일: 사진, 정보 순서로 쌓는다.
          <div className="flex flex-col gap-6 md:grid md:grid-cols-2 md:grid-rows-[auto_1fr] md:items-start md:gap-x-10 md:gap-y-6 lg:gap-x-14">
            <div className="md:col-start-1 md:row-start-1">
              {/* 사진이 없으면 큰 빈 칸 대신 낮은 띠에 그 사실만 적는다. */}
              <ItemPhoto
                image={detail.image}
                alt={detail.item_name}
                className="rounded-surface border-line bg-paper aspect-[4/3] w-full border"
              >
                <div className="rounded-surface border-line bg-paper text-body text-slate flex h-13 items-center gap-3 border px-4">
                  <Icon
                    aria-hidden
                    size={20}
                    strokeWidth={1.25}
                    className="text-slate/50"
                  />
                  등록된 사진이 없습니다.
                </div>
              </ItemPhoto>
            </div>

            <div className="md:col-start-2 md:row-span-2 md:row-start-1">
              {info}
            </div>

            {detail.place && (
              <section
                aria-label="보관 장소 지도"
                className="rounded-surface border-line bg-ground hidden aspect-[4/3] w-full overflow-hidden border md:col-start-1 md:row-start-2 md:block"
              >
                <KakaoMap
                  {...mapTarget(detail.place)}
                  className="h-full w-full"
                />
              </section>
            )}
          </div>
        ) : (
          <div className="max-w-[640px]">{info}</div>
        )}
      </div>

      {/* 모바일 하단 행동 줄(하단 탭 위에 고정) */}
      <div className="border-line bg-paper fixed right-0 bottom-[var(--app-nav-bottom)] left-0 z-40 space-y-2 border-t px-4 py-3 md:hidden">
        {shareStatus}
        <div className="flex gap-3">{buttons('flex-1')}</div>
      </div>
    </div>
  );
};

/** 습득물·분실물 상세 화면. 주소의 id로 불러온다. */
const ItemDetailPage = ({ kind }: { kind: ItemKind }) => {
  const { id = '' } = useParams<{ id: string }>();
  const meta = KIND[kind];
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['itemDetail', kind, id],
    queryFn: () => meta.fetch(id),
    enabled: id !== '',
    staleTime: 1000 * 60 * 5,
    retry: 1
  });

  useHeaderConfig(
    () => ({ children: `${meta.label} 상세`, isShowPrev: true, empty: true }),
    [meta.label]
  );

  if (data) return <ItemDetail detail={data} kind={kind} />;

  return (
    <div className={PAGE}>
      {isError ? (
        <LoadError
          title="물품 정보를 불러오지 못했습니다."
          onRetry={() => void refetch()}
        />
      ) : (
        isLoading && (
          <p role="status" className="text-body text-slate">
            물품 정보를 불러오는 중입니다.
          </p>
        )
      )}
    </div>
  );
};

export default ItemDetailPage;
