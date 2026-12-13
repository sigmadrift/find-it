import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ButtonVariable from '@/shared/ui/buttons/ButtonVariable';
import { resetPassword } from '@/lib/api/auth';
import { logger } from '@/lib/utils/logger';

type Status = 'ready' | 'success' | 'error';

const INPUT =
  'rounded-control border-line bg-paper text-lead text-ink placeholder:text-slate focus:border-signal focus:ring-signal mt-1.5 h-11 w-full border px-3 outline-none transition-colors focus:ring-1';

const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

const PasswordResetFormCard = ({ token }: { token: string }) => {
  const navigate = useNavigate();

  const [status, setStatus] = useState<Status>('ready');
  const [errorMessage, setErrorMessage] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!passwordRegex.test(password)) {
      setFormError('영어, 숫자, 특수문자를 넣어 8자 이상으로 정하세요.');
      return;
    }
    if (password !== passwordConfirm) {
      setFormError('두 비밀번호가 서로 다릅니다.');
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPassword(token, password);
      setStatus('success');
      setPassword('');
      setPasswordConfirm('');
    } catch (error) {
      logger.error('비밀번호 재설정 실패', error);
      setStatus('error');
      setErrorMessage(
        '링크가 만료됐거나 이미 쓰였습니다. 재설정 메일을 다시 요청하세요.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'success') {
    return (
      <section>
        <h1 className="text-title text-ink md:text-display font-bold">
          비밀번호를 바꿨습니다
        </h1>
        <p className="text-body text-slate mt-2">
          새 비밀번호로 로그인하세요.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <ButtonVariable
            buttonText="로그인"
            variant="submit"
            type="button"
            onClick={() => navigate('/signin')}
          />
          <ButtonVariable
            buttonText="홈으로"
            variant="lineStyle"
            onClick={() => navigate('/')}
          />
        </div>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section>
        <h1 className="text-title text-ink md:text-display font-bold">
          비밀번호를 바꾸지 못했습니다
        </h1>
        <p className="text-body text-slate mt-2">{errorMessage}</p>
        <div className="mt-6">
          <ButtonVariable
            buttonText="로그인 화면으로 가기"
            variant="lineStyle"
            onClick={() => navigate('/signin')}
          />
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1 className="text-title text-ink md:text-display hidden font-bold md:block">
        비밀번호 재설정
      </h1>
      <p className="text-body text-slate md:mt-2">
        새 비밀번호를 두 번 입력하세요.
      </p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
        <div>
          <label
            className="text-body text-ink font-semibold"
            htmlFor="new-password"
          >
            새 비밀번호
          </label>
          <input
            id="new-password"
            type="password"
            className={INPUT}
            placeholder="영어, 숫자, 특수문자를 넣어 8자 이상"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <label
            className="text-body text-ink font-semibold"
            htmlFor="confirm-password"
          >
            새 비밀번호 확인
          </label>
          <input
            id="confirm-password"
            type="password"
            className={INPUT}
            placeholder="한 번 더 입력"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
          />
        </div>

        {formError && (
          <p role="alert" className="text-caption text-lost">
            {formError}
          </p>
        )}

        <div className="mt-2">
          <ButtonVariable
            buttonText={isSubmitting ? '바꾸는 중' : '비밀번호 바꾸기'}
            variant={isSubmitting ? 'disabled' : 'submit'}
          />
        </div>
      </form>
    </section>
  );
};

export default PasswordResetFormCard;
