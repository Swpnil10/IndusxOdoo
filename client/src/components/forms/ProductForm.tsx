import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';

interface ProductFormProps {
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export default function ProductForm({ onSubmit, onCancel }: ProductFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'raw',
    uom: 'pcs',
    onHand: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 p-1">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input 
          label="Product Name" 
          placeholder="e.g. Copper Plate" 
          required 
          value={formData.name}
          onChange={e => setFormData({...formData, name: e.target.value})}
        />
        <Input 
          label="SKU / Internal Ref" 
          placeholder="e.g. COP-PLT-001" 
          required 
          value={formData.sku}
          onChange={e => setFormData({...formData, sku: e.target.value})}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select 
          label="Category"
          options={[
            { value: 'raw', label: 'Raw Materials' },
            { value: 'finished', label: 'Finished Goods' },
            { value: 'packaging', label: 'Packaging' }
          ]}
          value={formData.category}
          onChange={e => setFormData({...formData, category: e.target.value})}
        />
        <Select 
          label="Unit of Measure"
          options={[
            { value: 'pcs', label: 'Pieces (pcs)' },
            { value: 'kg', label: 'Kilograms (kg)' },
            { value: 'm', label: 'Meters (m)' }
          ]}
          value={formData.uom}
          onChange={e => setFormData({...formData, uom: e.target.value})}
        />
        <Input 
          label="Initial On-Hand Stock" 
          type="number"
          placeholder="0" 
          value={formData.onHand}
          onChange={e => setFormData({...formData, onHand: Number(e.target.value)})}
        />
      </div>

      <div className="flex justify-end gap-3 mt-4 border-t border-border pt-5">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">Create Product</Button>
      </div>
    </form>
  );
}
