import { useNavigate } from 'react-router-dom';
import { WarningCircle } from '@phosphor-icons/react';

export interface RiskItem {
  productId: string;
  productName: string;
  sku: string;
  onHand: number;
  uom: string;
  avgDailyOutflow: number;
  daysRemaining: number | null;
  reorderPoint: number;
}

export interface RiskTableProps {
  data: RiskItem[];
}

function DaysBadge({ days }: { days: number | null }) {
  if (days === null) {
    return <span className="text-secondary font-data">—</span>;
  }
  
  if (days > 30) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded textxs font-medium bg-surface text-secondary border border-border mt-0.5">
        {days}d
      </span>
    );
  }
  
  if (days > 14) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-amber-bg text-amber border border-[var(--amber)] mt-0.5">
        {days}d
      </span>
    );
  }
  
  if (days >= 7) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-[#FF6B35]/10 text-[#FF6B35] border border-[#FF6B35] mt-0.5">
        {days}d
      </span>
    );
  }

  // < 7 days but >= 3 (Critical Alert)
  if (days >= 3) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-amber-bg text-amber border border-[var(--amber)] animate-pulse shadow-[0_0_8px_var(--amber)] mt-0.5">
        <WarningCircle className="mr-1 mt-px" size={12} weight="bold" />
        {days}d
      </span>
    );
  }

  // < 3 days (Extreme Stockout Risk)
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-red-bg text-red border border-[var(--red)] animate-pulse shadow-[0_0_12px_var(--red)] mt-0.5 ring-2 ring-red ring-offset-2 ring-offset-base">
      <WarningCircle className="mr-1 mt-px" size={12} weight="bold" />
      {days}d
    </span>
  );
}

export default function RiskTable({ data }: RiskTableProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-surface border border-border rounded-lg h-full flex flex-col shadow-sm">
      <div className="p-4 border-b border-border flex items-center justify-between shrink-0">
        <h3 className="font-display font-semibold text-primary uppercase text-sm tracking-wide flex items-center gap-2">
          Stockout Risk
          <span className="text-secondary text-xs normal-case tracking-normal">Top 10</span>
        </h3>
      </div>
      
      <div className="flex-1 overflow-auto scrollbar-none">
        <table className="w-full text-left whitespace-nowrap divide-y divide-border">
          <thead className="bg-[var(--bg-elevated)] sticky top-0 z-10 text-[11px] font-semibold text-secondary uppercase tracking-wider">
            <tr>
              <th scope="col" className="px-4 py-3 border-b border-[var(--border)]">Product</th>
              <th scope="col" className="px-4 py-3 border-b border-[var(--border)] text-right">On Hand</th>
              <th scope="col" className="px-4 py-3 border-b border-[var(--border)] text-right hidden sm:table-cell">Daily Outflow</th>
              <th scope="col" className="px-4 py-3 border-b border-[var(--border)] text-right">Left</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-active)]/30">
            {data.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-sm text-secondary italic">
                  No critical stock risks
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr 
                  key={item.productId} 
                  className="hover:bg-hover transition-colors group cursor-pointer"
                  onClick={() => navigate(`/products/${item.productId}`)}
                >
                  <td className="px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-medium text-primary truncate max-w-[120px] sm:max-w-xs transition-colors group-hover:text-blue">
                        {item.productName}
                      </span>
                      <span className="text-[11px] font-data text-secondary mt-0.5">
                        {item.sku}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-data font-bold text-sm text-primary tracking-tight">
                      {item.onHand.toLocaleString()}
                    </span>
                    <span className="text-xs text-muted ml-1 uppercase">{item.uom}</span>
                  </td>
                  <td className="px-4 py-3 text-right hidden sm:table-cell">
                    <span className="text-xs font-data text-secondary">
                      {item.avgDailyOutflow.toFixed(1)}/d
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-data text-sm">
                    <DaysBadge days={item.daysRemaining} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
