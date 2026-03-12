import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Faders } from '@phosphor-icons/react';
import OperationForm from '../../components/forms/OperationForm';

import { useInventoryStore } from '../../store/inventoryStore';
import { useNotificationStore } from '../../store/notificationStore';

export default function NewAdjustmentPage() {
  const navigate = useNavigate();
  const addOperation = useInventoryStore(state => state.addOperation);
  const addNotification = useNotificationStore(state => state.addNotification);

  const handleSubmit = (formData: any) => {
    addOperation({
      type: 'adjustment',
      counterparty: formData.reason || 'Manual Adjustment',
      warehouse: formData.warehouseId === '1' ? 'Main Warehouse' : 'Secondary Hub',
      scheduledDate: formData.scheduledDate,
      lines: formData.lines,
      reason: formData.reason,
      fromLocation: formData.fromLocation,
    });
    addNotification({ type: 'success', title: 'Adjustment Created', message: 'The stock adjustment has been recorded.' });
    navigate('/operations/adjustments');
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto h-full pb-10">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/operations/adjustments')}
          className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover border border-transparent hover:border-border transition"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <Faders size={28} className="text-blue" />
            New Adjustment
          </h1>
          <p className="text-sm text-secondary mt-1">Manually adjust stock levels for reconciliation or damage.</p>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-6 shadow-sm">
        <OperationForm 
          type="adjustment" 
          onSubmit={handleSubmit} 
          onCancel={() => navigate('/operations/adjustments')} 
        />
      </div>
    </div>
  );
}
