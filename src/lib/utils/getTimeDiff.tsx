interface timeProps {
  createdAt: string;
}

/**
 * 백엔드는 타임존 표기 없는(naive) ISO 시각을 UTC로 내려준다.
 * 타임존 지시자(Z, ±hh:mm)가 없으면 UTC로 간주하도록 'Z'를 붙인다.
 */
const normalizeToUtc = (value: string): string => {
  if (!value) return value;
  // 공백 구분("YYYY-MM-DD HH:mm")은 T 구분으로 통일
  let v = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value)
    ? value.replace(' ', 'T')
    : value;
  const hasTimeZone = /[zZ]$|[+-]\d{2}:?\d{2}$/.test(v);
  if (/T\d{2}:\d{2}/.test(v) && !hasTimeZone) {
    v = `${v}Z`;
  }
  return v;
};

/** 지금으로부터 얼마 전인지("3분 전"). 글자 모양은 쓰는 곳이 정한다. */
export const getTimeDiff = ({ createdAt }: timeProps): string => {
  const seconds =
    (new Date().getTime() - new Date(normalizeToUtc(createdAt)).getTime()) /
    1000;

  if (seconds < 60) return '방금 전';
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.floor(minutes)}분 전`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.floor(hours)}시간 전`;
  const days = hours / 24;
  if (days < 7) return `${Math.floor(days)}일 전`;
  const weeks = days / 7;
  if (weeks < 5) return `${Math.floor(weeks)}주 전`;
  const months = days / 30;
  if (months < 12) return `${Math.floor(months)}개월 전`;
  return `${Math.floor(days / 365)}년 전`;
};
