import { useState, type ReactNode } from 'react';
import { getCategoryIcon } from '@/shared/config/categoryMeta';

/** 경찰청이 사진 대신 내려 주는 "이미지 준비중입니다" 그림. 주소의 호스트는 바뀐다. */
const NO_PHOTO_SUFFIX = 'img02_no_img.gif';

const isPhotoUrl = (url?: string | null): url is string =>
  !!url && url.trim() !== '' && !url.endsWith(NO_PHOTO_SUFFIX);

interface ItemPhotoProps {
  image?: string;
  alt?: string;
  /** 사진에 붙는 크기·모양 클래스 */
  className?: string;
  /** 사진이 없거나 불러오지 못했을 때 대신 둘 것 */
  children: ReactNode;
}

/** 물품 사진. 사진이 없거나 불러오지 못하면 children을 둔다. */
export const ItemPhoto = ({
  image,
  alt = '',
  className = '',
  children
}: ItemPhotoProps) => {
  const [failed, setFailed] = useState(false);
  if (!isPhotoUrl(image) || failed) return <>{children}</>;
  return (
    <img
      src={image}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
};

interface CategoryThumbProps {
  prdtClNm?: string;
  image?: string;
  /** 박스 크기 클래스 (예: 'h-14 w-14') */
  className?: string;
  /** 아이콘 픽셀 크기 */
  iconSize?: number;
  alt?: string;
}

/**
 * 테두리 있는 물품 사진 상자. 사진이 없거나 불러오지 못하면 같은 자리에 분류 아이콘을 옅은 선으로 둔다.
 */
const CategoryThumb = ({
  prdtClNm,
  image,
  className = 'h-14 w-14',
  iconSize = 24,
  alt = '물품 사진'
}: CategoryThumbProps) => {
  const Icon = getCategoryIcon(prdtClNm);
  return (
    <div
      className={`rounded-control border-line bg-paper flex shrink-0 items-center justify-center overflow-hidden border ${className}`}
    >
      <ItemPhoto image={image} alt={alt} className="h-full w-full">
        <Icon
          aria-hidden
          size={iconSize}
          strokeWidth={1.25}
          className="text-slate/50"
        />
      </ItemPhoto>
    </div>
  );
};

export default CategoryThumb;
