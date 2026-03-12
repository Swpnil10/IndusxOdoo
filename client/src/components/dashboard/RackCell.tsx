import clsx from 'clsx';
import Tooltip from '../ui/Tooltip';

export interface LocationWithStock {
  id: string;
  name: string;
  shortCode: string;
  type: 'internal' | 'input' | 'output' | 'transit' | 'virtual';
  currentStock: number;
  maxCapacity: number;
  capacityPct: number;
  productCount: number;
}

export interface RackCellProps {
  location: LocationWithStock;
  onClick: (location: LocationWithStock) => void;
}

function getCellColorClass(pct: number): string {
  if (pct === 0) return 'text-muted border-l-muted';
  if (pct < 50) return 'text-green border-l-green';
  if (pct <= 85) return 'text-amber border-l-amber';
  return 'text-red border-l-red';
}

function getCellBgVar(pct: number): string {
  if (pct === 0) return 'var(--capacity-empty)';
  if (pct < 50) return 'var(--capacity-low)';
  if (pct <= 85) return 'var(--capacity-mid)';
  return 'var(--capacity-high)';
}

export default function RackCell({ location, onClick }: RackCellProps) {
  const isSpecial = location.type !== 'internal';

  // For special types, return simpler cells or handled outside by WarehouseGrid
  if (isSpecial) return null; // WarehouseGrid might use a custom bar for input/output

  const bgColorVar = getCellBgVar(location.capacityPct);
  const colorClass = getCellColorClass(location.capacityPct);

  return (
    <Tooltip
      position="top"
      content={
        <div className="w-56 p-2 bg-elevated rounded-lg shadow-2xl border border-border">
          <div className="flex justify-between font-display font-black mb-3 text-xs border-b border-border pb-2 uppercase tracking-widest text-secondary">
            <span>{location.name}</span>
            <span className={clsx(
              location.capacityPct < 50 ? "text-green" : 
              location.capacityPct <= 85 ? "text-amber" : "text-red"
            )}>
              {location.capacityPct}% FULL
            </span>
          </div>
          <div className="flex items-center gap-2 mb-3">
             <div className="w-1.5 h-1.5 rounded-full bg-blue animate-pulse" />
             <span className="text-[10px] font-bold text-primary uppercase tracking-tight">{location.productCount} Distinct Product Lines</span>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-[11px] font-data group/item">
              <span className="text-secondary group-hover/item:text-primary transition-colors truncate w-32">Steel Rod 10mm</span>
              <span className="text-primary font-bold">420 units</span>
            </div>
            <div className="flex justify-between text-[11px] font-data group/item">
              <span className="text-secondary group-hover/item:text-primary transition-colors truncate w-32">PVC Pipe 50mm</span>
              <span className="text-primary font-bold">128 units</span>
            </div>
          </div>
          <div className="mt-3 pt-2 border-t border-border flex justify-between items-center italic text-[9px] text-secondary">
            <span>Occupancy Level:</span>
            <span>{location.currentStock} / {location.maxCapacity}</span>
          </div>
        </div>
      }
    >
      <button
        onClick={() => onClick(location)}
        className={clsx(
          "w-24 h-24 rounded-xl border flex flex-col items-center justify-center p-3",
          "transition-all duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-blue relative overflow-hidden group cursor-pointer",
          location.capacityPct > 85 ? "shadow-[0_8px_20px_-10px_rgba(239,68,68,0.5)] border-red/40" : 
          location.capacityPct > 50 ? "shadow-lg border-amber/30" : "shadow-md border-border"
        )}
        style={{
          background: `linear-gradient(135deg, color-mix(in srgb, ${bgColorVar} 15%, var(--bg-surface)), var(--bg-surface))`,
        }}
      >
        {/* Animated Background Pulse for High Occupancy */}
        {location.capacityPct > 85 && (
          <div className="absolute inset-0 bg-red/5 animate-pulse" />
        )}
        
        <span className="text-[10px] font-display text-secondary/60 tracking-[0.2em] font-black uppercase mb-1">
          {location.shortCode}
        </span>
        
        <div className="relative">
          <span className={clsx("text-2xl font-black font-data tracking-tighter drop-shadow-sm", colorClass.split(' ')[0])}>
            {location.capacityPct}
          </span>
          <span className={clsx("text-[10px] font-bold ml-0.5 opacity-50", colorClass.split(' ')[0])}>%</span>
        </div>

        <div className="mt-auto flex items-center gap-1.5">
          <div className={clsx("w-1.5 h-1.5 rounded-full", 
            location.capacityPct === 0 ? "bg-muted" :
            location.capacityPct < 50 ? "bg-green shadow-[0_0_5px_var(--green)]" :
            location.capacityPct <= 85 ? "bg-amber shadow-[0_0_5px_var(--amber)]" : "bg-red shadow-[0_0_8px_var(--red)]"
          )} />
          <span className="text-[9px] font-data font-bold text-secondary uppercase tracking-tighter">
            {location.productCount} SKUs
          </span>
        </div>
        
        {/* Industrial Detail Lines */}
        <div className="absolute top-0 right-0 p-1 opacity-20">
          <div className="w-2 h-2 border-t border-r border-primary" />
        </div>
        <div className="absolute bottom-0 left-0 p-1 opacity-20">
          <div className="w-2 h-2 border-b border-l border-primary" />
        </div>

        {/* Hover Highlight Overlay */}
        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <div className={clsx(
          "absolute inset-0 border-2 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition-all scale-105 group-hover:scale-100",
          location.capacityPct > 85 ? "border-red/50" : "border-blue/50"
        )} />
      </button>
    </Tooltip>
  );
}
