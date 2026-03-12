import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { CheckCircle, Info, Warning, XCircle, X } from '@phosphor-icons/react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  onClose: (id: string) => void;
  duration?: number;
}

const icons = {
  success: <CheckCircle className="text-green w-5 h-5 flex-shrink-0" weight="fill" />,
  error: <XCircle className="text-red w-5 h-5 flex-shrink-0" weight="fill" />,
  info: <Info className="text-blue w-5 h-5 flex-shrink-0" weight="fill" />,
  warning: <Warning className="text-amber w-5 h-5 flex-shrink-0" weight="fill" />,
};

export default function Toast({ id, type, title, message, onClose, duration = 4000 }: ToastProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setShow(true));

    if (duration > 0) {
      const timer = setTimeout(() => {
        handleClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration]);

  const handleClose = () => {
    setShow(false);
    setTimeout(() => onClose(id), 300); // Wait for transition
  };

  return (
    <div
      className={clsx(
        "bg-elevated border border-border rounded-md shadow-lg p-4 pointer-events-auto flex gap-3 max-w-sm w-full transform transition-all duration-300 ease-out",
        show ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      )}
      role="alert"
    >
      {icons[type]}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-primary">{title}</p>
        {message && <p className="mt-1 text-xs text-secondary">{message}</p>}
      </div>
      <button
        onClick={handleClose}
        className="flex-shrink-0 ml-4 text-secondary hover:text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-blue rounded-md"
      >
        <span className="sr-only">Close</span>
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
