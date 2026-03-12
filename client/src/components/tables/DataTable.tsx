import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
  getPaginationRowModel,
  RowSelectionState,
} from '@tanstack/react-table';
import { useState, useMemo } from 'react';
import clsx from 'clsx';
import Pagination from './Pagination';
import Skeleton from '../ui/Skeleton';
import Button from '../ui/Button';

export interface BulkAction {
  label: string;
  onClick: (selectedRows: any[]) => void;
  icon?: React.ReactNode;
}

interface DataTableProps<TData> {
  data: TData[];
  columns: ColumnDef<TData, any>[];
  selectable?: boolean;
  bulkActions?: BulkAction[];
  onRowClick?: (row: TData) => void;
  sortable?: boolean;
  loading?: boolean;
  emptyMessage?: string;
  rowIdKey?: keyof TData;
}

export default function DataTable<TData>({
  data,
  columns,
  selectable = false,
  bulkActions = [],
  onRowClick,
  sortable = true,
  loading = false,
  emptyMessage = 'No data found. Create a new entry to get started.',
  rowIdKey = 'id' as keyof TData,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const finalColumns = useMemo(() => {
    if (!selectable) return columns;
    return [
      {
        id: 'select',
        header: ({ table }) => (
          <div className="px-1 flex items-center justify-center">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-border bg-base text-blue focus:ring-blue transition-colors cursor-pointer"
              checked={table.getIsAllPageRowsSelected()}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="px-1 flex items-center justify-center">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-border bg-base text-blue focus:ring-blue transition-colors cursor-pointer"
              checked={row.getIsSelected()}
              disabled={!row.getCanSelect()}
              onChange={row.getToggleSelectedHandler()}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        ),
        size: 40,
      } as ColumnDef<TData, any>,
      ...columns,
    ];
  }, [selectable, columns]);

  const table = useReactTable({
    data,
    columns: finalColumns,
    state: {
      sorting,
      rowSelection,
    },
    enableSorting: sortable,
    enableRowSelection: selectable,
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => String(row[rowIdKey]),
  });

  const selectedRows = table.getSelectedRowModel().rows.map(r => r.original);

  return (
    <div className="bg-surface border border-border rounded-lg shadow-sm flex flex-col w-full h-full overflow-hidden relative font-body">
      
      {/* Bulk Actions Toolbar */}
      <div
        className={clsx(
          "absolute top-0 left-0 right-0 h-11 bg-elevated border-b border-blue px-4 flex items-center justify-between z-20 transition-transform duration-200 ease-out",
          selectedRows.length > 0 ? "translate-y-0" : "-translate-y-full"
        )}
      >
        <div className="flex items-center gap-3 text-sm font-medium">
          <span className="text-blue px-2 py-0.5 rounded-full bg-blue-muted text-xs font-bold w-6 h-6 flex items-center justify-center text-center font-data">
            {selectedRows.length}
          </span>
          <span className="text-primary font-body">selected</span>
        </div>
        <div className="flex items-center gap-2">
          {bulkActions.map((action, i) => (
            <Button
              key={i}
              variant="secondary"
              size="sm"
              leftIcon={action.icon}
              onClick={() => {
                action.onClick(selectedRows);
                table.toggleAllRowsSelected(false);
              }}
            >
              {action.label}
            </Button>
          ))}
          <Button variant="ghost" size="sm" onClick={() => table.toggleAllRowsSelected(false)}>
            Clear
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-t-lg relative scrollbar-none min-h-[400px]">
        <table className="w-full text-left whitespace-nowrap min-w-[800px] border-collapse relative">
          <thead className="bg-elevated sticky top-0 z-10 transition-colors">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    scope="col"
                    className="px-4 py-3 border-b border-border bg-elevated first:border-l-0 text-secondary transition-colors"
                    style={{ width: header.column.getSize() }}
                  >
                    {!header.isPlaceholder && flexRender(header.column.columnDef.header, header.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-border/50 transition-colors">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i} className="bg-surface h-[44px]">
                  {columns.map((_, colIdx) => (
                    <td key={colIdx} className="px-4 py-2">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-6 py-12 text-center h-[200px]">
                  <p className="text-sm text-secondary font-medium font-body inline-block px-4 py-2 border border-border rounded-md bg-elevated shadow-sm">
                    {emptyMessage}
                  </p>
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row, index) => {
                const isSelected = row.getIsSelected();
                return (
                  <tr
                    key={row.id}
                    onClick={() => {
                      if (onRowClick) onRowClick(row.original);
                    }}
                    className={clsx(
                      "group cursor-pointer font-body text-sm h-[44px] transition-colors duration-75 relative",
                      isSelected
                        ? "bg-blue-muted hover:bg-blue-muted/80 shadow-[inset_3px_0_0_0_var(--blue)]"
                        : index % 2 === 0
                          ? "bg-surface hover:bg-hover hover:shadow-[inset_3px_0_0_0_var(--blue)]"
                          : "bg-base hover:bg-hover hover:shadow-[inset_3px_0_0_0_var(--blue)]"
                    )}
                  >
                    {row.getVisibleCells().map(cell => (
                      <td 
                        key={cell.id} 
                        className="px-4 py-2 text-primary whitespace-nowrap align-middle transition-colors"
                        style={{ width: cell.column.getSize() }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination table={table} />
    </div>
  );
}
