import { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ClockCounterClockwise, Info, MapPin } from '@phosphor-icons/react';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import { useInventoryStore } from '../../store/inventoryStore';
import { useNotificationStore } from '../../store/notificationStore';

export default function TransferDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { operations, validateOperation, updateOperationStatus } = useInventoryStore();
  const addNotification = useNotificationStore(state => state.addNotification);

  const data = useMemo(() => {
    return operations.find(o => o.id === id);
  }, [id, operations]);

  if (!data || data.type !== 'transfer') {
    return (
      <div className="p-8 text-center text-secondary">
        Transfer not found.
        <Button onClick={() => navigate('/operations/transfers')} className="mt-4 mx-auto">Back to List</Button>
      </div>
    );
  }

  const handleValidate = () => {
    validateOperation(data.id);
    addNotification({ 
      type: 'success', 
      title: 'Transfer Validated', 
      message: `${data.reference} has been completed.` 
    });
  };

  const handleStatusChange = (newStatus: 'draft' | 'waiting' | 'ready') => {
    updateOperationStatus(data.id, newStatus);
    addNotification({ 
      type: 'info', 
      title: 'Status Updated', 
      message: `Transfer is now ${newStatus}.` 
    });
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto h-full pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/operations/transfers')}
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
            <p className="text-sm text-secondary mt-1">Internal stock movement</p>
          </div>
        </div>
        <div className="flex gap-2">
          {data.status === 'draft' && (
            <Button variant="secondary" size="sm" onClick={() => handleStatusChange('waiting')}>
              Mark as Waiting
            </Button>
          )}
          {data.status === 'waiting' && (
            <Button variant="secondary" size="sm" onClick={() => handleStatusChange('ready')}>
              Mark as Ready
            </Button>
          )}
          {data.status === 'ready' && (
            <Button variant="primary" size="sm" onClick={handleValidate}>
              Validate Transfer
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-surface border border-border rounded-lg overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-border bg-elevated/30 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
              <Info size={16} className="text-purple" />
              Transfer Lines
            </h3>
          </div>
          <table className="w-full text-left">
            <thead className="bg-elevated border-b border-border">
              <tr>
                <th className="px-6 py-3 text-[10px] font-bold text-secondary uppercase tracking-widest">Product</th>
                <th className="px-6 py-3 text-[10px] font-bold text-secondary uppercase tracking-widest text-right">Quantity</th>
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
                  <td className="px-6 py-4 text-right font-data font-bold text-blue">{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="bg-surface border border-border rounded-lg p-5 shadow-sm">
            <h3 className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Logistics Details</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin size={20} className="text-red" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Source</p>
                  <p className="text-sm font-medium text-primary">Warehouse Zone A</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={20} className="text-green" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Destination</p>
                  <p className="text-sm font-medium text-primary">Warehouse Zone B</p>
                </div>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-blue" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Assigned To</p>
                  <p className="text-sm font-medium text-primary">Rahul M.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <ClockCounterClockwise size={20} className="text-secondary" />
                <div>
                  <p className="text-[11px] text-secondary uppercase font-semibold">Scheduled Date</p>
                  <p className="text-sm font-medium text-primary">{data.scheduledDate}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
