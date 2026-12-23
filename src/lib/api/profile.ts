import {
  API_BASE_URL,
  authorizedFetch,
  buildHeaders,
  toUploadUrl
} from '@/lib/api/auth';

/** 누구에게나 보이는 프로필. 이메일, 지역, 키워드는 본인만 getMe로 받는다. */
export interface PublicProfile {
  id: string;
  nickname: string | null;
  avatar_url: string | null;
}

interface PublicProfileApi {
  id: string;
  nickname: string | null;
  avatarUrl: string | null;
}

/** 본인 프로필에서 바꿀 값. 보내지 않은 값은 그대로 둔다. */
export type ProfileChanges = Partial<{
  nickname: string;
  state: string;
  city: string;
  keywords: string;
  avatar_url: string;
}>;

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const toPublicProfile = (r: PublicProfileApi): PublicProfile => ({
  id: r.id,
  nickname: r.nickname ?? null,
  avatar_url: r.avatarUrl ? toUploadUrl(r.avatarUrl) : null
});

const toUpsertBody = (payload: ProfileChanges) => ({
  nickname: payload.nickname,
  state: payload.state,
  city: payload.city,
  keywords: payload.keywords,
  avatarUrl: payload.avatar_url
});

export const fetchProfileById = async (
  id: string
): Promise<PublicProfile | null> => {
  const response = await authorizedFetch(`/profiles/${id}`, { method: 'GET' });
  if (!response.ok) {
    return null;
  }
  const json = (await response.json()) as ApiResponse<PublicProfileApi | null>;
  if (!json.success || !json.data) return null;
  return toPublicProfile(json.data);
};

/**
 * 다른 사용자가 이 닉네임을 쓰고 있지 않은지 묻는다. 로그인했으면 본인 닉네임은 사용 가능으로 온다.
 * 서버가 답하지 못하면 사용 가능으로 넘기지 않고 오류를 던진다.
 */
export const isNicknameAvailable = async (nickname: string): Promise<boolean> => {
  const response = await fetch(
    `${API_BASE_URL}/profiles/nickname-available?nickname=${encodeURIComponent(nickname)}`,
    { headers: buildHeaders({ auth: true }) }
  );
  const json = (await response.json().catch(() => null)) as ApiResponse<{
    available: boolean;
  }> | null;
  if (!response.ok || typeof json?.data?.available !== 'boolean') {
    throw new Error('닉네임을 확인하지 못했습니다.');
  }
  return json.data.available;
};

export const upsertProfile = async (
  _id: string,
  payload: ProfileChanges
): Promise<void> => {
  const response = await authorizedFetch('/profiles', {
    method: 'POST',
    body: JSON.stringify(toUpsertBody(payload))
  });
  if (!response.ok) {
    throw new Error('프로필 저장에 실패했습니다.');
  }
};

export const updateProfile = async (
  id: string,
  payload: ProfileChanges
): Promise<void> => {
  const response = await authorizedFetch(`/profiles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(toUpsertBody(payload))
  });
  if (!response.ok) {
    throw new Error('프로필 수정에 실패했습니다.');
  }
};
