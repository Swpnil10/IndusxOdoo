import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FloppyDisk, Package, Tag, Barbell, ArrowsOut } from '@phosphor-icons/react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useNotificationStore } from '../../store/notificationStore';
import { useInventoryStore } from '../../store/inventoryStore';

export default function EditProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addNotification = useNotificationStore(state => state.addNotification);
  const { products, updateProduct } = useInventoryStore();
  
  const product = useMemo(() => {
    return products.find(p => p.id === id);
  }, [id, products]);

  const [formData, setFormData] = useState(product || {
    name: '',
    sku: '',
    category: '',
    uom: 'pcs',
    onHand: 0,
    description: '',
    weight: '',
    dimensions: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    
    updateProduct(product.id, formData);
    
    addNotification({ 
      type: 'success', 
      title: 'Product Updated', 
      message: `${formData.name} has been updated successfully.` 
    });
    navigate(`/products/${id}`);
  };

  if (!product) return null;

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto h-full pb-10">
      
      {/* Header */}
      <div className="bg-surface border border-border rounded-lg shadow-sm p-4 sticky top-0 md:top-6 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              type="button"
              onClick={() => navigate(`/products/${id}`)}
              className="p-1.5 rounded-md text-secondary hover:text-primary hover:bg-hover border border-transparent hover:border-border transition"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-display font-bold text-primary tracking-tight">
                Edit Product
              </h1>
              <span className="text-xs font-data text-secondary">{formData.sku}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigate(`/products/${id}`)}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit} leftIcon={<FloppyDisk size={18} />}>
              Save Changes
            </Button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="bg-surface border border-border rounded-lg p-8 shadow-sm space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <Input 
                label="Product Name" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                required
                leftIcon={<Package size={18} />}
              />
              <Input 
                label="SKU / Reference" 
                value={formData.sku}
                onChange={e => setFormData({...formData, sku: e.target.value})}
                required
                leftIcon={<Tag size={18} />}
              />
            </div>
            <div className="space-y-4">
              <Input 
                label="Category" 
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value})}
              />
              <div className="pt-2">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">On-Hand Stock</label>
                <div className="bg-base border border-dashed border-border rounded-md px-4 py-3 flex items-center justify-between">
                  <span className="font-data font-bold text-primary">{formData.onHand} {formData.uom}</span>
                  <p className="text-[10px] text-secondary italic">Stock levels are adjusted via Operations (Receipts, Adjustments, etc.)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-border">
            <label className="block text-xs font-bold text-secondary uppercase tracking-wider mb-2">Description</label>
            <textarea 
              className="w-full bg-base border border-border rounded-md p-4 text-sm text-primary focus:border-blue outline-none min-h-[120px]"
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-border">
            <Input 
              label="Weight" 
              value={formData.weight}
              onChange={e => setFormData({...formData, weight: e.target.value})}
              leftIcon={<Barbell size={18} />}
            />
            <Input 
              label="Dimensions" 
              value={formData.dimensions}
              onChange={e => setFormData({...formData, dimensions: e.target.value})}
              leftIcon={<ArrowsOut size={18} />}
            />
          </div>

        </div>
      </form>

    </div>
  );
}
