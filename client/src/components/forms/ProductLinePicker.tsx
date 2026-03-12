import { useState } from 'react';
import { MagnifyingGlass, Package } from '@phosphor-icons/react';
import Input from '../ui/Input';
import Button from '../ui/Button';


import { useInventoryStore } from '../../store/inventoryStore';

export interface ProductLinePickerProps {
  onAddLine: (product: any, quantity: number) => void;
  onCancel: () => void;
}

export default function ProductLinePicker({ onAddLine, onCancel }: ProductLinePickerProps) {
  const { products } = useInventoryStore();
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [focused, setFocused] = useState(false);

  const results = search
    ? products.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) || 
        p.sku.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  const handleAdd = () => {
    if (selectedProduct && quantity > 0) {
      onAddLine(selectedProduct, quantity);
      setSearch('');
      setSelectedProduct(null);
      setQuantity(1);
    }
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-surface rounded-md border border-blue/30 shadow-lg relative">
      <div className="flex gap-4 items-start">
        <div className="flex-1 relative">
          <Input
            autoFocus
            leftIcon={<MagnifyingGlass size={16} />}
            placeholder="Search SKU or Product Name (e.g., STL-R-10MM)..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedProduct(null);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)} // Allow click to fire
          />
          
          {/* Autocomplete Dropdown */}
          {focused && search && !selectedProduct && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-elevated border border-border shadow-2xl rounded-md z-[100] max-h-48 overflow-auto py-1">
              {results.length > 0 ? (
                results.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    className="w-full text-left px-3 py-2 flex items-center justify-between hover:bg-hover transition-colors group cursor-pointer"
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevent blur before click
                      setSelectedProduct(p);
                      setSearch(p.sku + ' - ' + p.name);
                      setFocused(false);
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Package size={16} className="text-secondary group-hover:text-blue" />
                      <div>
                        <p className="text-sm font-medium text-primary leading-tight">{p.name}</p>
                        <p className="text-xs font-data text-secondary mt-0.5">{p.sku}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-data text-primary font-bold">{p.onHand}</p>
                      <p className="text-[10px] uppercase text-secondary">On Hand</p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-center text-xs text-secondary italic">
                  No matches for "{search}"
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="w-24 shrink-0">
          <Input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            placeholder="Qty"
            className="text-right font-data focus:ring-blue focus:border-blue"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 h-[38px]">
          <Button variant="ghost" size="sm" onClick={onCancel} className="h-full">
            Cancel
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={handleAdd}
            disabled={!selectedProduct || quantity <= 0}
            className="h-full"
          >
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
