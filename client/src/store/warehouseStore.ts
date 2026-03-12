import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Location {
  id: string;
  name: string;
  code: string;
  type: 'input' | 'output' | 'internal';
  children?: Location[];
}

export interface Warehouse {
  id: string;
  name: string;
  code: string;
  address?: string;
  locations?: Location[];
}

interface WarehouseState {
  selectedWarehouse: Warehouse;
  availableWarehouses: Warehouse[];
  setWarehouse: (warehouse: Warehouse) => void;
  addWarehouse: (warehouse: Omit<Warehouse, 'id'>) => void;
  updateWarehouse: (id: string, updates: Partial<Warehouse>) => void;
  deleteWarehouse: (id: string) => void;
  addLocation: (warehouseId: string, location: Omit<Location, 'id'>, parentId?: string) => void;
  updateLocation: (warehouseId: string, locationId: string, updates: Partial<Location>) => void;
  deleteLocation: (warehouseId: string, locationId: string) => void;
}

const DEFAULT_LOCATIONS: Location[] = [
  { id: 'L1', name: 'Inbound Dock', code: 'WH/IN', type: 'input' },
  { id: 'L2', name: 'Outbound Dock', code: 'WH/OUT', type: 'output' },
  { id: 'L3', name: 'Zone A', code: 'WH/ZA', type: 'internal', children: [
    { id: 'L3-1', name: 'Rack 1', code: 'WH/ZA/R1', type: 'internal' },
    { id: 'L3-2', name: 'Rack 2', code: 'WH/ZA/R2', type: 'internal' },
  ]},
];

export const useWarehouseStore = create<WarehouseState>()(
  persist(
    (set) => ({
      selectedWarehouse: { id: '1', name: 'Main Warehouse', code: 'MAIN', locations: DEFAULT_LOCATIONS },
      availableWarehouses: [
        { id: '1', name: 'Main Warehouse', code: 'MAIN', locations: DEFAULT_LOCATIONS },
        { id: '2', name: 'Secondary Hub', code: 'SEC', locations: DEFAULT_LOCATIONS },
        { id: '3', name: 'Factory Floor', code: 'FACT', locations: DEFAULT_LOCATIONS }
      ],
      setWarehouse: (warehouse) => set({ selectedWarehouse: warehouse }),
      addWarehouse: (warehouse) => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({ 
          availableWarehouses: [...state.availableWarehouses, { ...warehouse, id, locations: DEFAULT_LOCATIONS }] 
        }));
      },
      updateWarehouse: (id, updates) => {
        set((state) => ({
          availableWarehouses: state.availableWarehouses.map(w => w.id === id ? { ...w, ...updates } : w)
        }));
      },
      deleteWarehouse: (id) => {
        set((state) => {
          const updatedWarehouses = state.availableWarehouses.filter(w => w.id !== id);
          return {
            availableWarehouses: updatedWarehouses,
            selectedWarehouse: state.selectedWarehouse.id === id ? (updatedWarehouses[0] || {} as Warehouse) : state.selectedWarehouse
          };
        });
      },
      addLocation: (warehouseId, location, parentId) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newLoc = { ...location, id };

        set((state) => ({
          availableWarehouses: state.availableWarehouses.map(w => {
            if (w.id === warehouseId) {
              const locs = w.locations || [];
              if (!parentId) {
                return { ...w, locations: [...locs, newLoc] };
              }
              const addRecursive = (locations: Location[]): Location[] => {
                return locations.map(l => {
                  if (l.id === parentId) {
                    return { ...l, children: [...(l.children || []), newLoc] };
                  }
                  if (l.children) {
                    return { ...l, children: addRecursive(l.children) };
                  }
                  return l;
                });
              };
              return { ...w, locations: addRecursive(locs) };
            }
            return w;
          })
        }));
      },
      updateLocation: (warehouseId, locationId, updates) => {
        const updateRecursive = (locs: Location[]): Location[] => {
          return locs.map(l => {
            if (l.id === locationId) return { ...l, ...updates };
            if (l.children) return { ...l, children: updateRecursive(l.children) };
            return l;
          });
        };

        set((state) => ({
          availableWarehouses: state.availableWarehouses.map(w => {
            if (w.id === warehouseId && w.locations) {
              return { ...w, locations: updateRecursive(w.locations) };
            }
            return w;
          })
        }));
      },
      deleteLocation: (warehouseId, locationId) => {
        const deleteRecursive = (locs: Location[]): Location[] => {
          return locs.filter(l => l.id !== locationId).map(l => {
            if (l.children) return { ...l, children: deleteRecursive(l.children) };
            return l;
          });
        };

        set((state) => ({
          availableWarehouses: state.availableWarehouses.map(w => {
            if (w.id === warehouseId && w.locations) {
              return { ...w, locations: deleteRecursive(w.locations) };
            }
            return w;
          })
        }));
      }
    }),
    {
      name: 'warehouse-storage',
    }
  )
);
