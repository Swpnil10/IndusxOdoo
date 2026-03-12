import clsx from 'clsx';


export type BadgeStatus = 'draft' | 'waiting' | 'ready' | 'done' | 'cancelled';

interface BadgeProps {
  status: BadgeStatus;
  size?: 'sm' | 'md';
  className?: string;
  label?: string;
}

const STATUS_MAP = {
  draft: {
    dot: 'bg-slate',
    text: 'text-slate',
    bg: 'bg-slate-bg',
    defaultLabel: 'Draft',
  },
  waiting: {
    dot: 'bg-amber',
    text: 'text-amber',
    bg: 'bg-amber-bg',
    defaultLabel: 'Waiting',
  },
  ready: {
    dot: 'bg-blue',
    text: 'text-blue',
    bg: 'bg-blue-muted',
    defaultLabel: 'Ready',
  },
  done: {
    dot: 'bg-green',
    text: 'text-green',
    bg: 'bg-green-bg',
    defaultLabel: 'Done',
  },
  cancelled: {
    dot: 'bg-red',
    text: 'text-red',
    bg: 'bg-red-bg',
    defaultLabel: 'Cancelled',
  },
};

export default function Badge({ status, size = 'md', className, label }: BadgeProps) {
  const config = STATUS_MAP[status] || STATUS_MAP['draft'];

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full font-body font-medium",
        size === 'sm' ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs",
        config.bg,
        config.text,
        className
      )}
    >
      <span className={clsx("rounded-full mr-2", config.dot, size === 'sm' ? "w-1 h-1" : "w-1.5 h-1.5")} />
      {label || config.defaultLabel}
    </span>
  );
}
