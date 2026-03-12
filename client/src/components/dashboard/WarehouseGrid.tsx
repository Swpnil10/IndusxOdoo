import { useMemo } from 'react';
import RackCell, { LocationWithStock } from './RackCell';
import { DownloadSimple, ArrowBendDoubleUpRight } from '@phosphor-icons/react';


export interface WarehouseGridProps {
  locations: LocationWithStock[];
}

export default function WarehouseGrid({ locations }: WarehouseGridProps) {
  // Extract special zones
  const inputZ = locations.find(l => l.type === 'input');
  const outputZ = locations.find(l => l.type === 'output');
  const internals = locations.filter(l => l.type === 'internal');

  // Derive rows (letters: A, B, C) and columns (numbers: 1..5)
  const rowsMap = useMemo(() => {
    const map = new Map<string, LocationWithStock[]>();
    
    internals.forEach(loc => {
      // Expecting shortcodes like A1, B3
      const match = loc.shortCode.match(/([A-Za-z]+)(\d+)/);
      if (match) {
        const rowId = match[1].toUpperCase();
        if (!map.has(rowId)) map.set(rowId, []);
        map.get(rowId)?.push(loc);
      }
    });

    // Sort rows alphabetically (A, B, C...)
    const sortedKeys = Array.from(map.keys()).sort();
    
    // Sort columns within each row numerically
    const sortedMap = new Map<string, LocationWithStock[]>();
    let maxCols = 0;
    
    sortedKeys.forEach(key => {
      const arr = map.get(key) || [];
      arr.sort((a, b) => {
        const aNum = parseInt(a.shortCode.match(/\d+/)?.[0] || '0', 10);
        const bNum = parseInt(b.shortCode.match(/\d+/)?.[0] || '0', 10);
        return aNum - bNum;
      });
      sortedMap.set(key, arr);
      if (arr.length > maxCols) maxCols = arr.length;
    });

    return { gridMap: sortedMap, maxCols };
  }, [internals]);

  const handleCellClick = (loc: LocationWithStock) => {
    // Show sliding drawer for loc
    console.log('Clicked', loc);
  };

  return (
    <div className="bg-surface border border-border rounded-xl flex flex-col w-full h-full overflow-hidden shadow-xl relative backdrop-blur-sm bg-opacity-90">
      {/* Glossy Header Overlay */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      
      <div className="flex items-center justify-between p-5 pb-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-6 bg-blue rounded-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
          <h2 className="font-display font-black text-xl text-primary tracking-tight uppercase italic">
            Visual Twin <span className="text-secondary font-light not-italic ml-1">v1.2</span>
          </h2>
        </div>
        
        <div className="flex items-center gap-4 text-[10px] font-bold text-secondary uppercase tracking-widest bg-base px-4 py-2 rounded-full border border-border shadow-inner">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green shadow-[0_0_5px_var(--green)]" /> Optimal
          </span>
          <span className="flex items-center gap-2 border-l border-border pl-4">
            <span className="w-2 h-2 rounded-full bg-amber shadow-[0_0_5px_var(--amber)]" /> Warning
          </span>
          <span className="flex items-center gap-2 border-l border-border pl-4">
            <span className="w-2 h-2 rounded-full bg-red shadow-[0_1px_8px_var(--red)] animate-pulse" /> Critical
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 pt-2 scrollbar-none">
        <div className="flex flex-col gap-8 min-w-max mx-auto py-4 px-2">
          
          {/* Enhanced Input Zone */}
          {inputZ && (
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue/20 to-transparent rounded-lg blur opacity-25 group-hover:opacity-50 transition" />
              <div className="relative w-full flex items-center p-4 rounded-lg bg-base border border-blue/30 text-blue shadow-lg overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue" />
                <div className="p-2 bg-blue/10 rounded-md mr-4">
                  <DownloadSimple size={24} weight="duotone" />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-black text-xs tracking-[0.2em] uppercase opacity-70">Inbound Operations</span>
                  <span className="text-sm font-data font-semibold text-primary/80 mt-0.5">{inputZ.currentStock} Units Pending Putaway</span>
                </div>
                <div className="ml-auto flex items-baseline gap-1">
                  <span className="text-2xl font-black font-data tracking-tighter">{inputZ.capacityPct}</span>
                  <span className="text-xs font-bold opacity-50">%</span>
                </div>
              </div>
            </div>
          )}

          {/* Core Rack Grid with Aisle Layout */}
          <div className="flex flex-col gap-5 py-6 px-4 bg-base/50 rounded-2xl border border-border/50 shadow-inner">
            {Array.from(rowsMap.gridMap.entries()).map(([rowId, cells]) => (
              <div key={rowId} className="flex items-center gap-6">
                {/* Row Indicator */}
                <div className="w-12 h-12 flex items-center justify-center font-display font-black text-lg text-secondary/40 border border-border bg-surface rounded-full shadow-sm">
                  {rowId}
                </div>
                
                {/* Rack Cells */}
                <div
                  className="grid gap-4"
                  style={{
                    gridTemplateColumns: `repeat(${rowsMap.maxCols}, minmax(0, 1fr))`
                  }}
                >
                  {cells.map(loc => (
                    <RackCell key={loc.id} location={loc} onClick={handleCellClick} />
                  ))}
                  
                  {Array.from({ length: rowsMap.maxCols - cells.length }).map((_, i) => (
                    <div key={`empty-${i}`} className="w-24 h-24 opacity-0" />
                  ))}
                </div>
                
                <div className="w-12 h-[1px] bg-gradient-to-r from-border to-transparent" />
              </div>
            ))}
          </div>

          {/* Enhanced Output Zone */}
          {outputZ && (
            <div className="relative group mt-2">
              <div className="absolute -inset-1 bg-gradient-to-r from-amber/20 to-transparent rounded-lg blur opacity-25 group-hover:opacity-50 transition" />
              <div className="relative w-full flex items-center p-4 rounded-lg bg-base border border-amber/30 text-amber shadow-lg overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber" />
                <div className="p-2 bg-amber/10 rounded-md mr-4">
                  <ArrowBendDoubleUpRight size={24} weight="duotone" />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-black text-xs tracking-[0.2em] uppercase opacity-70">Outbound Staging</span>
                  <span className="text-sm font-data font-semibold text-primary/80 mt-0.5">{outputZ.currentStock} Units Staged for Dispatch</span>
                </div>
                <div className="ml-auto flex items-baseline gap-1">
                  <span className="text-2xl font-black font-data tracking-tighter">{outputZ.capacityPct}</span>
                  <span className="text-xs font-bold opacity-50">%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
