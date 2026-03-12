import { useState, useMemo } from 'react';
import { CaretDown, MapPin } from '@phosphor-icons/react';
import clsx from 'clsx';
import Select from '../ui/Select';
import { useWarehouseStore, Location } from '../../store/warehouseStore';

export interface LocationPickerProps {
  onSelect: (locationId: string, locationCode: string) => void;
  selectedCode?: string;
  disabled?: boolean;
}

export default function LocationPicker({ onSelect, selectedCode, disabled }: LocationPickerProps) {
  const { availableWarehouses } = useWarehouseStore();
  const [warehouseId, setWarehouseId] = useState(availableWarehouses[0]?.id || '');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const warehouseOptions = useMemo(() => 
    availableWarehouses.map(w => ({ value: w.id, label: w.name })),
    [availableWarehouses]
  );

  const selectedWarehouse = useMemo(() => 
    availableWarehouses.find(w => w.id === warehouseId),
    [availableWarehouses, warehouseId]
  );

  // Flatten locations for search/selection
  const locations = useMemo(() => {
    if (!selectedWarehouse?.locations) return [];
    
    const flatten = (locs: Location[]): Location[] => {
      return locs.reduce((acc, loc) => {
        acc.push(loc);
        if (loc.children) acc.push(...flatten(loc.children));
        return acc;
      }, [] as Location[]);
    };

    return flatten(selectedWarehouse.locations);
  }, [selectedWarehouse]);

  const results = search
    ? locations.filter(l => 
        l.name.toLowerCase().includes(search.toLowerCase()) || 
        l.code.toLowerCase().includes(search.toLowerCase())
      )
    : locations;

  return (
    <div className="flex flex-col gap-3 relative font-body text-sm w-full max-w-sm">
      <Select
        label="Warehouse"
        value={warehouseId}
        onChange={(e) => setWarehouseId(e.target.value)}
        options={warehouseOptions}
        disabled={disabled}
      />
      <div>
        <label className="block text-sm font-medium text-secondary mb-1">
          Location
        </label>
        <div className="relative">
          <div 
            className={clsx(
              "flex items-center justify-between border rounded-md px-3 py-2 cursor-pointer transition-colors bg-base",
              open ? "border-blue ring-1 ring-blue" : "border-border hover:border-border-active",
              disabled && "opacity-50 cursor-not-allowed hover:border-border"
            )}
            onClick={() => !disabled && setOpen(!open)}
          >
            <span className={clsx("font-data text-primary", !selectedCode && "text-muted font-body")}>
              {selectedCode || "Select rack or zone..."}
            </span>
            <CaretDown size={14} className="text-secondary" />
          </div>

          {open && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-elevated border border-border shadow-2xl rounded-md z-50 py-1 max-h-48 overflow-auto">
              {/* Dummy search input inside dropdown */}
              <div className="px-3 py-1.5 border-b border-border sticky top-0 bg-elevated z-10">
                <input 
                  autoFocus
                  placeholder="Type to filter..."
                  className="w-full bg-base border border-border rounded p-1 text-xs outline-none focus:border-blue text-primary"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="py-1">
                {results.map(loc => (
                  <button
                    key={loc.id}
                    className="w-full text-left px-3 py-2 hover:bg-hover transition flex items-center gap-2 group"
                    onClick={() => {
                      onSelect(loc.id, loc.code);
                      setOpen(false);
                      setSearch('');
                    }}
                  >
                    <MapPin size={16} className={clsx("text-secondary group-hover:text-blue")} />
                    <div>
                      <p className="text-secondary text-[11px] leading-none uppercase">{loc.name}</p>
                      <p className="text-primary font-data text-sm tracking-widest">{loc.code}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
