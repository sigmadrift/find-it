import { useRouteProgress } from './useRouteProgress';

const TopProgressBar = () => {
  const { isActive, progress } = useRouteProgress();

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-0 z-[10050]">
      <div
        className={`h-0.5 w-full bg-transparent transition-opacity duration-200 ${
          isActive ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div
          className="bg-signal h-full transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default TopProgressBar;
