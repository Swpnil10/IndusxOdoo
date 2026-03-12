import { useMemo, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { ClockCounterClockwise, MagnifyingGlass, DownloadSimple } from '@phosphor-icons/react';
import DataTable from '../../components/tables/DataTable';
import ColumnHeader from '../../components/tables/ColumnHeader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { exportToCSV } from '../../shared/utils/csvExport';
import { useNotificationStore } from '../../store/notificationStore';
import { useInventoryStore, StockMove } from '../../store/inventoryStore';
import clsx from 'clsx';

const TYPES = [
  { label: 'All', value: null },
  { label: 'Receipts', value: 'REC' },
  { label: 'Deliveries', value: 'DEL' },
  { label: 'Transfers', value: 'TRN' },
  { label: 'Adjustments', value: 'ADJ' },
];

export default function MoveHistoryPage() {
  const [search, setSearch] = useState('');
  const [activeType, setActiveType] = useState<string | null>(null);
  const addNotification = useNotificationStore(state => state.addNotification);
  const moves = useInventoryStore(state => state.moves);

  const columns = useMemo<ColumnDef<StockMove>[]>(
    () => [
      {
        accessorKey: 'date',
        header: ({ column }) => <ColumnHeader column={column} title="Timestamp" />,
        cell: (info) => <span className="font-data text-secondary">{info.getValue() as string}</span>,
      },
      {
        accessorKey: 'reference',
        header: ({ column }) => <ColumnHeader column={column} title="Reference" />,
        cell: (info) => <span className="font-semibold text-blue">{info.getValue() as string}</span>,
      },
      {
        accessorKey: 'product',
        header: ({ column }) => <ColumnHeader column={column} title="Product" />,
        cell: (info: any) => (
          <div className="flex flex-col">
            <span className="font-medium text-primary">{info.row.original.product}</span>
            <span className="text-[10px] font-data text-secondary">{info.row.original.sku}</span>
          </div>
        ),
      },
      {
        accessorKey: 'from',
        header: ({ column }) => <ColumnHeader column={column} title="From" />,
        cell: (info) => <span className="bg-base border border-border px-1.5 py-0.5 rounded text-[11px] font-data text-secondary max-w-[120px] truncate block">{info.getValue() as string}</span>,
      },
      {
        accessorKey: 'to',
        header: ({ column }) => <ColumnHeader column={column} title="To" />,
        cell: (info) => <span className="bg-base border border-border px-1.5 py-0.5 rounded text-[11px] font-data text-secondary max-w-[120px] truncate block">{info.getValue() as string}</span>,
      },
      {
        accessorKey: 'qty',
        header: ({ column }) => <ColumnHeader column={column} title="Quantity" />,
        cell: (info) => {
          const qty = info.getValue() as number;
          return (
            <span className={clsx(
              "font-data font-bold",
              qty > 0 ? "text-green" : qty < 0 ? "text-red" : "text-primary"
            )}>
              {qty > 0 ? `+${qty}` : qty}
            </span>
          );
        },
      },
      {
        accessorKey: 'user',
        header: ({ column }) => <ColumnHeader column={column} title="User" />,
        cell: (info) => <span className="text-secondary text-xs">{info.getValue() as string}</span>,
      },
    ],
    []
  );

  const filteredData = useMemo(() => {
    return moves.filter(item => {
      const matchesSearch = item.reference.toLowerCase().includes(search.toLowerCase()) || 
                           item.product.toLowerCase().includes(search.toLowerCase()) ||
                           item.sku.toLowerCase().includes(search.toLowerCase());
      const matchesType = activeType ? item.reference.startsWith(activeType) : true;
      return matchesSearch && matchesType;
    });
  }, [search, activeType, moves]);

  const handleExport = () => {
    if (filteredData.length === 0) {
      addNotification({ type: 'warning', title: 'Export Failed', message: 'No data to export with current filters.' });
      return;
    }
    exportToCSV(filteredData, `move_history_${new Date().toISOString().split('T')[0]}`);
    addNotification({ type: 'success', title: 'Export Started', message: 'Your move history CSV is being generated.' });
  };

  return (
    <div className="flex flex-col gap-6 h-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out fill-mode-both">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <ClockCounterClockwise size={28} className="text-secondary" />
            Move History
          </h1>
          <p className="text-sm text-secondary mt-1">Audit log of every stock movement across all warehouses.</p>
        </div>
        <div className="flex items-center gap-3">
          <Input
            placeholder="Search reference or product..."
            leftIcon={<MagnifyingGlass size={16} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-80"
          />
          <Button 
            variant="secondary" 
            leftIcon={<DownloadSimple size={18} />}
            onClick={handleExport}
          >
            Export CSV
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {TYPES.map((t) => (
          <button
            key={t.label}
            onClick={() => setActiveType(t.value)}
            className={clsx(
              "px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all border whitespace-nowrap",
              activeType === t.value
                ? "bg-blue text-white border-blue shadow-lg shadow-blue/20"
                : "bg-surface text-secondary border-border hover:border-border-active hover:text-primary"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-[500px]">
        <DataTable
          data={filteredData}
          columns={columns}
          selectable={false}
          sortable={true}
          emptyMessage="No stock movements found matching your criteria."
        />
      </div>
    </div>
  );
}
