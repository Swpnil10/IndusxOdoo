import prisma from '../config/database';
import { socketEmitter } from '../shared/events/socketEmitter';
import NodeCache from 'node-cache';

const alertCache = new NodeCache({ stdTTL: 3600 });

export async function runLowStockCheck(): Promise<void> {
  const lowStockItems = await prisma.$queryRaw<{ product_id: string; name: string; on_hand: number; reorder_point: number; warehouse_id: string }[]>`
    SELECT p.id AS product_id, p.name, p.reorder_point,
           COALESCE(SUM(CASE
             WHEN l_to.warehouse_id IS NOT NULL THEN sm.quantity
             WHEN l_from.warehouse_id IS NOT NULL THEN -sm.quantity
             ELSE 0
           END), 0) AS on_hand,
           COALESCE(l_to.warehouse_id, l_from.warehouse_id) AS warehouse_id
    FROM products p
    LEFT JOIN stock_moves sm ON sm.product_id = p.id
    LEFT JOIN locations l_to ON sm.to_location_id = l_to.id
    LEFT JOIN locations l_from ON sm.from_location_id = l_from.id
    WHERE p.is_active = 1 AND p.reorder_point > 0
    GROUP BY p.id, COALESCE(l_to.warehouse_id, l_from.warehouse_id)
    HAVING on_hand < p.reorder_point
  `;

  for (const item of lowStockItems) {
    const alertKey = `alert:low_stock:${item.product_id}`;
    if (alertCache.get(alertKey)) continue; // Deduplicate — 1hr cooldown

    alertCache.set(alertKey, true, 3600);
    socketEmitter.toManagers('stock:low_alert', item);
    console.log(`[Low Stock] ${item.name}: on_hand=${item.on_hand}, threshold=${item.reorder_point}`);
  }
}
