import { useState } from 'react';
import clsx from 'clsx';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  position?: 'top' | 'right' | 'bottom' | 'left';
  delay?: number;
}

export default function Tooltip({ content, children, position = 'top', delay = 200 }: TooltipProps) {
  const [show, setShow] = useState(false);
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    const t = setTimeout(() => setShow(true), delay);
    setTimer(t);
  };

  const handleMouseLeave = () => {
    if (timer) clearTimeout(timer);
    setShow(false);
  };

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
    >
      {/* Target element */}
      {children}

      {/* Tooltip content */}
      <div
        className={clsx(
          "absolute z-50 whitespace-normal min-w-max pointer-events-none transition-all duration-150 ease-out",
          show ? "opacity-100 scale-100" : "opacity-0 scale-95",
          // Position mappings (simplified positioning without complex calculation)
          position === 'top' && "bottom-full left-1/2 -translate-x-1/2 mb-2 origin-bottom",
          position === 'bottom' && "top-full left-1/2 -translate-x-1/2 mt-2 origin-top",
          position === 'left' && "right-full top-1/2 -translate-y-1/2 mr-2 origin-right",
          position === 'right' && "left-full top-1/2 -translate-y-1/2 ml-2 origin-left"
        )}
      >
        <div className="bg-elevated border border-border text-primary text-xs px-2.5 py-1.5 rounded-md shadow-lg max-w-xs font-body leading-relaxed">
          {content}
        </div>
      </div>
    </div>
  );
}
