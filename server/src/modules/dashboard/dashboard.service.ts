import prisma from '../../config/database';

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

  return locations.map(loc => ({
    ...loc,
    capacityPct: loc.maxCapacity ? Math.min(100, Math.max(0, (loc.currentStock / loc.maxCapacity) * 100)) : 0
  }));
}

interface RiskItem {
  product_id: string;
  product_name: string;
  sku: string;
  uom: string;
  reorder_point: number;
  on_hand: number;
  avg_daily_outflow: number;
  days_remaining: number | null;
}

export async function getStockRisk(): Promise<RiskItem[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const result = await prisma.$queryRaw<RiskItem[]>`
    WITH outflows AS (
      SELECT
        product_id,
        SUM(quantity) / 7.0 AS avg_daily_outflow
      FROM stock_moves
      WHERE from_location_id IS NOT NULL
        AND moved_at >= ${sevenDaysAgo.toISOString()}
      GROUP BY product_id
    ),
    on_hand AS (
      SELECT
        product_id,
        SUM(CASE
          WHEN to_location_id   IS NOT NULL THEN  quantity
          WHEN from_location_id IS NOT NULL THEN -quantity
          ELSE 0
        END) AS total_on_hand
      FROM stock_moves
      GROUP BY product_id
    )
    SELECT
      p.id         AS product_id,
      p.name       AS product_name,
      p.sku,
      p.unit_of_measure AS uom,
      p.reorder_point,
      COALESCE(h.total_on_hand, 0)        AS on_hand,
      COALESCE(o.avg_daily_outflow, 0)    AS avg_daily_outflow,
      CASE
        WHEN COALESCE(o.avg_daily_outflow, 0) = 0 THEN NULL
        ELSE CAST(COALESCE(h.total_on_hand, 0) / o.avg_daily_outflow AS INTEGER)
      END AS days_remaining
    FROM products p
    LEFT JOIN on_hand  h ON h.product_id = p.id
    LEFT JOIN outflows o ON o.product_id = p.id
    WHERE p.is_active = 1
      AND (COALESCE(h.total_on_hand, 0) < p.reorder_point OR COALESCE(o.avg_daily_outflow, 0) > 0)
    ORDER BY days_remaining ASC NULLS LAST
    LIMIT 20
  `;

  return result.map(a => Object.assign(a, { days_remaining: a.days_remaining ? Number(a.days_remaining) : null, on_hand: Number(a.on_hand), avg_daily_outflow: Number(Math.round(a.avg_daily_outflow)) }));
}
