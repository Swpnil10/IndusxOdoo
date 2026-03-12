import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Faders, CheckCircle, ClockCounterClockwise, Info } from '@phosphor-icons/react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useInventoryStore } from '../../store/inventoryStore';
import { useNotificationStore } from '../../store/notificationStore';

export default function AdjustmentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { operations, validateOperation } = useInventoryStore();
  const addNotification = useNotificationStore(state => state.addNotification);

  const data = useMemo(() => {
    return operations.find(o => o.id === id);
  }, [id, operations]);

  if (!data || data.type !== 'adjustment') {
    return (
      <div className="p-8 text-center text-secondary">
        Adjustment not found.
        <Button onClick={() => navigate('/operations/adjustments')} className="mt-4 mx-auto">Back to List</Button>
      </div>
    );
  }

  const handleValidate = () => {
    validateOperation(data.id);
    addNotification({ 
      type: 'success', 
      title: 'Adjustment Applied', 
      message: `${data.reference} stock levels have been reconciled.` 
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto h-full pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/operations/adjustments')}
            className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover border border-transparent hover:border-border transition"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-display font-bold text-primary tracking-tight">
                {data.reference}
              </h1>
              <Badge status={data.status} />
            </div>
            <p className="text-sm text-secondary mt-1">Manual stock adjustment</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm">Print Label</Button>
          {data.status !== 'done' && (
            <Button variant="primary" size="sm" onClick={handleValidate}>
              Validate
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-surface border border-border rounded-lg overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-border bg-elevated/30 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
              <Info size={16} className="text-blue" />
              Adjustment Lines
            </h3>
          </div>
          <table className="w-full text-left">
            <thead className="bg-elevated border-b border-border">
              <tr>
                <th className="px-6 py-3 text-[10px] font-bold text-secondary uppercase tracking-widest">Product</th>
                <th className="px-6 py-3 text-[10px] font-bold text-secondary uppercase tracking-widest text-right">Adjusted Qty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {data.lines.map((item, i) => (
                <tr key={i} className="hover:bg-hover transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-primary">{item.product.name}</span>
                      <span className="text-[10px] font-data text-secondary">{item.product.sku}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right font-data text-primary font-bold">{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-lg p-5 shadow-sm">
            <h3 className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Verification info</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Processed By</p>
                  <p className="text-sm font-medium text-primary">System Agent</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ClockCounterClockwise size={20} className="text-blue" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Processed At</p>
                  <p className="text-sm font-medium text-primary">{data.scheduledDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Faders size={20} className="text-purple-400" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Reason</p>
                  <p className="text-sm font-medium text-primary">{data.counterparty}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
