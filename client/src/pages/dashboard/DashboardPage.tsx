import { useMemo } from 'react';
import KpiRow from '../../components/dashboard/KpiRow';
import KanbanCard from '../../components/dashboard/KanbanCard';
import WarehouseGrid from '../../components/dashboard/WarehouseGrid';
import RiskTable from '../../components/dashboard/RiskTable';
import { Download, Upload, ArrowsLeftRight } from '@phosphor-icons/react';
import { LocationWithStock } from '../../components/dashboard/RackCell';
import { useWarehouseStore } from '../../store/warehouseStore';
import { useInventoryStore } from '../../store/inventoryStore';

export default function DashboardPage() {
  const { selectedWarehouse } = useWarehouseStore();
  const { products, operations } = useInventoryStore();

  const warehouseLocations = useMemo(() => {
    const flatten = (locs: any[]): any[] => {
      return locs.reduce((acc, loc) => {
        acc.push(loc);
        if (loc.children) acc.push(...flatten(loc.children));
        return acc;
      }, [] as any[]);
    };

    const flat = flatten(selectedWarehouse.locations || []);
    
    return flat.map(loc => {
      // Mock some stock data for visualization based on the ID to keep it stable
      const seed = loc.id.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
      const mockStock = (seed % 90) + 5; // 5% to 95%
      
      return {
        id: loc.id,
        name: loc.name,
        shortCode: loc.code,
        type: loc.type,
        currentStock: Math.floor(mockStock * 5.5),
        maxCapacity: 1000,
        capacityPct: mockStock,
        productCount: Math.ceil(mockStock / 8)
      } as LocationWithStock;
    });
  }, [selectedWarehouse]);

  const kpis = useMemo(() => {
    const lowStockThreshold = 150;
    return {
      total_products: products.length,
      low_stock_count: products.filter(p => p.onHand < lowStockThreshold).length,
      pending_receipts: operations.filter(o => o.type === 'receipt' && o.status !== 'done').length,
      pending_deliveries: operations.filter(o => o.type === 'delivery' && o.status !== 'done').length,
    };
  }, [products, operations]);

  const kanban = useMemo(() => {
    return {
      receipts: operations
        .filter(o => o.type === 'receipt' && o.status !== 'done')
        .map(o => ({
          id: o.id,
          reference: o.reference,
          counterparty: o.counterparty,
          scheduledDate: o.scheduledDate,
          status: o.status,
          lineCount: o.lines.length
        })),
      deliveries: operations
        .filter(o => o.type === 'delivery' && o.status !== 'done')
        .map(o => ({
          id: o.id,
          reference: o.reference,
          counterparty: o.counterparty,
          scheduledDate: o.scheduledDate,
          status: o.status,
          lineCount: o.lines.length
        })),
      transfers: operations
        .filter(o => o.type === 'transfer' && o.status !== 'done')
        .map(o => ({
          id: o.id,
          reference: o.reference,
          counterparty: o.counterparty,
          scheduledDate: o.scheduledDate,
          status: o.status,
          lineCount: o.lines.length
        }))
    };
  }, [operations]);

  const risk = useMemo(() => {
    return products
      .filter(p => p.onHand < 200) // Simple low stock criteria
      .map(p => ({
        productId: p.id,
        productName: p.name,
        sku: p.sku,
        onHand: p.onHand,
        uom: p.uom,
        avgDailyOutflow: 15.0, // Mocked for now
        daysRemaining: Math.round((p.onHand / 15.0) * 10) / 10,
        reorderPoint: 200
      }))
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [products]);

  return (
    <div key={selectedWarehouse.id} className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500 ease-out fill-mode-both pb-10">
      
      {/* 1. KPI STRIP */}
      <KpiRow data={kpis} />

      {/* 2. KANBAN ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
        <KanbanCard
          title="Receipts to Process"
          icon={<Download size={22} className="text-secondary" />}
          operationType="receipt"
          items={kanban.receipts}
          count={kanban.receipts.length}
          accentColor="border-l-4 border-l-blue"
        />
        <KanbanCard
          title="Transfers to Process"
          icon={<ArrowsLeftRight size={22} className="text-secondary" />}
          operationType="transfer"
          items={kanban.transfers}
          count={kanban.transfers.length}
          accentColor="border-l-4 border-l-purple"
        />
        <KanbanCard
          title="Deliveries to Process"
          icon={<Upload size={22} className="text-secondary" />}
          operationType="delivery"
          items={kanban.deliveries}
          count={kanban.deliveries.length}
          accentColor="border-l-4 border-l-amber"
        />
      </div>

      {/* 3. GRID & RISK TABLE ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[500px]">
        <div className="lg:col-span-8 h-full">
          <WarehouseGrid locations={warehouseLocations} />
        </div>
        <div className="lg:col-span-4 h-full">
          <RiskTable data={risk} />
        </div>
      </div>
      
    </div>
  );
}
