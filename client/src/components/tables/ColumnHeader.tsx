import { Column } from '@tanstack/react-table';
import { CaretUp, CaretDown, CaretUpDown } from '@phosphor-icons/react';
import clsx from 'clsx';

interface ColumnHeaderProps<TData, TValue> {
  column: Column<TData, TValue>;
  title: string;
  className?: string;
}

export default function ColumnHeader<TData, TValue>({
  column,
  title,
  className,
}: ColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return (
      <div className={clsx("text-[11px] font-semibold uppercase tracking-wider text-secondary", className)}>
        {title}
      </div>
    );
  }

  return (
    <button
      onClick={column.getToggleSortingHandler()}
      className={clsx(
        "flex items-center gap-1 group focus:outline-none text-[11px] font-semibold uppercase tracking-wider transition-colors",
        column.getIsSorted() ? "text-primary" : "text-secondary hover:text-primary",
        className
      )}
    >
      <span>{title}</span>
      <span className="flex items-center text-muted group-hover:text-secondary h-4">
        {{
          asc: <CaretUp size={12} weight="bold" className="text-blue" />,
          desc: <CaretDown size={12} weight="bold" className="text-blue" />,
        }[column.getIsSorted() as string] ?? (
          <CaretUpDown size={12} weight="bold" />
        )}
      </span>
    </button>
  );
}
