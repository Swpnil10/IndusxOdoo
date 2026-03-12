import clsx from 'clsx';

interface SkeletonProps {
  className?: string;
  variant?: 'rectangular' | 'circular' | 'text';
}

export default function Skeleton({ className, variant = 'rectangular' }: SkeletonProps) {
  return (
    <div
      className={clsx(
        "bg-surface animate-pulse",
        variant === 'rectangular' && "rounded-md",
        variant === 'circular' && "rounded-full",
        variant === 'text' && "rounded text-transparent",
        className
      )}
    >
      {variant === 'text' && '\u200b'}
    </div>
  );
}
