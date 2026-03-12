import { forwardRef, SelectHTMLAttributes } from 'react';
import clsx from 'clsx';
import { CaretDown } from '@phosphor-icons/react';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string | number; label: string }[];
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, id, options, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-secondary mb-1">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            id={id}
            ref={ref}
            className={clsx(
              "block w-full appearance-none rounded-md border text-sm font-body px-3 py-2 transition-colors",
              "bg-base text-primary focus:outline-none focus:ring-1 focus:ring-blue",
              error
                ? "border-red focus:border-red focus:ring-red"
                : "border-border focus:border-blue hover:border-border-active",
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-secondary">
            <CaretDown size={14} weight="bold" />
          </div>
        </div>
        {error && <p className="mt-1 text-xs text-red font-medium">{error}</p>}
      </div>
    );
  }
);
Select.displayName = 'Select';
export default Select;
