interface PostTagBadgeProps {
  tag?: string | null;
  className?: string;
}

/** 게시글 태그의 첫 낱말 */
const primaryTagOf = (tag?: string | null): string => {
  if (!tag) return '';
  return tag.replace(/#/g, '').split(/\s+/).filter(Boolean)[0] ?? '';
};

/** 게시글 분류(습득, 분실, 후기, 질문)를 조용한 테두리 표식으로 보인다. */
const PostTagBadge = ({ tag, className = '' }: PostTagBadgeProps) => {
  const primary = primaryTagOf(tag);
  if (!primary) return null;
  return (
    <span
      className={`rounded-control border-line text-caption text-slate inline-flex shrink-0 items-center border px-1.5 whitespace-nowrap ${className}`}
    >
      {primary}
    </span>
  );
};

export default PostTagBadge;
