import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { ArrowRight } from '@phosphor-icons/react';
import Badge from '../ui/Badge';
import { BadgeStatus } from '../ui/Badge';

export interface KanbanItem {
  id: string;
  reference: string;
  counterparty: string;
  scheduledDate: string; // ISO string or human string for now
  status: BadgeStatus;
  lineCount: number;
}

export interface KanbanCardProps {
  title: string;
  icon: React.ReactNode;
  operationType: 'receipt' | 'transfer' | 'delivery';
  items: KanbanItem[];
  count: number;
  accentColor: string; // e.g. "border-l-blue", "text-blue"
}

// Dummy helper for scheduled dates (e.g. overdues/today/tomorrow)
function DateLabel({ date }: { date: string }) {
  // Hardcoded for mockup, ideally use a date helper function
  if (date === 'Today') return <span className="font-medium text-amber">Today</span>;
  if (date === 'Tomorrow') return <span>Tomorrow</span>;
  if (date.startsWith('Overdue')) return <span className="font-medium text-red">{date}</span>;
  return <span>{date}</span>;
}

export default function KanbanCard({ title, icon, operationType, items, count, accentColor }: KanbanCardProps) {
  const navigate = useNavigate();
  const visibleItems = items.slice(0, 5);
  const overflow = Math.max(0, count - 5);

  const getDetailPath = (id: string) => {
    const pluralType = operationType === 'delivery' ? 'deliveries' : `${operationType}s`;
    return `/operations/${pluralType}/${id}`;
  };

  const getListPath = () => {
    const pluralType = operationType === 'delivery' ? 'deliveries' : `${operationType}s`;
    return `/operations/${pluralType}`;
  };

  return (
    <div className={clsx("bg-surface border border-border rounded-lg flex flex-col h-full", accentColor)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          {icon}
          <h3 className="font-body font-semibold text-primary uppercase text-sm tracking-wide">
            {title}
          </h3>
        </div>
        <div className={clsx("px-2.5 py-0.5 rounded-full text-xs font-bold font-data", 
          operationType === 'receipt' ? 'bg-blue-muted text-blue' :
          operationType === 'delivery' ? 'bg-amber-bg text-amber' :
          'bg-purple-bg text-purple')}
        >
          {count}
        </div>
      </div>

      {/* Items List */}
      <div className="flex flex-col flex-1 divide-y divide-border">
        {visibleItems.length === 0 ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-secondary">
            <p className="text-sm">No pending tasks</p>
          </div>
        ) : (
          visibleItems.map(item => (
            <button
              key={item.id}
              onClick={() => navigate(getDetailPath(item.id))}
              className="text-left p-4 hover:bg-hover transition-colors group relative"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-data font-medium text-primary tracking-tight text-sm">
                  {item.reference}
                </span>
                <Badge status={item.status as BadgeStatus} size="sm" />
              </div>
              <div className="flex justify-between items-end text-xs text-secondary mt-1">
                <span className="truncate max-w-[120px]" title={item.counterparty}>
                  {item.counterparty}
                </span>
              </div>
              <div className="flex justify-between items-baseline text-xs text-secondary mt-1">
                <span>
                  <DateLabel date={item.scheduledDate} /> · {item.lineCount} products
                </span>
                <ArrowRight size={14} className="opacity-0 group-hover:opacity-100 text-blue transition-opacity translate-x-1" />
              </div>
            </button>
          ))
        )}
      </div>

      {/* Overflow Button */}
      {overflow > 0 && (
        <button
          onClick={() => navigate(getListPath())}
          className="p-3 text-sm text-center font-medium text-secondary hover:text-primary hover:bg-hover transition-colors rounded-b border-t border-border flex items-center justify-center gap-2 group w-full"
        >
          {`+ ${overflow} more`}
          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </button>
      )}
    </div>
  );
}
