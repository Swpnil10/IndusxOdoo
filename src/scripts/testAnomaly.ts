import { detectAdjustmentSpikes } from '../algorithms/anomalyDetector';
import prisma from '../config/database';

async function main() {
  const flags = await detectAdjustmentSpikes(2);
  console.log(JSON.stringify(flags, null, 2));
  
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  console.log('Seven Days Ago:', sevenDaysAgo);
  
  const baselines = await prisma.$queryRaw<{product_id: string; avg_daily: number}[]>`
    SELECT product_id, SUM(quantity) / 7.0 AS avg_daily
    FROM stock_moves
    WHERE from_location_id IS NOT NULL
      AND reference_type != 'adjustment'
      AND moved_at >= ${sevenDaysAgo}
    GROUP BY product_id
    HAVING avg_daily > 0
  `;
  console.log('Baselines:', baselines);
  
  const adjustments = await prisma.$queryRaw<{
    product_id: string; product_name: string; sku: string;
    operation_id: string; reference: string; quantity: number; moved_by_id: string; user_name: string;
  }[]>`
    SELECT sm.product_id, p.name AS product_name, p.sku,
           sm.reference_id AS operation_id, op.reference, sm.quantity,
           sm.moved_by_id, u.full_name AS user_name
    FROM stock_moves sm
    JOIN products p ON p.id = sm.product_id
    JOIN operations op ON op.id = sm.reference_id
    JOIN users u ON u.id = sm.moved_by_id
    WHERE sm.reference_type = 'adjustment'
      AND sm.moved_at >= ${sevenDaysAgo}
  `;
  console.log('Adjustments:', adjustments);
}

main().finally(() => prisma.$disconnect());
