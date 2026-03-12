import { useState, useEffect } from 'react';
import { Buildings, MapPin, CaretRight, CaretDown, Plus, PencilSimple, Trash } from '@phosphor-icons/react';
import clsx from 'clsx';
import Button from '../../components/ui/Button';
import { useNotificationStore } from '../../store/notificationStore';
import { useWarehouseStore, Warehouse, Location } from '../../store/warehouseStore';

interface LocationNodeProps {
  location: Location;
  level: number;
  onManage: (loc: Location) => void;
}

function LocationNode({ location, level, onManage }: LocationNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = location.children && location.children.length > 0;

  return (
    <div className="flex flex-col">
      <div 
        className={clsx(
          "flex items-center gap-2 py-2 px-3 hover:bg-hover transition-colors rounded-md cursor-pointer group",
          level > 0 && "ml-6 border-l border-border"
        )}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2 flex-1">
          {hasChildren ? (
            expanded ? <CaretDown size={14} className="text-secondary" /> : <CaretRight size={14} className="text-secondary" />
          ) : (
            <div className="w-[14px]" />
          )}
          <MapPin size={16} className={clsx(
            location.type === 'input' ? "text-blue" :
            location.type === 'output' ? "text-amber" : "text-secondary"
          )} />
          <span className="text-sm font-medium text-primary">{location.name}</span>
          <span className="text-[10px] font-data text-muted uppercase tracking-wider bg-base px-1 rounded">{location.code}</span>
        </div>
        <button 
          onClick={(e) => { 
            e.stopPropagation(); 
            onManage(location);
          }}
          className="text-[10px] text-blue font-semibold uppercase tracking-wider hover:opacity-100 opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
        >
          Manage
        </button>
      </div>
      {expanded && hasChildren && (
        <div className="flex flex-col">
          {location.children?.map((child: Location) => (
            <LocationNode key={child.id} location={child} level={level + 1} onManage={onManage} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function WarehousesPage() {
  const { availableWarehouses, addWarehouse, updateWarehouse, updateLocation, addLocation, deleteWarehouse, deleteLocation } = useWarehouseStore();
  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse>(availableWarehouses[0]);
  const [modalType, setModalType] = useState<'create' | 'edit' | 'location-edit' | 'location-create' | null>(null);
  
  // For Warehouse/Location editing
  const [editItem, setEditItem] = useState<any>(null);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState<'input' | 'output' | 'internal'>('internal');

  const addNotification = useNotificationStore(state => state.addNotification);

  // Sync selected warehouse if availableWarehouses changes
  useEffect(() => {
    const current = availableWarehouses.find(w => w.id === selectedWarehouse.id);
    if (current) setSelectedWarehouse(current);
  }, [availableWarehouses]);

  const closeModal = () => {
    setModalType(null);
    setEditItem(null);
    setNewName('');
    setNewCode('');
  };

  const handleOpenEdit = () => {
    setNewName(selectedWarehouse.name);
    setNewCode(selectedWarehouse.code);
    setModalType('edit');
  };

  const handleManageLocation = (loc: Location) => {
    setEditItem(loc);
    setNewName(loc.name);
    setNewCode(loc.code);
    setNewType(loc.type);
    setModalType('location-edit');
  };

  const handleSave = () => {
    if (!newName || !newCode) {
      addNotification({ type: 'error', title: 'Missing Info', message: 'Please fill in all fields.' });
      return;
    }

    if (modalType === 'create') {
      addWarehouse({ name: newName, code: newCode });
      addNotification({ type: 'success', title: 'Warehouse Created', message: `${newName} has been added.` });
    } else if (modalType === 'edit') {
      updateWarehouse(selectedWarehouse.id, { name: newName, code: newCode });
      addNotification({ type: 'success', title: 'Warehouse Updated', message: `Changes to ${newName} saved.` });
    } else if (modalType === 'location-edit') {
      updateLocation(selectedWarehouse.id, editItem.id, { name: newName, code: newCode, type: newType });
      addNotification({ type: 'success', title: 'Location Updated', message: `Location ${newName} has been configured.` });
    } else if (modalType === 'location-create') {
      addLocation(selectedWarehouse.id, { name: newName, code: newCode, type: newType }, editItem?.id);
      addNotification({ type: 'success', title: 'Location Created', message: `New location ${newName} has been added.` });
    }

    closeModal();
  };

  const handleDeleteWarehouse = () => {
    if (availableWarehouses.length <= 1) {
      addNotification({ type: 'error', title: 'Cannot Delete', message: 'You must have at least one warehouse.' });
      return;
    }
    deleteWarehouse(selectedWarehouse.id);
    addNotification({ type: 'info', title: 'Warehouse Deleted', message: `Warehouse has been removed.` });
    closeModal();
  };
  const handleDeleteLocation = () => {
    deleteLocation(selectedWarehouse.id, editItem.id);
    addNotification({ type: 'info', title: 'Location Deleted', message: `Location has been removed.` });
    closeModal();
  };

  return (
    <div className="flex flex-col gap-6 h-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out fill-mode-both relative">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <Buildings size={28} className="text-blue" />
            Warehouses
          </h1>
          <p className="text-sm text-secondary mt-1">Configure storage zones, racks, and stock locations.</p>
        </div>
        <Button 
          leftIcon={<Plus size={18} weight="bold" />}
          onClick={() => setModalType('create')}
        >
          Add Warehouse
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        
        {/* Warehouse List */}
        <div className="lg:col-span-1 flex flex-col gap-2 overflow-auto scrollbar-none">
          {availableWarehouses.map(w => (
            <div
              key={w.id}
              onClick={() => setSelectedWarehouse(w)}
              className={clsx(
                "p-4 rounded-lg border transition-all cursor-pointer",
                selectedWarehouse.id === w.id 
                  ? "bg-blue-muted border-blue shadow-[0_4px_12px_rgba(78,168,222,0.1)]" 
                  : "bg-surface border-border hover:border-border-active"
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    selectedWarehouse.id === w.id ? "bg-blue text-white" : "bg-elevated text-secondary"
                  )}>
                    <Buildings size={20} weight="duotone" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-primary">{w.name}</h3>
                    <span className="text-[10px] font-data text-secondary uppercase tracking-widest">{w.code}</span>
                  </div>
                </div>
                {selectedWarehouse.id === w.id && (
                  <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(); }} className="p-1 hover:bg-blue/10 rounded text-blue">
                    <PencilSimple size={14} />
                  </button>
                )}
              </div>
              <p className="text-xs text-secondary leading-normal">{w.address || 'Standard Warehouse Configuration'}</p>
            </div>
          ))}
        </div>

        {/* Location Tree */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-lg shadow-sm flex flex-col min-h-0">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <h2 className="font-display font-semibold text-primary">Location Hierarchy: <span className="text-blue">{selectedWarehouse.name}</span></h2>
            <div className="flex gap-2">
              <Button 
                size="sm" 
                variant="secondary" 
                leftIcon={<PencilSimple size={14} />}
                onClick={handleOpenEdit}
              >
                Manage Warehouse
              </Button>
              <Button 
                size="sm" 
                variant="danger" 
                leftIcon={<Trash size={14} />}
                onClick={handleDeleteWarehouse}
              >
                Delete
              </Button>
              <Button 
                size="sm" 
                variant="primary" 
                leftIcon={<Plus size={14} />}
                onClick={() => setModalType('location-create')}
              >
                New Location
              </Button>
            </div>
          </div>
          <div className="p-4 overflow-auto flex-1 scrollbar-none">
            <div className="flex flex-col gap-1">
              {selectedWarehouse.locations?.map(loc => (
                <LocationNode key={loc.id} location={loc} level={0} onManage={handleManageLocation} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modal */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-surface border border-border rounded-xl shadow-2xl max-w-md w-full p-6 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-display font-bold text-primary mb-2 capitalize">
              {modalType.replace('-', ' ')}
            </h3>
            <p className="text-sm text-secondary mb-6">
              Configure the details for this {modalType.includes('location') ? 'storage location' : 'warehouse'}.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-1.5">Name</label>
                <input 
                  autoFocus 
                  className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm text-primary focus:border-blue outline-none shadow-inner" 
                  placeholder="e.g. Rack A-12"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-1.5">Code</label>
                <input 
                  className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm font-data text-primary focus:border-blue outline-none shadow-inner" 
                  placeholder="e.g. WH/RA12" 
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                />
              </div>
              {modalType.includes('location') && (
                <div>
                  <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-1.5">Type</label>
                  <select 
                    className="w-full bg-base border border-border rounded-md px-3 py-2 text-sm text-primary focus:border-blue outline-none shadow-inner"
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                  >
                    <option value="internal">Internal (Storage)</option>
                    <option value="input">Input (Receiving)</option>
                    <option value="output">Output (Shipping)</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-between items-center mt-8">
              {modalType === 'location-edit' ? (
                <Button variant="danger" onClick={handleDeleteLocation}>Delete Location</Button>
              ) : <div />}
              <div className="flex gap-3">
                <Button variant="ghost" onClick={closeModal}>Cancel</Button>
                <Button variant="primary" onClick={handleSave}>
                  {modalType.includes('edit') ? 'Save Changes' : 'Confirm'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
