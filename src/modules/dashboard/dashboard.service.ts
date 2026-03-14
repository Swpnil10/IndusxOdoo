import prisma from '../../config/database';
import { computeStockRisk } from '../../algorithms/stockRisk';

export async function getDashboardKpis() {
  const [totalProducts, lowStockRaw, pendingReceipts, pendingDeliveries] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.$queryRaw<{count:number}[]>`SELECT COUNT(*) as count FROM products WHERE reorder_point > 0 AND (SELECT SUM(qty) FROM (SELECT CASE WHEN to_location_id IS NOT NULL THEN quantity WHEN from_location_id IS NOT NULL THEN -quantity ELSE 0 END as qty FROM stock_moves WHERE product_id = products.id)) < reorder_point`,
    prisma.operation.count({ where: { type: 'receipt', status: { in: ['draft', 'ready', 'waiting'] } } }),
    prisma.operation.count({ where: { type: 'delivery', status: { in: ['draft', 'ready', 'waiting'] } } }),
  ]);

  return {
    total_products: totalProducts,
    low_stock_count: lowStockRaw[0] ? Number(lowStockRaw[0].count) : 0,
    pending_receipts: pendingReceipts,
    pending_deliveries: pendingDeliveries
  };
}

export async function getDashboardKanban() {
  const [receipts, transfers, deliveries] = await Promise.all([
    prisma.operation.findMany({ where: { type: 'receipt', status: { notIn: ['done', 'cancelled'] } }, take: 5, orderBy: { createdAt: 'desc' } }),
    prisma.operation.findMany({ where: { type: 'transfer', status: { notIn: ['done', 'cancelled'] } }, take: 5, orderBy: { createdAt: 'desc' } }),
    prisma.operation.findMany({ where: { type: 'delivery', status: { notIn: ['done', 'cancelled'] } }, take: 5, orderBy: { createdAt: 'desc' } }),
  ]);

  return { receipts, transfers, deliveries };
}

interface LocationWithStock {
  id:           string;
  name:         string;
  shortCode:    string;
  type:         string;
  maxCapacity:  number;
  currentStock: number;       // Derived: SUM of on_hand across all products at this location
  capacityPct:  number;       // (currentStock / maxCapacity) * 100
  productCount: number;       // Distinct product count at this location
}

// In SQLite, GROUP BY and JOIN logic might require specific castings because capacity calculations.
export async function getWarehouseGrid(): Promise<LocationWithStock[]> {
  const locations = await prisma.$queryRaw<LocationWithStock[]>`
    SELECT 
      l.id, l.name, l.short_code as shortCode, l.type, l.max_capacity as maxCapacity,
      COALESCE(
        SUM(CASE 
             WHEN m.to_location_id = l.id THEN m.quantity 
             WHEN m.from_location_id = l.id THEN -m.quantity 
             ELSE 0 
            END), 0
      ) as currentStock,
      COUNT(DISTINCT m.product_id) as productCount
    FROM locations l
    LEFT JOIN stock_moves m ON (m.to_location_id = l.id OR m.from_location_id = l.id)
    WHERE l.is_active = 1 AND l.type = 'internal'
    GROUP BY l.id
  `;

  return locations.map(loc => {
    const currentStock = Number(loc.currentStock);
    const maxCapacity = Number(loc.maxCapacity);
    const productCount = Number(loc.productCount);
    
    return {
      id: loc.id,
      name: loc.name,
      shortCode: loc.shortCode,
      type: loc.type,
      maxCapacity,
      currentStock,
      productCount,
      capacityPct: maxCapacity ? Math.min(100, Math.max(0, (currentStock / maxCapacity) * 100)) : 0
    };
  });
}

export async function getStockRisk() {
  return computeStockRisk(20);
}
