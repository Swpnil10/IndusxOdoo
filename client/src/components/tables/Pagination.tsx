import { Table } from '@tanstack/react-table';
import { CaretLeft, CaretRight, CaretDoubleLeft, CaretDoubleRight } from '@phosphor-icons/react';
import Button from '../ui/Button';
import Select from '../ui/Select';

interface PaginationProps<TData> {
  table: Table<TData>;
}

export default function Pagination<TData>({ table }: PaginationProps<TData>) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-base shrink-0">
      <div className="flex items-center gap-2">
        <p className="text-xs text-secondary font-medium">
          Page <span className="text-primary font-data font-semibold">{table.getState().pagination.pageIndex + 1}</span> of{' '}
          <span className="text-primary font-data font-semibold">{table.getPageCount() || 1}</span>
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs text-secondary font-medium">Show</span>
          <Select
            value={table.getState().pagination.pageSize}
            onChange={e => table.setPageSize(Number(e.target.value))}
            className="h-8 py-1 px-2 text-xs min-w-[70px] bg-surface"
            options={[
              { value: 10, label: '10' },
              { value: 20, label: '20' },
              { value: 50, label: '50' },
            ]}
          />
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            aria-label="First page"
            className="w-8 h-8 p-0 min-w-0 flex items-center justify-center bg-surface"
          >
            <CaretDoubleLeft size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            aria-label="Previous page"
            className="w-8 h-8 p-0 min-w-0 flex items-center justify-center bg-surface"
          >
            <CaretLeft size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            aria-label="Next page"
            className="w-8 h-8 p-0 min-w-0 flex items-center justify-center bg-surface"
          >
            <CaretRight size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            aria-label="Last page"
            className="w-8 h-8 p-0 min-w-0 flex items-center justify-center bg-surface"
          >
            <CaretDoubleRight size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}
