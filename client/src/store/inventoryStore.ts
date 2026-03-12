import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BadgeStatus } from '../components/ui/Badge';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  onHand: number;
  uom: string;
  description: string;
  weight?: string;
  dimensions?: string;
}

export interface OperationLine {
  id: string;
  product: Product;
  quantity: number;
  doneQty?: number;
}

export interface Operation {
  id: string;
  type: 'receipt' | 'delivery' | 'transfer' | 'adjustment';
  reference: string;
  counterparty: string;
  warehouse: string;
  scheduledDate: string;
  lines: OperationLine[];
  status: BadgeStatus;
  reason?: string;
  created_at: string;
  fromLocation?: string;
  toLocation?: string;
}

export interface StockMove {
  id: string;
  date: string;
  reference: string;
  product: string;
  sku: string;
  from: string;
  to: string;
  qty: number;
  user: string;
}

interface InventoryState {
  products: Product[];
  operations: Operation[];
  moves: StockMove[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addOperation: (op: Omit<Operation, 'id' | 'reference' | 'created_at' | 'status'>) => void;
  updateOperationStatus: (id: string, status: BadgeStatus) => void;
  validateOperation: (id: string) => void;
}

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Steel Rod 10mm', sku: 'STL-R-10MM', category: 'Raw Materials', onHand: 420, uom: 'pcs', description: 'High-tensile steel rod for construction.' },
  { id: '2', name: 'Copper Wire 2.5mm', sku: 'CUP-W-2.5', category: 'Electronics', onHand: 110, uom: 'kg', description: 'Standard industrial grade copper wire.' },
  { id: '3', name: 'Zinc Plates', sku: 'ZNC-PLT-01', category: 'Raw Materials', onHand: 85, uom: 'pcs', description: 'Galvanized zinc plates for roofing.' },
  { id: '4', name: 'Aluminum Beam', sku: 'ALU-B-04', category: 'Raw Materials', onHand: 240, uom: 'pcs', description: 'Lightweight aluminum beams for framing.' }
];

const INITIAL_OPERATIONS: Operation[] = [
  { 
    id: '1', 
    type: 'receipt',
    reference: 'REC/2025/2001', 
    counterparty: 'Global Steels', 
    warehouse: 'Main Warehouse', 
    scheduledDate: '2025-03-14', 
    lines: [
      { id: 'L1', product: INITIAL_PRODUCTS[0], quantity: 150 },
      { id: 'L2', product: INITIAL_PRODUCTS[1], quantity: 20 },
    ], 
    status: 'ready',
    created_at: new Date('2025-03-13').toISOString()
  },
  { 
    id: '2', 
    type: 'delivery',
    reference: 'DEL/2025/3001', 
    counterparty: 'Acme Construction', 
    warehouse: 'Main Warehouse', 
    scheduledDate: '2025-03-15', 
    lines: [
      { id: 'L3', product: INITIAL_PRODUCTS[0], quantity: 40 },
    ], 
    status: 'ready',
    created_at: new Date('2025-03-14').toISOString()
  },
  { 
    id: '3', 
    type: 'transfer',
    reference: 'TRN/2025/4001', 
    counterparty: 'Internal Logistics', 
    warehouse: 'Secondary Hub', 
    scheduledDate: '2025-03-16', 
    lines: [
      { id: 'L4', product: INITIAL_PRODUCTS[2], quantity: 15 },
    ], 
    status: 'ready',
    created_at: new Date('2025-03-14').toISOString()
  },
  { 
    id: '4', 
    type: 'adjustment',
    reference: 'ADJ/2025/5001', 
    counterparty: 'Inventory Count', 
    warehouse: 'Main Warehouse', 
    scheduledDate: '2025-03-14', 
    lines: [
      { id: 'L5', product: INITIAL_PRODUCTS[3], quantity: 5 },
    ], 
    status: 'done',
    created_at: new Date('2025-03-14').toISOString()
  },
  { 
    id: '5', 
    type: 'receipt',
    reference: 'REC/2025/2002', 
    counterparty: 'Tech Supplies Inc.', 
    warehouse: 'Secondary Hub', 
    scheduledDate: '2025-03-18', 
    lines: [
      { id: 'L6', product: INITIAL_PRODUCTS[1], quantity: 300 },
    ], 
    status: 'draft',
    created_at: new Date('2025-03-14').toISOString()
  },
  { 
    id: '6', 
    type: 'delivery',
    reference: 'DEL/2025/3002', 
    counterparty: 'BuildRight Group', 
    warehouse: 'Main Warehouse', 
    scheduledDate: '2025-03-19', 
    lines: [
      { id: 'L7', product: INITIAL_PRODUCTS[3], quantity: 100 },
    ], 
    status: 'waiting',
    created_at: new Date('2025-03-14').toISOString()
  },
  { 
    id: '7', 
    type: 'transfer',
    reference: 'TRN/2025/4002', 
    counterparty: 'Refill Operations', 
    warehouse: 'Secondary Hub', 
    scheduledDate: '2025-03-17', 
    lines: [
      { id: 'L8', product: INITIAL_PRODUCTS[0], quantity: 50 },
    ], 
    status: 'draft',
    created_at: new Date('2025-03-14').toISOString()
  }
];

const INITIAL_MOVES: StockMove[] = [
  { id: 'm1', date: '2025-03-14 10:00', reference: 'ADJ/2025/5001', product: 'Aluminum Beam', sku: 'ALU-B-04', from: 'Inventory Adjustment', to: 'Main Warehouse', qty: 5, user: 'Priya K.' }
];

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      products: INITIAL_PRODUCTS,
      operations: INITIAL_OPERATIONS,
      moves: INITIAL_MOVES,
      
      addProduct: (product) => {
        const id = Math.random().toString(36).substring(2, 9);
        set((state) => ({ products: [...state.products, { ...product, id, onHand: Number(product.onHand) || 0 }] }));
      },

      updateProduct: (id, updates) => {
        set((state) => ({
          products: state.products.map(p => p.id === id ? { ...p, ...updates } : p)
        }));
      },
      deleteProduct: (id) => {
        set((state) => ({
          products: state.products.filter(p => p.id !== id)
        }));
      },

      addOperation: (op) => {
        const id = Math.random().toString(36).substring(2, 9);
        const prefix = op.type === 'receipt' ? 'REC' : op.type === 'delivery' ? 'DEL' : op.type === 'transfer' ? 'TRN' : 'ADJ';
        const reference = `${prefix}/2025/${Math.floor(Math.random() * 9000) + 1000}`;
        const newOp: Operation = {
          ...op,
          id,
          reference,
          status: 'draft',
          created_at: new Date().toISOString()
        };
        set((state) => ({ operations: [newOp, ...state.operations] }));
      },

      updateOperationStatus: (id, status) => {
        set((state) => ({
          operations: state.operations.map(o => o.id === id ? { ...o, status } : o)
        }));
      },

      validateOperation: (id) => {
        const state = get();
        const operation = state.operations.find(o => o.id === id);
        if (!operation || operation.status === 'done') return;

        const now = new Date().toLocaleString();
        const newMoves: StockMove[] = [];

        // Perform stock updates with proper immutability
        const updatedProducts = state.products.map(p => {
          const line = operation.lines.find(l => l.product.id === p.id);
          if (line) {
            const qty = line.quantity;
            const isIncrease = operation.type === 'receipt' || (operation.type === 'adjustment' && qty > 0);
            const isDecrease = operation.type === 'delivery' || (operation.type === 'adjustment' && qty < 0);
            
            const newOnHand = isIncrease ? p.onHand + Math.abs(qty) : isDecrease ? p.onHand - Math.abs(qty) : p.onHand;
            
            let from = 'Internal';
            let to = 'Internal';

            if (operation.type === 'receipt') {
              from = operation.counterparty;
              to = operation.toLocation || 'Warehouse';
            } else if (operation.type === 'delivery') {
              from = operation.fromLocation || 'Warehouse';
              to = operation.counterparty;
            } else if (operation.type === 'transfer') {
              from = operation.fromLocation || 'Source';
              to = operation.toLocation || 'Destination';
            } else if (operation.type === 'adjustment') {
              from = qty > 0 ? 'Inventory Adjust' : (operation.fromLocation || 'Warehouse');
              to = qty > 0 ? (operation.fromLocation || 'Warehouse') : 'Inventory Adjust';
            }

            newMoves.push({
              id: Math.random().toString(36).substring(2, 9),
              date: now,
              reference: operation.reference,
              product: p.name,
              sku: p.sku,
              from,
              to,
              qty: operation.type === 'delivery' || (operation.type === 'adjustment' && qty < 0) ? -Math.abs(qty) : Math.abs(qty),
              user: 'Current User'
            });

            return { ...p, onHand: newOnHand };
          }
          return p;
        });

        set({
          products: updatedProducts,
          operations: state.operations.map(o => o.id === id ? { ...o, status: 'done' } : o),
          moves: [...newMoves, ...state.moves]
        });
      }
    }),
    {
      name: 'inventory-storage',
    }
  )
);
