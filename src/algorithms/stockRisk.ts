import prisma from '../config/database';

export interface RiskItem {
  productId:      string;
  productName:    string;
  sku:            string;
  uom:            string;
  reorderPoint:   number;
  onHand:         number;
  avgDailyOutflow: number;
  daysRemaining:  number | null;
  riskLevel:      'critical' | 'high' | 'medium' | 'low' | 'none';
}

function classifyRisk(days: number | null): RiskItem['riskLevel'] {
  if (days === null) return 'none';
  if (days < 7)   return 'critical';
  if (days < 14)  return 'high';
  if (days < 30)  return 'medium';
  return 'low';
}

export async function computeStockRisk(limit = 20): Promise<RiskItem[]> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const rows = await prisma.$queryRaw<any[]>`
    WITH
    -- Step 1: Calculate on_hand per product from the full ledger
    on_hand_calc AS (
      SELECT
        product_id,
        SUM(
          CASE
            WHEN to_location_id   IS NOT NULL THEN  quantity
            WHEN from_location_id IS NOT NULL THEN -quantity
            ELSE 0
          END
        ) AS on_hand
      FROM stock_moves
      GROUP BY product_id
    ),
    -- Step 2: Calculate average daily outflow over last 7 days
    outflow_calc AS (
      SELECT
        product_id,
        SUM(quantity) / 7.0 AS avg_daily_outflow
      FROM stock_moves
      WHERE from_location_id IS NOT NULL
        AND moved_at >= ${sevenDaysAgo}
      GROUP BY product_id
    )
    -- Step 3: Join and compute days_remaining
    SELECT
      p.id               AS product_id,
      p.name             AS product_name,
      p.sku,
      p.unit_of_measure  AS uom,
      p.reorder_point,
      COALESCE(h.on_hand, 0)             AS on_hand,
      COALESCE(o.avg_daily_outflow, 0)   AS avg_daily_outflow,
      CASE
        WHEN COALESCE(o.avg_daily_outflow, 0) = 0 THEN NULL
        ELSE CAST(COALESCE(h.on_hand, 0) / o.avg_daily_outflow AS INTEGER)
      END AS days_remaining
    FROM products p
    LEFT JOIN on_hand_calc  h ON h.product_id = p.id
    LEFT JOIN outflow_calc  o ON o.product_id = p.id
    WHERE p.is_active = 1
      AND (
        COALESCE(h.on_hand, 0) < p.reorder_point
        OR COALESCE(o.avg_daily_outflow, 0) > 0
      )
    ORDER BY
      CASE WHEN days_remaining IS NULL THEN 9999 ELSE days_remaining END ASC
    LIMIT ${limit}
  `;

  return rows.map(row => ({
    productId:      row.product_id,
    productName:    row.product_name,
    sku:            row.sku,
    uom:            row.uom,
    reorderPoint:   Number(row.reorder_point),
    onHand:         Number(row.on_hand),
    avgDailyOutflow: Number(row.avg_daily_outflow),
    daysRemaining:  row.days_remaining !== null ? Number(row.days_remaining) : null,
    riskLevel:      classifyRisk(row.days_remaining !== null ? Number(row.days_remaining) : null),
  }));
}

export async function getProductRisk(productId: string): Promise<Omit<RiskItem, 'productId' | 'productName' | 'sku'>> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const outflowResult = await prisma.$queryRaw<[{ avg: number }]>`
    SELECT COALESCE(SUM(quantity) / 7.0, 0) AS avg
    FROM stock_moves
    WHERE product_id = ${productId}
      AND from_location_id IS NOT NULL
      AND moved_at >= ${sevenDaysAgo}
  `;

  const onHandResult = await prisma.$queryRaw<[{ on_hand: number }]>`
    SELECT COALESCE(SUM(
      CASE
        WHEN to_location_id   IS NOT NULL THEN  quantity
        WHEN from_location_id IS NOT NULL THEN -quantity
        ELSE 0
      END
    ), 0) AS on_hand
    FROM stock_moves
    WHERE product_id = ${productId}
  `;

  const product = await prisma.product.findUniqueOrThrow({
    where: { id: productId },
    select: { reorderPoint: true, unitOfMeasure: true }
  });

  const avg   = Number(outflowResult[0].avg);
  const onHand = Number(onHandResult[0].on_hand);
  const days  = avg > 0 ? Math.floor(onHand / avg) : null;

  return {
    uom:            product.unitOfMeasure,
    reorderPoint:   product.reorderPoint,
    onHand,
    avgDailyOutflow: avg,
    daysRemaining:  days,
    riskLevel:      classifyRisk(days),
  };
}
