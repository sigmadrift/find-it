interface BrandLogoProps {
  /** 글자 크기(px) */
  size?: number;
  className?: string;
}

/** 찾아줘 로고. 글자만 쓴다. */
const BrandLogo = ({ size = 20, className = '' }: BrandLogoProps) => (
  <span
    className={`font-bold tracking-[-0.02em] text-ink ${className}`}
    style={{ fontSize: size }}
  >
    찾아줘
  </span>
);

export default BrandLogo;
