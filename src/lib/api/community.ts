import {
  API_BASE_URL,
  authorizedFetch,
  buildHeaders,
  toUploadPath,
  toUploadUrl
} from '@/lib/api/auth';

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  tag: string | null;
  author_id: string | null;
  author_nickname: string | null;
  image_urls: string[];
  like_count: number;
  liked: boolean;
  /** 신고가 쌓여 숨겨진 글. 작성자와 관리자에게만 온다. */
  hidden: boolean;
  created_at: string;
  updated_at?: string;
}

export interface CommunityPage {
  items: CommunityPost[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

// 커뮤니티 전체(조회/작성)를 Spring 백엔드 /api/community 사용. 작성은 JWT 인증 필요.

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  page?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
}

interface CommunityPostApi {
  id: string;
  title: string;
  content: string;
  tag: string | null;
  authorId: string | null;
  authorNickname: string | null;
  imageUrls?: string[] | null;
  likeCount?: number | null;
  liked?: boolean | null;
  hidden?: boolean | null;
  createdAt: string;
  updatedAt?: string | null;
}

const toPost = (r: CommunityPostApi): CommunityPost => ({
  id: r.id,
  title: r.title,
  content: r.content,
  tag: r.tag ?? null,
  author_id: r.authorId ?? null,
  author_nickname: r.authorNickname ?? null,
  image_urls: (r.imageUrls ?? []).map(toUploadUrl),
  like_count: r.likeCount ?? 0,
  liked: r.liked ?? false,
  hidden: r.hidden ?? false,
  created_at: r.createdAt ?? new Date().toISOString(),
  updated_at: r.updatedAt ?? undefined
});

/** 페이지네이션 목록. tag 가 '전체'/빈값이면 전체 조회. */
export const fetchCommunityPage = async (
  page: number,
  size: number,
  tag?: string
): Promise<CommunityPage> => {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size)
  });
  if (tag && tag !== '전체') params.set('tag', tag);
  const response = await fetch(
    `${API_BASE_URL}/community?${params.toString()}`,
    {
      headers: buildHeaders()
    }
  );
  if (!response.ok) {
    throw new Error('게시글을 불러오지 못했습니다.');
  }
  const json = (await response.json()) as ApiResponse<CommunityPostApi[]>;
  return {
    items: Array.isArray(json.data) ? json.data.map(toPost) : [],
    page: json.page ?? page,
    size: json.size ?? size,
    totalElements: json.totalElements ?? 0,
    totalPages: json.totalPages ?? 0
  };
};

const PHOTO_MAX_SIDE = 2048;

/**
 * 고른 사진을 긴 변 2048px 이하의 JPEG로 바꾼다. 서버는 JPEG, PNG, GIF만 받고 5MB를 넘으면 거절하므로,
 * 휴대폰 원본이나 WebP도 올릴 수 있게 브라우저가 읽을 수 있는 사진은 여기서 맞춰 보낸다.
 */
const toUploadablePhoto = async (file: File): Promise<Blob> => {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('이 사진은 읽을 수 없어요. JPG나 PNG 사진을 골라 주세요.');
  }
  const scale = Math.min(
    1,
    PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height)
  );
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('사진을 준비하지 못했어요.');
  // 투명한 곳이 JPEG에서 검게 나오지 않게 흰 바탕을 깐다.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85)
  );
  if (!blob) throw new Error('사진을 준비하지 못했어요.');
  return blob;
};

/** 커뮤니티 이미지 업로드 → 공개 URL. (multipart 이므로 Content-Type 미지정) */
export const uploadCommunityImage = async (file: File): Promise<string> => {
  const form = new FormData();
  form.append('file', await toUploadablePhoto(file), 'photo.jpg');
  const response = await authorizedFetch('/uploads/image', {
    method: 'POST',
    body: form
  });
  if (!response.ok) {
    throw new Error('사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.');
  }
  const json = (await response.json()) as ApiResponse<{ url: string }>;
  return toUploadUrl(json.data.url);
};

export const fetchRecentCommunityPosts = async (
  limit: number = 10
): Promise<CommunityPost[]> => {
  const response = await fetch(
    `${API_BASE_URL}/community/recent?limit=${limit}`,
    { headers: buildHeaders() }
  );
  if (!response.ok) {
    throw new Error('게시글을 불러오지 못했습니다.');
  }
  const json = (await response.json()) as ApiResponse<CommunityPostApi[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return [];
  }
  return json.data.map(toPost);
};

export const searchCommunityPosts = async (
  keyword: string
): Promise<CommunityPost[]> => {
  const sanitized = keyword.trim();
  if (!sanitized) return [];
  const response = await fetch(
    `${API_BASE_URL}/community/search?keyword=${encodeURIComponent(
      sanitized
    )}&limit=50`,
    { headers: buildHeaders() }
  );
  if (!response.ok) {
    throw new Error('게시글 검색에 실패했습니다.');
  }
  const json = (await response.json()) as ApiResponse<CommunityPostApi[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return [];
  }
  return json.data.map(toPost);
};

/** 글 하나. 숨겨진 글은 작성자와 관리자에게만 오므로 로그인했으면 토큰을 싣는다. */
export const fetchCommunityPostById = async (
  id: string
): Promise<CommunityPost | null> => {
  const response = await authorizedFetch(`/community/${id}`, {
    method: 'GET'
  });
  if (!response.ok) {
    return null;
  }
  const json = (await response.json()) as ApiResponse<CommunityPostApi | null>;
  if (!json.success || !json.data) {
    return null;
  }
  return toPost(json.data);
};

export const createCommunityPost = async (
  payload: Pick<CommunityPost, 'title' | 'content' | 'tag'> & {
    image_urls?: string[];
  }
) => {
  // 작성자 ID와 닉네임은 서버가 로그인한 사용자와 그 프로필에서 정한다.
  const response = await authorizedFetch('/community', {
    method: 'POST',
    body: JSON.stringify({
      title: payload.title,
      content: payload.content,
      tag: payload.tag,
      imageUrls: (payload.image_urls ?? []).map(toUploadPath)
    })
  });
  if (!response.ok) {
    throw new Error('게시글 등록에 실패했습니다.');
  }
};

/** 게시글 수정(작성자 본인만). 서버가 JWT 로 소유권 검사. */
export const updateCommunityPost = async (
  id: string,
  payload: Pick<CommunityPost, 'title' | 'content' | 'tag'> & {
    image_urls?: string[];
  }
) => {
  const response = await authorizedFetch(`/community/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: payload.title,
      content: payload.content,
      tag: payload.tag,
      imageUrls: (payload.image_urls ?? []).map(toUploadPath)
    })
  });
  if (!response.ok) {
    throw new Error('게시글 수정에 실패했습니다.');
  }
};

/** 게시글 삭제(작성자 본인만). */
export const deleteCommunityPost = async (id: string) => {
  const response = await authorizedFetch(`/community/${id}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    throw new Error('게시글 삭제에 실패했습니다.');
  }
};

export interface CommunityComment {
  id: string;
  post_id: string;
  /** 답글이 달린 첫 댓글. null이면 첫 댓글이다(답글은 한 단계뿐이다). */
  parent_id: string | null;
  /** 답글이 누구에게 답한 것인지. 첫 댓글이거나 알 수 없으면 null이다. */
  reply_to_nickname: string | null;
  /** null이면 내가 읽을 수 없는 비밀 댓글이다. */
  content: string | null;
  secret: boolean;
  /** 신고가 쌓여 숨겨진 댓글. 작성자와 관리자에게만 온다. */
  hidden: boolean;
  author_id: string | null;
  author_nickname: string | null;
  created_at: string;
  updated_at?: string;
}

interface CommunityCommentApi {
  id: string;
  postId: string;
  parentId?: string | null;
  replyToNickname?: string | null;
  content?: string | null;
  secret?: boolean | null;
  readable?: boolean | null;
  hidden?: boolean | null;
  authorId: string | null;
  authorNickname: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

const toComment = (r: CommunityCommentApi): CommunityComment => ({
  id: r.id,
  post_id: r.postId,
  parent_id: r.parentId ?? null,
  reply_to_nickname: r.replyToNickname ?? null,
  content: r.readable === false ? null : (r.content ?? ''),
  secret: r.secret ?? false,
  hidden: r.hidden ?? false,
  author_id: r.authorId ?? null,
  author_nickname: r.authorNickname ?? null,
  created_at: r.createdAt ?? new Date().toISOString(),
  updated_at: r.updatedAt ?? undefined
});

/** 댓글 목록(공개). 비밀 댓글을 읽을 수 있는지는 사람마다 달라 로그인했으면 토큰을 싣는다. */
export const fetchComments = async (
  postId: string
): Promise<CommunityComment[]> => {
  const response = await authorizedFetch(`/community/${postId}/comments`, {
    method: 'GET'
  });
  if (!response.ok) {
    throw new Error('댓글을 불러오지 못했습니다.');
  }
  const json = (await response.json()) as ApiResponse<CommunityCommentApi[]>;
  if (!json.success || !Array.isArray(json.data)) {
    return [];
  }
  return json.data.map(toComment);
};

/** 댓글 작성(인증). parentId가 있으면 그 댓글의 답글이고, 답글에 답하면 서버가 첫 댓글에 붙인다. */
export const createComment = async (
  postId: string,
  payload: { content: string; secret: boolean; parentId?: string }
): Promise<CommunityComment> => {
  const response = await authorizedFetch(`/community/${postId}/comments`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    throw new Error('댓글 등록에 실패했습니다.');
  }
  const json = (await response.json()) as ApiResponse<CommunityCommentApi>;
  return toComment(json.data);
};

/** 댓글 삭제(작성자 본인만). 달린 답글도 함께 지워진다. */
export const deleteComment = async (commentId: string) => {
  const response = await authorizedFetch(`/community/comments/${commentId}`, {
    method: 'DELETE'
  });
  if (!response.ok) {
    throw new Error('댓글 삭제에 실패했습니다.');
  }
};

export interface MyComment {
  id: string;
  post_id: string;
  post_title: string;
  content: string;
  created_at: string;
}

/** 내가 쓴 글(작성자별 페이지). 인증 필요. */
export const fetchMyPosts = async (
  page: number,
  size: number
): Promise<CommunityPage> => {
  const response = await authorizedFetch(
    `/community/me/posts?page=${page}&size=${size}`,
    { method: 'GET' }
  );
  if (!response.ok) {
    throw new Error('내 글을 불러오지 못했습니다.');
  }
  const json = (await response.json()) as ApiResponse<CommunityPostApi[]>;
  return {
    items: Array.isArray(json.data) ? json.data.map(toPost) : [],
    page: json.page ?? page,
    size: json.size ?? size,
    totalElements: json.totalElements ?? 0,
    totalPages: json.totalPages ?? 0
  };
};

interface MyCommentApi {
  id: string;
  postId: string;
  postTitle: string;
  content: string;
  createdAt: string;
}

/** 내가 쓴 댓글(최신순, 원문 제목 포함). 인증 필요. */
export const fetchMyComments = async (): Promise<MyComment[]> => {
  const response = await authorizedFetch('/community/me/comments', {
    method: 'GET'
  });
  if (!response.ok) {
    throw new Error('내 댓글을 불러오지 못했습니다.');
  }
  const json = (await response.json()) as ApiResponse<MyCommentApi[]>;
  if (!json.success || !Array.isArray(json.data)) return [];
  return json.data.map((r) => ({
    id: r.id,
    post_id: r.postId,
    post_title: r.postTitle,
    content: r.content,
    created_at: r.createdAt
  }));
};

/** 좋아요(공감). 인증 필요. 반환: 갱신된 상태/개수. */
export const likePost = async (
  postId: string
): Promise<{ liked: boolean; likeCount: number }> => {
  const res = await authorizedFetch(`/community/${postId}/likes`, {
    method: 'POST'
  });
  if (!res.ok) throw new Error('좋아요에 실패했습니다.');
  const json = (await res.json()) as ApiResponse<{
    liked: boolean;
    likeCount: number;
  }>;
  return { liked: json.data.liked, likeCount: json.data.likeCount };
};

/** 좋아요 취소. 인증 필요. */
export const unlikePost = async (
  postId: string
): Promise<{ liked: boolean; likeCount: number }> => {
  const res = await authorizedFetch(`/community/${postId}/likes`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('좋아요 취소에 실패했습니다.');
  const json = (await res.json()) as ApiResponse<{
    liked: boolean;
    likeCount: number;
  }>;
  return { liked: json.data.liked, likeCount: json.data.likeCount };
};
