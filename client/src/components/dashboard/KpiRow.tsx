import { useEffect, useState,  } from 'react';
import { Package, WarningCircle, ArrowDownLeft, ArrowUpRight } from '@phosphor-icons/react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

interface KpiData {
  total_products: number;
  low_stock_count: number;
  pending_receipts: number;
  pending_deliveries: number;
}

// Simulated count-up hook
function useCountUp(endVal: number, duration: number = 600) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = timestamp - startTime;
      const fraction = Math.min(progress / duration, 1);
      
      setCount(Math.floor(endVal * easeOutCubic(fraction)));

      if (fraction < 1) {
        animationFrame = requestAnimationFrame(step);
      }
    };

    animationFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrame);
  }, [endVal, duration]);

  return count;
}

function KpiCard({ title, value, subtitle, icon: Icon, trendConfig, onClick }: any) {
  const animatedVal = useCountUp(value, 600);

  return (
    <div
      onClick={onClick}
      className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between hover:border-blue transition-colors cursor-pointer group shadow-sm h-full"
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-[11px] font-body uppercase text-secondary font-semibold tracking-wider">
          {title}
        </h3>
        <Icon size={20} className="text-secondary group-hover:text-blue transition-colors" weight="duotone" />
      </div>
      <div>
        <p className="text-3xl font-data text-primary mb-1">
          {new Intl.NumberFormat().format(animatedVal)}
        </p>
        {subtitle && (
          <p className={clsx("text-xs font-body flex items-center gap-1", trendConfig?.color)}>
            {trendConfig?.icon && <trendConfig.icon size={12} weight="bold" />}
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export default function KpiRow({ data }: { data: KpiData }) {
  const navigate = useNavigate();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <KpiCard
        title="Total Products"
        value={data.total_products || 0}
        subtitle="3 added this week"
        icon={Package}
        trendConfig={{ color: 'text-green', icon: ArrowUpRight }}
        onClick={() => navigate('/products')}
      />
      <KpiCard
        title="Low Stock Items"
        value={data.low_stock_count || 0}
        subtitle="Action required soon"
        icon={WarningCircle}
        trendConfig={{ color: 'text-red', icon: WarningCircle }}
        onClick={() => navigate('/products?filter=lowStock')}
      />
      <KpiCard
        title="Pending Receipts"
        value={data.pending_receipts || 0}
        subtitle="To process today"
        icon={ArrowDownLeft}
        trendConfig={{ color: 'text-amber' }}
        onClick={() => navigate('/operations/receipts?status=ready')}
      />
      <KpiCard
        title="Pending Deliveries"
        value={data.pending_deliveries || 0}
        subtitle="Shipments pending"
        icon={ArrowUpRight}
        trendConfig={{ color: 'text-blue' }}
        onClick={() => navigate('/operations/deliveries?status=ready')}
      />
    </div>
  );
}
