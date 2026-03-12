import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { ArrowsLeftRight, Plus } from '@phosphor-icons/react';
import DataTable from '../../components/tables/DataTable';
import ColumnHeader from '../../components/tables/ColumnHeader';
import Badge, { BadgeStatus } from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import clsx from 'clsx';
import { useInventoryStore, Operation } from '../../store/inventoryStore';

const STATUSES: { label: string; value: string | null }[] = [
  { label: 'All', value: null },
  { label: 'Draft', value: 'draft' },
  { label: 'Waiting', value: 'waiting' },
  { label: 'Ready', value: 'ready' },
  { label: 'Done', value: 'done' },
];

export default function TransfersListPage() {
  const navigate = useNavigate();
  const { operations } = useInventoryStore();
  const [activeStatus, setActiveStatus] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const transfers = useMemo(() => 
    operations.filter(op => op.type === 'transfer'), 
    [operations]
  );

  const columns = useMemo<ColumnDef<Operation>[]>(
    () => [
      {
        accessorKey: 'reference',
        header: ({ column }) => <ColumnHeader column={column} title="Reference" />,
        cell: (info) => <span className="font-data font-semibold text-blue">{info.getValue() as string}</span>,
      },
      {
        accessorKey: 'warehouse',
        header: ({ column }) => <ColumnHeader column={column} title="From/To" />,
        cell: (_info) => (
          <div className="flex items-center gap-2">
            <span className="font-data px-1.5 py-0.5 border border-border bg-base rounded text-secondary text-xs">WH/IN</span>
            <span className="text-secondary font-display text-xs">→</span>
            <span className="font-data px-1.5 py-0.5 border border-border bg-base rounded text-secondary text-xs">WH/OUT</span>
          </div>
        ),
      },
      {
        accessorKey: 'scheduledDate',
        header: ({ column }) => <ColumnHeader column={column} title="Scheduled" />,
        cell: (info) => <span className="font-data text-secondary">{info.getValue() as string}</span>,
      },
      {
        accessorKey: 'lines',
        header: ({ column }) => <ColumnHeader column={column} title="Lines" />,
        cell: (info) => <span className="font-data">{(info.getValue() as any[]).length}</span>,
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <ColumnHeader column={column} title="Status" />,
        cell: (info) => <Badge status={info.getValue() as BadgeStatus} />,
      },
    ],
    []
  );

  const filteredData = useMemo(() => {
    return transfers.filter(item => {
      const matchStatus = activeStatus ? item.status === activeStatus : true;
      const matchSearch = item.reference.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });
  }, [transfers, activeStatus, search]);

  const handleRowClick = (row: Operation) => {
    navigate(`/operations/transfers/${row.id}`);
  };

  return (
    <div className="flex flex-col gap-6 h-full max-w-7xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out fill-mode-both">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <ArrowsLeftRight size={28} className="text-purple" />
            Transfers
          </h1>
          <p className="text-sm text-secondary mt-1 max-w-md">Manage internal stock movements and putaways.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:w-64"
          />
          <Button
            leftIcon={<Plus size={18} weight="bold" />}
            onClick={() => navigate('/operations/transfers/new')}
          >
            New Transfer
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {STATUSES.map((s) => (
          <button
            key={s.label}
            onClick={() => setActiveStatus(s.value)}
            className={clsx(
              "px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all border whitespace-nowrap",
              activeStatus === s.value
                ? "bg-purple text-white border-purple shadow-lg shadow-purple/20"
                : "bg-surface text-secondary border-border hover:bg-hover hover:border-border-active hover:text-primary"
            )}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-[500px]">
        <DataTable
          data={filteredData}
          columns={columns}
          onRowClick={handleRowClick}
          selectable={true}
        />
      </div>
    </div>
  );
}
