import { forwardRef, InputHTMLAttributes } from 'react';
import clsx from 'clsx';
import { WarningCircle } from '@phosphor-icons/react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, leftIcon, rightIcon, id, disabled, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-secondary mb-1">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-secondary">
              {leftIcon}
            </div>
          )}
          <input
            id={id}
            ref={ref}
            disabled={disabled}
            className={clsx(
              "block w-full rounded-md border text-sm font-body px-3 py-2 transition-colors",
              "bg-base text-primary placeholder-muted focus:outline-none focus:ring-1 focus:ring-blue",
              leftIcon ? "pl-10" : "pl-3",
              rightIcon || error ? "pr-10" : "pr-3",
              error
                ? "border-red focus:border-red focus:ring-red"
                : "border-border focus:border-blue hover:border-border-active",
              disabled && "opacity-50 cursor-not-allowed bg-surface hover:border-border",
              className
            )}
            {...props}
          />
          {error && !rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <WarningCircle className="h-5 w-5 text-red" aria-hidden="true" />
            </div>
          )}
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-secondary">
              {rightIcon}
            </div>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-red font-medium" id={`${id}-error`}>{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
export default Input;
