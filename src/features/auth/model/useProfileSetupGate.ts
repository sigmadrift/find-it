import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/model/authStore';
import type { AuthUser } from '@/lib/api/auth';

export const PROFILE_SETUP_PATH = '/signup/profile';

/**
 * 닉네임을 아직 정하지 않은 사용자인가. 닉네임 입력 화면으로 보낼지는 여기서만 정한다.
 * 소셜로 처음 가입한 사용자와, 그때 닉네임을 정하지 않고 떠났다가 돌아온 사용자가 해당한다.
 */
export const needsProfileSetup = (user: AuthUser | null) =>
  !!user && !user.nickname?.trim();

// 닉네임을 정하기 전에도 머물 수 있는 곳
const EXEMPT = [PROFILE_SETUP_PATH, '/auth/callback/'];

/** 로그인 방법(이메일, 소셜, 세션 복원)과 상관없이 닉네임이 빈 사용자를 입력 화면으로 보낸다. */
export const useProfileSetupGate = () => {
  const user = useAuthStore((s) => s.user);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const blocked =
    needsProfileSetup(user) && !EXEMPT.some((p) => pathname.startsWith(p));

  useEffect(() => {
    if (blocked) navigate(PROFILE_SETUP_PATH, { replace: true });
  }, [blocked, navigate]);
};
