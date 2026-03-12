import { ButtonHTMLAttributes, forwardRef, ReactNode } from 'react';
import clsx from 'clsx';
import { CircleNotch } from '@phosphor-icons/react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  leftIcon?: ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, leftIcon, disabled, children, ...props }, ref) => {
    
    const baseStyles = "inline-flex items-center justify-center font-medium font-body rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue focus:ring-offset-2 focus:ring-offset-base whitespace-nowrap";
    
    const variants = {
      primary: "bg-blue hover:bg-blue-muted text-white border border-transparent shadow-sm",
      secondary: "bg-surface hover:bg-hover text-primary border border-border shadow-sm",
      danger: "bg-red hover:bg-red-bg hover:border-red border border-transparent text-white shadow-sm",
      ghost: "bg-transparent hover:bg-hover text-secondary hover:text-primary",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs min-w-[64px]",
      md: "h-10 px-4 text-sm min-w-[80px]",
      lg: "h-12 px-6 text-base min-w-[120px]",
    };

    return (
      <button
        ref={ref}
        className={clsx(
          baseStyles,
          variants[variant],
          sizes[size],
          (disabled || loading) && "opacity-50 cursor-not-allowed",
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <CircleNotch className="w-4 h-4 mr-2 animate-spin shrink-0" weight="bold" />
        ) : leftIcon ? (
          <span className="mr-2 shrink-0">{leftIcon}</span>
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
