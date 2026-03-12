import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { X } from '@phosphor-icons/react';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const sizeConfig = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-3xl',
};

export default function Modal({ open, onClose, title, size = 'md', children, footer }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => setShow(true));
      
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    } else {
      setShow(false);
      const timer = setTimeout(() => setMounted(false), 200); // Wait for transition
      return () => clearTimeout(timer);
    }
  }, [open, onClose]);

  // Focus trap implementation
  useEffect(() => {
    if (show && modalRef.current) {
      const focusableElements = modalRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusableElements.length) {
        (focusableElements[0] as HTMLElement).focus();
      }
    }
  }, [show]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
      {/* Backdrop */}
      <div
        className={clsx(
          "fixed inset-0 bg-black/60 backdrop-blur-[2px] pointer-events-auto transition-opacity duration-200 ease-out",
          show ? "opacity-100" : "opacity-0"
        )}
        onClick={onClose}
      ></div>

      {/* Modal Container */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={clsx(
          "bg-elevated text-primary rounded-[var(--radius-lg)] shadow-xl w-full mx-4 relative overflow-hidden pointer-events-auto flex flex-col max-h-[90vh]",
          sizeConfig[size],
          "transform transition-all duration-150 ease-out",
          show ? "scale-100 opacity-100" : "scale-95 opacity-0"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-surface shrink-0">
          <h2 id="modal-title" className="text-lg font-display font-semibold">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover transition-colors focus:outline-none focus:ring-2 focus:ring-blue"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="p-4 bg-surface border-t border-border flex items-center justify-end gap-3 shrink-0 rounded-b-lg">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
