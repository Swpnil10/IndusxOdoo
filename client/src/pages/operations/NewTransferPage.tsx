import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowsLeftRight } from '@phosphor-icons/react';
import OperationForm from '../../components/forms/OperationForm';

import { useInventoryStore } from '../../store/inventoryStore';
import { useNotificationStore } from '../../store/notificationStore';

export default function NewTransferPage() {
  const navigate = useNavigate();
  const addOperation = useInventoryStore(state => state.addOperation);
  const addNotification = useNotificationStore(state => state.addNotification);

  const handleSubmit = (formData: any) => {
    addOperation({
      type: 'transfer',
      counterparty: 'Internal',
      warehouse: formData.warehouseId === '1' ? 'Main Warehouse' : 'Secondary Hub',
      scheduledDate: formData.scheduledDate,
      lines: formData.lines,
      fromLocation: formData.fromLocation,
      toLocation: formData.toLocation,
    });
    addNotification({ type: 'success', title: 'Transfer Created', message: 'The internal transfer has been registered.' });
    navigate('/operations/transfers');
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto h-full pb-10">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/operations/transfers')}
          className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover border border-transparent hover:border-border transition"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-display font-bold text-primary tracking-tight flex items-center gap-3">
            <ArrowsLeftRight size={28} className="text-purple" />
            New Internal Transfer
          </h1>
          <p className="text-sm text-secondary mt-1">Move products between internal locations or warehouses.</p>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-lg p-6 shadow-sm">
        <OperationForm 
          type="transfer" 
          onSubmit={handleSubmit} 
          onCancel={() => navigate('/operations/transfers')} 
        />
      </div>
    </div>
  );
}
