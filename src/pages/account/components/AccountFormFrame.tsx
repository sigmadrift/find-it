import type { ReactNode } from 'react';

/**
 * 폼 하나짜리 계정 화면(로그인, 가입, 비밀번호 재설정, 탈퇴 등)의 틀.
 * 좁은 묶음을 화면 가운데에 두고, 넓은 화면에서는 paper 면에 올린다.
 * 묶음 안의 글은 왼쪽 정렬 그대로다.
 */
const AccountFormFrame = ({ children }: { children: ReactNode }) => (
  <div className="min-h-nav-safe">
    <div className="px-4 pt-5 pb-16 md:px-6 md:pt-12">
      <div className="md:rounded-surface md:border-line md:bg-paper mx-auto w-full max-w-[420px] md:max-w-[480px] md:border md:p-8">
        {children}
      </div>
    </div>
  </div>
);

export default AccountFormFrame;
