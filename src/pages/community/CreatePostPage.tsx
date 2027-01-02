import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ImagePlus, X } from 'lucide-react';
import {
  createCommunityPost,
  fetchCommunityPostById,
  updateCommunityPost,
  uploadCommunityImage
} from '@/lib/api/community';
import { useAuthStore } from '@/features/auth/model/authStore';
import { useHeaderConfig } from '@/widgets/header/model/HeaderConfigContext';
import { logger } from '@/lib/utils/logger';
import Segmented from '@/shared/ui/Segmented';

const CATEGORIES = ['습득', '분실', '후기', '질문'];
const MAX_IMAGES = 5;
const INPUT =
  'rounded-control border-line bg-paper text-lead text-ink placeholder:text-slate focus:border-signal focus:ring-signal h-11 w-full border px-3 outline-none transition-colors focus:ring-1';

const CreatePost = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id } = useParams(); // 있으면 수정 모드
  const isEdit = Boolean(id);
  const user = useAuthStore((s) => s.user);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState('습득');
  const [titleValue, setTitleValue] = useState('');
  const [bodyValue, setBodyValue] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEdit);

  // 수정 모드: 기존 글 로드 + 본인 글인지 확인
  useEffect(() => {
    if (!isEdit || !id) return;
    let canceled = false;
    (async () => {
      try {
        const post = await fetchCommunityPostById(id);
        if (canceled) return;
        if (!post) {
          alert('게시글을 찾을 수 없습니다.');
          navigate('/postlist', { replace: true });
          return;
        }
        if (user && post.author_id && post.author_id !== user.id) {
          alert('본인이 작성한 글만 수정할 수 있습니다.');
          navigate(`/postdetail/${id}`, { replace: true });
          return;
        }
        setTitleValue(post.title);
        setBodyValue(post.content);
        setCategory(post.tag ?? '습득');
        setImageUrls(post.image_urls ?? []);
      } catch (error) {
        logger.error('게시글 로드 실패', error);
        alert('게시글을 불러오지 못했습니다.');
        navigate('/postlist', { replace: true });
      } finally {
        if (!canceled) setLoading(false);
      }
    })();
    return () => {
      canceled = true;
    };
  }, [isEdit, id, user, navigate]);

  const pickImages = () => fileInputRef.current?.click();

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ''; // 같은 파일 다시 선택 가능하도록 초기화
    if (files.length === 0) return;
    const room = MAX_IMAGES - imageUrls.length;
    if (room <= 0) {
      alert(`이미지는 최대 ${MAX_IMAGES}장까지 첨부할 수 있어요.`);
      return;
    }
    setUploading(true);
    try {
      // 한 장이 실패해도 올라간 사진은 붙인다.
      const results = await Promise.allSettled(
        files.slice(0, room).map((f) => uploadCommunityImage(f))
      );
      const urls = results.flatMap((r) =>
        r.status === 'fulfilled' ? [r.value] : []
      );
      setImageUrls((prev) => [...prev, ...urls]);
      const failed = results.find((r) => r.status === 'rejected');
      if (failed) {
        logger.error('이미지 업로드 실패', failed.reason);
        const reason =
          failed.reason instanceof Error
            ? failed.reason.message
            : '사진을 올리지 못했어요. 잠시 후 다시 시도해 주세요.';
        alert(urls.length > 0 ? `${reason} 나머지 사진은 올라갔어요.` : reason);
      }
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => {
    setImageUrls((prev) => prev.filter((u) => u !== url));
  };

  const isReady = titleValue.trim() !== '' && bodyValue.trim() !== '';

  const handleSubmit = useCallback(async () => {
    if (!isReady || submitting || uploading) return;
    if (!user) {
      alert('로그인 후 이용해주세요.');
      navigate('/signin');
      return;
    }
    setSubmitting(true);
    try {
      if (isEdit && id) {
        await updateCommunityPost(id, {
          title: titleValue.trim(),
          content: bodyValue.trim(),
          tag: category,
          image_urls: imageUrls
        });
        // 목록과 내 글 목록이 옛 상태로 남지 않게 한다.
        void queryClient.invalidateQueries({ queryKey: ['communityPage'] });
        void queryClient.invalidateQueries({ queryKey: ['myPosts'] });
        navigate(`/postdetail/${id}`);
      } else {
        await createCommunityPost({
          title: titleValue.trim(),
          content: bodyValue.trim(),
          tag: category,
          image_urls: imageUrls
        });
        // 목록과 내 글 목록이 옛 상태로 남지 않게 한다.
        void queryClient.invalidateQueries({ queryKey: ['communityPage'] });
        void queryClient.invalidateQueries({ queryKey: ['myPosts'] });
        navigate('/postlist');
      }
    } catch (error) {
      logger.error(isEdit ? '게시글 수정 실패' : '게시글 등록 실패', error);
      alert(
        isEdit
          ? '게시글 수정에 실패했습니다. 다시 시도해 주세요.'
          : '게시글 등록에 실패했습니다. 다시 시도해 주세요.'
      );
      setSubmitting(false);
    }
  }, [
    isReady,
    submitting,
    uploading,
    user,
    isEdit,
    id,
    titleValue,
    bodyValue,
    category,
    imageUrls,
    navigate
  ]);

  useHeaderConfig(
    () => ({
      isShowPrev: true,
      children: isEdit ? '글 수정' : '글 쓰기',
      isShowSubmit: isReady && !submitting && !uploading,
      onSubmitClick: handleSubmit,
      submitLabel: isEdit ? '저장' : '등록'
    }),
    [isEdit, isReady, submitting, uploading, handleSubmit]
  );

  if (loading) return null;

  const canSubmit = isReady && !submitting && !uploading;

  return (
    <div className="min-h-nav-safe">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handleFiles}
      />
      <div className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-24 md:px-6 md:pt-10">
        <h1 className="text-display text-ink mb-6 hidden font-bold md:block">
          {isEdit ? '글 수정' : '글 쓰기'}
        </h1>

        <div className="max-w-[440px] space-y-5">
          <div>
            <p className="text-body text-ink mb-2 font-semibold">분류</p>
            <Segmented
              label="분류"
              options={CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
              value={category}
              onChange={setCategory}
            />
          </div>

          <div>
            <label
              htmlFor="post-title"
              className="text-body text-ink mb-2 block font-semibold"
            >
              제목
            </label>
            <input
              id="post-title"
              type="text"
              placeholder="제목을 입력하세요"
              value={titleValue}
              onChange={(e) => setTitleValue(e.target.value)}
              className={INPUT}
            />
          </div>

          <div>
            <label
              htmlFor="post-body"
              className="text-body text-ink block font-semibold"
            >
              내용
            </label>
            <p
              id="post-body-help"
              className="text-caption text-slate mt-0.5 mb-2"
            >
              잃어버리거나 주운 장소와 물건의 특징을 적으면 찾는 데 도움이
              됩니다.
            </p>
            <textarea
              id="post-body"
              aria-describedby="post-body-help"
              placeholder="내용을 입력하세요"
              value={bodyValue}
              onChange={(e) => setBodyValue(e.target.value)}
              className="rounded-control border-line bg-paper text-lead text-ink placeholder:text-slate focus:border-signal focus:ring-signal min-h-[220px] w-full resize-y border px-3 py-2.5 transition-colors outline-none focus:ring-1 md:min-h-[300px]"
            />
          </div>

          <div>
            <p className="text-body text-ink font-semibold">사진</p>
            <p className="text-caption text-slate mt-0.5 mb-2">
              {MAX_IMAGES}장까지 붙일 수 있습니다. 큰 사진은 줄여서 올립니다.
            </p>
            <div className="flex flex-wrap gap-2">
              {imageUrls.map((url) => (
                <div key={url} className="relative h-20 w-20">
                  <img
                    src={url}
                    alt="첨부 이미지"
                    className="rounded-control border-line h-full w-full border object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    aria-label="이미지 삭제"
                    className="rounded-control border-line bg-paper text-ink hover:bg-ground absolute top-1 right-1 flex h-6 w-6 items-center justify-center border transition-colors"
                  >
                    <X aria-hidden size={14} strokeWidth={1.75} />
                  </button>
                </div>
              ))}
              {imageUrls.length < MAX_IMAGES && (
                <button
                  type="button"
                  onClick={pickImages}
                  disabled={uploading}
                  aria-label={`사진 추가, ${imageUrls.length}/${MAX_IMAGES}장`}
                  className="rounded-control border-line bg-paper text-slate hover:border-signal hover:text-signal disabled:hover:border-line disabled:hover:text-slate flex h-20 w-20 flex-col items-center justify-center gap-1 border border-dashed transition-colors disabled:cursor-not-allowed"
                >
                  <ImagePlus aria-hidden size={20} strokeWidth={1.75} />
                  <span className="text-caption tabular-nums">
                    {uploading
                      ? '올리는 중'
                      : `${imageUrls.length}/${MAX_IMAGES}`}
                  </span>
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="rounded-control bg-signal text-body hover:bg-signal/90 disabled:border-line disabled:bg-ground disabled:text-slate disabled:hover:bg-ground h-11 w-full px-4 font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:border"
          >
            {isEdit ? '수정 내용 저장' : '글 등록'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
