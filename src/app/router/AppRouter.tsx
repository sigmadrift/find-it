import { lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from '@/app/layouts/AppLayout';
import RequireAuth from '@/features/auth/ui/RequireAuth';

// 라우트별 코드 스플리팅 (Suspense는 AppProviders에 설정됨)
const Main = lazy(() => import('@/pages/main/MainPage'));
const GetList = lazy(() => import('@/pages/find/GetListPage'));
const FoundGroup = lazy(() => import('@/pages/find/FoundGroupPage'));
const GetDetail = lazy(() => import('@/pages/find/GetDetailPage'));
const LostList = lazy(() => import('@/pages/lost/LostListPage'));
const LostDetail = lazy(() => import('@/pages/lost/LostDetailPage'));
const SearchFindResult = lazy(
  () => import('@/pages/search/SearchFindResultPage')
);
const SearchLostResult = lazy(
  () => import('@/pages/search/SearchLostResultPage')
);
const MypageEntry = lazy(() => import('@/pages/account/MypageEntryPage'));
const MyPage = lazy(() => import('@/pages/account/MyPagePage'));
const MyActivity = lazy(() => import('@/pages/account/MyActivityPage'));
const Bookmarks = lazy(() => import('@/pages/account/BookmarksPage'));
const MypageEdit = lazy(() => import('@/pages/account/MypageEditPage'));
const MypageDelete = lazy(() => import('@/pages/account/MypageDeletePage'));
const Notification = lazy(() => import('@/pages/notification/NotificationPage'));
const SignIn = lazy(() => import('@/pages/account/SignInPage'));
const SignUp = lazy(() => import('@/pages/account/SignUpPage'));
const ProfileSetup = lazy(() => import('@/pages/account/ProfileSetupPage'));
const OAuthCallback = lazy(() => import('@/pages/account/OAuthCallbackPage'));
const ResetPassword = lazy(() => import('@/pages/account/ResetPasswordPage'));
const Welcome = lazy(() => import('@/pages/account/WelcomePage'));
const Notice = lazy(() => import('@/pages/account/NoticePage'));
const Credit = lazy(() => import('@/pages/account/CreditPage'));
const PostList = lazy(() => import('@/pages/community/PostListPage'));
const PostDetail = lazy(() => import('@/pages/community/PostDetailPage'));
const CreatePost = lazy(() => import('@/pages/community/CreatePostPage'));
const SearchPost = lazy(() => import('@/pages/community/SearchPostPage'));
const AdminReports = lazy(() => import('@/pages/admin/AdminReportsPage'));
const NotFound = lazy(() => import('@/pages/main/NotFoundPage'));

const AppRouter = () => {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Main />} />
        <Route path="/getlist" element={<GetList />} />
        <Route path="/getlist/detail/:id" element={<GetDetail />} />
        <Route path="/place/:name" element={<FoundGroup by="place" />} />
        <Route path="/category/:name" element={<FoundGroup by="category" />} />
        <Route path="/lostlist" element={<LostList />} />
        <Route path="/lostlist/detail/:id" element={<LostDetail />} />
        {/* 예전 중간 검색 화면. 목록 화면 위에 검색창이 있으므로 목록으로 보낸다. */}
        <Route path="/searchfind" element={<Navigate to="/getlist" replace />} />
        <Route path="/searchfindresult" element={<SearchFindResult />} />
        <Route path="/searchlost" element={<Navigate to="/lostlist" replace />} />
        <Route path="/searchlostresult" element={<SearchLostResult />} />
        <Route path="/mypageentry" element={<MypageEntry />} />
        <Route
          path="/mypage"
          element={
            <RequireAuth>
              <MyPage />
            </RequireAuth>
          }
        />
        <Route
          path="/myactivity"
          element={
            <RequireAuth>
              <MyActivity />
            </RequireAuth>
          }
        />
        <Route
          path="/bookmarks"
          element={
            <RequireAuth>
              <Bookmarks />
            </RequireAuth>
          }
        />
        <Route
          path="/mypageedit"
          element={
            <RequireAuth>
              <MypageEdit />
            </RequireAuth>
          }
        />
        <Route
          path="/mypagedelete"
          element={
            <RequireAuth>
              <MypageDelete />
            </RequireAuth>
          }
        />
        <Route
          path="/notification"
          element={
            <RequireAuth>
              <Notification />
            </RequireAuth>
          }
        />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route
          path="/signup/profile"
          element={
            <RequireAuth>
              <ProfileSetup />
            </RequireAuth>
          }
        />
        <Route path="/auth/callback/:provider" element={<OAuthCallback />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/notice" element={<Notice />} />
        <Route path="/credit" element={<Credit />} />
        <Route path="/postlist" element={<PostList />} />
        <Route path="/postdetail/:id" element={<PostDetail />} />
        <Route
          path="/createpost"
          element={
            <RequireAuth>
              <CreatePost />
            </RequireAuth>
          }
        />
        <Route
          path="/createpost/:id"
          element={
            <RequireAuth>
              <CreatePost />
            </RequireAuth>
          }
        />
        <Route path="/searchpost" element={<SearchPost />} />
        <Route
          path="/admin/reports"
          element={
            <RequireAuth>
              <AdminReports />
            </RequireAuth>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

export default AppRouter;
