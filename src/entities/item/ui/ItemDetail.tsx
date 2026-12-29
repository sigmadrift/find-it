import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, ChevronLeft, Phone, Share2 } from 'lucide-react';
import KakaoMap from '@/shared/ui/KakaoMap';
import { mapTarget } from '@/entities/item/model/mapTarget';
import { LoadError } from '@/shared/ui/QueryState';
import { ItemPhoto } from '@/shared/ui/item/CategoryThumb';
import SimilarFound from '@/entities/item/ui/SimilarFound';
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

/** 값 하나를 이름과 함께 세로로 둔다. */
const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="min-w-0">
    <dt className="text-caption text-slate">{label}</dt>
    <dd className="text-body text-ink mt-0.5 break-words">{children}</dd>
  </div>
);

const PANEL = 'rounded-surface border-line bg-paper border p-4 md:p-6';

/**
 * 기관이 적은 글에서 특이사항만 꺼낸다.
 * 글의 앞부분은 "<기관>에서는 <물품>을 습득/보관 하였습니다. … 수령하시기 바랍니다."라는
 * 모든 물품에 똑같은 안내문이고, 물품마다 다른 것은 "특이사항 :" 뒤뿐이다.
 */
const remarksOf = (notes: string): string => {
  const text = notes.replace(/\r/g, '').trim();
  const marked = text.match(/특이사항\s*[:：]\s*([\s\S]*)$/);
  if (!marked) return text.replace(/^내용\s*/, '');
  const remarks = marked[1].trim();
  return /^(없음|없습니다|해당\s*없음|-)?\.?$/.test(remarks) ? '' : remarks;
};

/** 보관 상태. 찾아갈 수 있는 상태만 초록 점으로 구분한다. */
const StatusBadge = ({ status }: { status: string }) => {
  const kept = status.replace(/\s/g, '') === '보관중';
  return (
    <p
      className={`text-body flex items-center gap-2 font-semibold ${kept ? 'text-kept' : 'text-slate'}`}
    >
      <span
        aria-hidden
        className={`h-2 w-2 rounded-full ${kept ? 'bg-kept' : 'bg-slate/50'}`}
      />
      {status}
    </p>
  );
};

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

  const extra = detail.extra;
  const telHref = extra?.tel ? `tel:${extra.tel.replace(/[^\d+]/g, '')}` : '';
  // 기관이 적은 글이 있으면 그 특이사항을 쓴다.
  // 없으면 목록의 내용을 쓰는데, 대개 물품명을 되풀이한 문장이라 물품명과 같으면 두지 않는다.
  const remarks = extra?.notes
    ? remarksOf(extra.notes)
    : detail.description.trim() !== detail.item_name.trim()
      ? detail.description.trim()
      : '';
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
    </>
  );

  const shareStatus = shareResult && (
    <p role="status" className="text-caption text-slate">
      {SHARE_MESSAGE[shareResult]}
    </p>
  );

  const heading = (
    <header className="min-w-0">
      <p className={`text-caption font-semibold ${meta.labelClass}`}>
        {meta.label}
      </p>
      <h1 className="text-title text-ink md:text-display mt-1 font-bold break-words">
        {detail.item_name}
      </h1>
    </header>
  );

  const facts = (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
      {isGet && extra?.foundPlace && (
        <Fact label="습득 장소">{extra.foundPlace}</Fact>
      )}
      <Fact label={meta.dateLabel}>
        <span className="tabular-nums">
          {formatDisplayDate(detail.date)}
          {foundHour}
        </span>
      </Fact>
      <Fact label="분류">{detail.item_type || '알 수 없음'}</Fact>
      <Fact label="관리번호">
        <span className="break-all tabular-nums">{detail.id}</span>
      </Fact>
    </dl>
  );

  const desktopActions = (
    <>
      <div className="mt-6 hidden gap-3 md:flex">{buttons('')}</div>
      <div className="mt-2 hidden md:block">{shareStatus}</div>
    </>
  );

  // 찾으러 갈 사람이 가장 먼저 알아야 하는 것을 한 묶음에 둔다: 아직 있는지, 어디인지, 어디로 전화하는지.
  const claim = (
    <section aria-label="보관 정보" className={PANEL}>
      {extra?.status && <StatusBadge status={extra.status} />}
      <p className={`text-caption text-slate ${extra?.status ? 'mt-4' : ''}`}>
        {meta.placeLabel}
      </p>
      <p className="text-title text-ink mt-0.5 font-bold break-words">
        {detail.place || '알 수 없음'}
      </p>
      {extra?.orgName && extra.orgName !== detail.place && (
        <p className="text-body text-slate mt-0.5">{extra.orgName}</p>
      )}
      {extra?.tel && (
        <a
          href={telHref}
          className="rounded-control bg-signal text-lead hover:bg-signal/90 mt-4 inline-flex h-12 items-center gap-2.5 px-5 font-semibold text-white tabular-nums transition-colors"
        >
          <Phone aria-hidden size={18} strokeWidth={1.75} />
          {extra.tel}
        </a>
      )}
      <p className="text-body text-slate mt-4">
        {extra?.tel
          ? '찾으러 가기 전에 전화로 보관 중인지 확인하세요. 찾을 때는 신분증이 필요합니다.'
          : '찾으러 가기 전에 보관 장소에 연락해 보관 중인지 확인하세요.'}
      </p>
    </section>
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
          // 데스크톱: 왼쪽에 정보, 오른쪽에 사진과 지도. 모바일: 제목, 사진, 정보 순서로 쌓는다.
          // 출처 사진은 작은 썸네일이라 넓게 늘리면 뭉개진다. 오른쪽 칸 폭을 넘기지 않는다.
          <div className="flex flex-col gap-5 md:grid md:grid-cols-[minmax(0,1fr)_360px] md:grid-rows-[auto_1fr] md:items-start md:gap-x-12 md:gap-y-6">
            <div className="md:col-start-1 md:row-start-1">{heading}</div>

            <aside className="space-y-4 md:col-start-2 md:row-span-2 md:row-start-1">
              <ItemPhoto
                image={detail.image}
                alt={detail.item_name}
                className="rounded-surface border-line bg-paper aspect-[4/3] w-full max-w-[360px] border md:max-w-none"
              >
                {null}
              </ItemPhoto>
              {detail.place && (
                <section
                  aria-label="보관 장소 지도"
                  className="rounded-surface border-line bg-ground hidden aspect-square w-full overflow-hidden border md:block"
                >
                  <KakaoMap
                    {...mapTarget(detail.place)}
                    className="h-full w-full"
                  />
                </section>
              )}
            </aside>

            <div className="min-w-0 md:col-start-1 md:row-start-2">
              {claim}
              <div className="mt-6">{facts}</div>
              {remarks && (
                <section className="border-line mt-6 border-t pt-5">
                  <h2 className="text-caption text-slate">특이사항</h2>
                  <p className="text-lead text-ink mt-1 whitespace-pre-line">
                    {remarks}
                  </p>
                </section>
              )}
              {desktopActions}
            </div>
          </div>
        ) : (
          // 분실물은 사진도 지도도 없다. 빈 자리에 분실일 뒤에 들어온 비슷한 습득물을 둔다.
          <div className="flex flex-col gap-8 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start md:gap-x-12">
            <div className="min-w-0">
              {heading}
              <section aria-label="분실 정보" className={`mt-5 ${PANEL}`}>
                <p className="text-caption text-slate">{meta.placeLabel}</p>
                <p className="text-title text-ink mt-0.5 font-bold break-words">
                  {detail.place || '알 수 없음'}
                </p>
                <div className="border-line mt-5 border-t pt-5">{facts}</div>
              </section>
              <p className="text-body text-slate mt-4">
                이 물건을 주웠다면 가까운 경찰서에 맡겨 주세요.
              </p>
              {desktopActions}
            </div>
            <SimilarFound
              name={detail.item_name}
              category={detail.item_type}
              lostYmd={detail.date}
            />
          </div>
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
