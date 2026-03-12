import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, MagnifyingGlassPlus } from '@phosphor-icons/react';
import clsx from 'clsx';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import StatusTimeline from '../../components/shared/StatusTimeline';
import { useInventoryStore } from '../../store/inventoryStore';
import { useNotificationStore } from '../../store/notificationStore';

const WORKFLOW = ['draft', 'waiting', 'ready', 'done'];

export default function ReceiptDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { operations, validateOperation, updateOperationStatus } = useInventoryStore();
  const addNotification = useNotificationStore(state => state.addNotification);
  
  const operation = useMemo(() => {
    return operations.find(o => o.id === id);
  }, [id, operations]);

  const [localData, setLocalData] = useState(operation);

  useEffect(() => {
    if (operation) {
      setLocalData(operation);
    }
  }, [operation]);

  if (!localData || localData.type !== 'receipt') {
    return (
      <div className="p-8 text-center text-secondary">
        Receipt not found.
        <Button onClick={() => navigate('/operations/receipts')} className="mt-4 mx-auto">Back to List</Button>
      </div>
    );
  }

  const handleValidate = () => {
    validateOperation(localData.id);
    addNotification({ 
      type: 'success', 
      title: 'Receipt Validated', 
      message: `Stock has been updated for ${localData.reference}.` 
    });
  };

  const handleStatusChange = (newStatus: 'draft' | 'waiting' | 'ready') => {
    updateOperationStatus(localData.id, newStatus);
    addNotification({ 
      type: 'info', 
      title: 'Status Updated', 
      message: `Receipt is now ${newStatus}.` 
    });
  };

  const updateDoneQty = (lineId: string, val: number) => {
    setLocalData(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        lines: prev.lines.map(l => l.id === lineId ? { ...l, doneQty: val } : l)
      } as any;
    });
  };

  const audit = [
    { label: 'Created', user: 'System', timestamp: localData.created_at, isPast: true },
    { label: 'Marked as Ready', user: 'System', timestamp: localData.created_at, active: localData.status === 'ready' || localData.status === 'done', isPast: localData.status === 'done' },
    { label: 'Validated', user: 'Floor Agent', timestamp: new Date().toISOString(), active: localData.status === 'done' },
  ];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl mx-auto h-full pb-10">
      
      {/* 1. TOP HEADER */}
      <div className="bg-surface border border-border rounded-lg shadow-sm p-4 sticky top-0 md:top-6 z-30 isolate">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/operations/receipts')}
              className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover border border-transparent hover:border-border transition"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-xl font-display font-bold text-primary tracking-tight">
              {localData.reference}
            </h1>
            <Badge status={localData.status} size="md" />
          </div>
          <div className="flex gap-2">
            <Button variant="danger" size="sm" onClick={() => {}} disabled={localData.status === 'done'}>
              Cancel
            </Button>
            {localData.status === 'draft' && (
              <Button variant="secondary" size="sm" onClick={() => handleStatusChange('waiting')}>
                Mark as Waiting
              </Button>
            )}
            {localData.status === 'waiting' && (
              <Button variant="secondary" size="sm" onClick={() => handleStatusChange('ready')}>
                Mark as Ready
              </Button>
            )}
            {localData.status === 'ready' && (
              <Button variant="primary" size="sm" onClick={handleValidate}>
                Validate
              </Button>
            )}
            {localData.status === 'done' && (
              <Button variant="primary" size="sm" disabled>
                Validated
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 2. MAIN CONTENT (Left side) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Workflow Progress */}
          <div className="bg-surface border border-border rounded-lg p-5 flex items-center justify-between shadow-sm">
            {WORKFLOW.map((state, i) => {
              const currentIndex = WORKFLOW.indexOf(localData.status);
              const isActive = currentIndex === i;
              const isPast = currentIndex > i;
              
              return (
                <div key={state} className="flex-1 flex items-center relative">
                  <div className="flex flex-col items-start gap-1 z-10 bg-surface pr-4">
                    <span className={clsx(
                      "text-xs font-semibold uppercase tracking-wider",
                      isActive ? "text-blue" : isPast ? "text-green" : "text-secondary"
                    )}>
                      {state}
                    </span>
                    <div className={clsx(
                      "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                      isActive ? "border-blue bg-blue-muted text-blue" :
                      isPast ? "border-green bg-green-bg text-green" :
                      "border-border bg-base"
                    )}>
                      {isPast && <Check size={10} weight="bold" />}
                      {isActive && <span className="w-1.5 h-1.5 rounded-full bg-blue" />}
                    </div>
                  </div>
                  {/* Flow line */}
                  {i < WORKFLOW.length - 1 && (
                    <div className={clsx(
                      "h-0.5 absolute top-6 left-4 right-2 -z-10",
                      isPast ? "bg-green" : "bg-border"
                    )} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Details Card */}
          <div className="bg-surface border border-border rounded-lg p-6 shadow-sm font-body text-sm grid grid-cols-2 gap-y-6 gap-x-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">Supplier</p>
              <p className="font-medium text-primary">{localData.counterparty}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">Warehouse</p>
              <p className="font-medium text-primary">{localData.warehouse}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">Scheduled</p>
              <p className="font-data text-primary">{localData.scheduledDate}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-1">Created By</p>
              <p className="font-medium text-primary">System Agent</p>
            </div>
          </div>

          {/* Product Lines */}
          <div className="bg-surface border border-border rounded-lg shadow-sm font-body">
            <div className="p-4 border-b border-border flex justify-between items-center">
              <h2 className="text-base font-display font-semibold text-primary">Operations / Stock Moves</h2>
              <Button size="sm" variant="secondary" leftIcon={<MagnifyingGlassPlus size={16} />} onClick={() => addNotification({ type: 'info', title: 'Barcoding Active', message: 'Ready to scan items into internal locations.' })}>Scan Item</Button>
            </div>
            <div className="overflow-x-auto scrollbar-none">
              <table className="w-full text-left whitespace-nowrap min-w-[600px]">
                <thead className="bg-elevated border-b border-border">
                  <tr>
                    <th className="px-4 py-3 text-[11px] font-semibold text-secondary uppercase tracking-wider border-b border-border">Product</th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-secondary uppercase tracking-wider border-b border-border text-right">Demand</th>
                    <th className="px-4 py-3 text-[11px] font-semibold text-blue uppercase tracking-wider border-b border-border w-32 border-l border-blue/20 bg-blue-muted/10">Done Qty ✏️</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {localData.lines.map((line: any) => (
                    <tr key={line.id} className="hover:bg-hover transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex flex-col">
                          <span className="font-medium text-primary text-[13px]">{line.product.name}</span>
                          <span className="font-data text-xs text-secondary mt-0.5">{line.product.sku}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-data font-semibold text-primary">
                        {line.quantity}
                      </td>
                      <td className="px-0 py-0 border-l border-border h-full relative group">
                        <input
                          type="number"
                          className={clsx(
                            "table-input outline-none bg-transparent w-full px-4 py-3 text-right font-data",
                            (line.doneQty || line.quantity) === line.quantity ? "text-green" :
                            (line.doneQty || 0) > 0 ? "text-amber" : "text-secondary"
                          )}
                          defaultValue={line.doneQty || line.quantity}
                          onChange={(e) => updateDoneQty(line.id, Number(e.target.value))}
                          disabled={localData.status === 'done'}
                          min={0}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 3. SIDEBAR (Right side) */}
        <div className="lg:col-span-1 h-full flex flex-col">
          <StatusTimeline events={audit} />
        </div>
      </div>
    </div>
  );
}
