import { useState } from 'react';

import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import LocationPicker from './LocationPicker';
import ProductLinePicker from './ProductLinePicker';

export interface OperationFormProps {
  type: 'receipt' | 'delivery' | 'transfer' | 'adjustment';
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function OperationForm({ type, onSubmit, onCancel }: OperationFormProps) {
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0]);
  const [counterparty, setCounterparty] = useState('');
  const [reason, setReason] = useState('');
  const [lines, setLines] = useState<any[]>([]);
  const [addingLine, setAddingLine] = useState(false);
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [warehouseId, setWarehouseId] = useState('1'); // Default to Main Warehouse

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ 
      scheduledDate, 
      counterparty, 
      reason, 
      lines,
      fromLocation,
      toLocation,
      warehouseId
    });
  };

  const addLine = (product: any, qty: number) => {
    setLines([...lines, { id: Date.now().toString(), product, quantity: qty }]);
    setAddingLine(false);
  };

  const updateLineQuantity = (id: string, qty: number) => {
    setLines(lines.map(l => l.id === id ? { ...l, quantity: qty } : l));
  };

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
      <div className="bg-surface border border-border rounded-lg p-6 shadow-sm font-body text-sm grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-8">
        
        {type !== 'transfer' && type !== 'adjustment' && (
          <Input 
            label={type === 'receipt' ? 'Supplier Name' : 'Customer Name'}
            value={counterparty}
            onChange={e => setCounterparty(e.target.value)}
            required
            placeholder={`Enter ${type === 'receipt' ? 'supplier' : 'customer'}...`}
          />
        )}

        {type === 'adjustment' && (
          <Input 
            label="Adjustment Reason"
            value={reason}
            onChange={e => setReason(e.target.value)}
            required
            placeholder="e.g. Cycle Count, Damages..."
          />
        )}

        <Input 
          label="Scheduled Date"
          type="date"
          value={scheduledDate}
          onChange={e => setScheduledDate(e.target.value)}
          required
        />

        {type === 'transfer' ? (
          <>
            <div>
              <label className="block text-sm font-medium text-secondary mb-1">From Location</label>
              <LocationPicker 
                selectedCode={fromLocation}
                onSelect={(_, code) => setFromLocation(code)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-1">To Location</label>
              <LocationPicker 
                selectedCode={toLocation}
                onSelect={(_, code) => setToLocation(code)} 
              />
            </div>
          </>
        ) : (
          <div>
            <label className="block text-sm font-medium text-secondary mb-1">
              {type === 'adjustment' ? 'Adjusting Location' : 'Target Warehouse'}
            </label>
            {type === 'adjustment' ? (
              <LocationPicker 
                selectedCode={fromLocation}
                onSelect={(_, code) => setFromLocation(code)} 
              />
            ) : (
              <Select 
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                options={[
                  { value: '1', label: 'Main Warehouse' }, 
                  { value: '2', label: 'Secondary Hub' },
                  { value: '3', label: 'Factory Floor' }
                ]}
              />
            )}
          </div>
        )}
      </div>

      <div className="bg-surface border border-border rounded-lg shadow-sm font-body">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <h2 className="text-base font-display font-semibold text-primary">Products</h2>
        </div>
        
        <table className="w-full text-left whitespace-nowrap min-w-[600px]">
          <thead className="bg-elevated border-b border-border">
            <tr>
              <th className="px-4 py-3 text-[11px] font-semibold text-secondary uppercase tracking-wider border-b border-border">Product</th>
              <th className="px-4 py-3 text-[11px] font-semibold text-secondary uppercase tracking-wider border-b border-border text-right w-32">Qty</th>
              <th className="px-4 py-3 text-[11px] border-b border-border w-16"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {lines.map((line, i) => (
              <tr key={line.id} className="hover:bg-hover">
                <td className="px-4 py-3 text-[13px] text-primary">
                  {line.product.name} <span className="text-secondary ml-2 font-data text-xs">{line.product.sku}</span>
                </td>
                <td className="px-4 py-3 text-right font-data font-semibold text-primary">
                  <input 
                    type="number"
                    className="w-20 bg-base border border-border rounded px-2 py-1 text-sm text-right focus:border-blue outline-none"
                    value={line.quantity}
                    onChange={(e) => updateLineQuantity(line.id, Number(e.target.value))}
                    min={1}
                  />
                </td>
                <td className="px-4 py-3 text-center">
                  <button 
                    type="button" 
                    className="text-red hover:text-red-bg transition"
                    onClick={() => setLines(lines.filter((_, idx) => idx !== i))}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {lines.length === 0 && !addingLine && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-sm text-secondary">
                  No products added yet.
                </td>
              </tr>
            )}
            {addingLine && (
              <tr>
                <td colSpan={3} className="p-0 border-t border-border">
                  <ProductLinePicker onAddLine={addLine} onCancel={() => setAddingLine(false)} />
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {!addingLine && (
          <div className="p-4 border-t border-border border-dashed">
            <button
              type="button"
              className="text-sm font-medium text-blue hover:text-blue-muted transition"
              onClick={() => setAddingLine(true)}
            >
              + Add Product Line
            </button>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">Create {type}</Button>
      </div>

    </form>
  );
}
