import prisma from '../config/database';
import { socketEmitter } from '../shared/events/socketEmitter';

export async function runAnomalyDetection(): Promise<void> {
  console.log('[Anomaly Detector] Running checks...');

  try {
    // 1. Detect massive stock moves in the last 30 minutes
    // Define "massive" as > 500 units for this business logic
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const massiveMoves = await prisma.stockMove.findMany({
      where: {
        movedAt: { gte: thirtyMinutesAgo },
        quantity: { gte: 500 }
      },
      include: {
        product: true,
        movedBy: { select: { fullName: true, email: true } }
      }
    });

    for (const move of massiveMoves) {
       socketEmitter.toManagers('anomaly:massive_move', {
         productId: move.productId,
         productName: move.product.name,
         quantity: move.quantity,
         movedBy: move.movedBy.fullName,
         reference: move.referenceType + ':' + move.referenceId
       });
       console.warn(`[Anomaly] Massive move detected: ${move.quantity} of ${move.product.name} by ${move.movedBy.fullName}`);
    }

    // 2. Detect Locations approaching Or exceeding Max Capacity
    // We'll alert if capacity > 90%
    const capacities = await prisma.$queryRaw<any[]>`
      SELECT 
        l.id, l.name, l.max_capacity,
        COALESCE(SUM(CASE WHEN m.to_location_id = l.id THEN m.quantity WHEN m.from_location_id = l.id THEN -m.quantity ELSE 0 END), 0) as current_stock
      FROM locations l
      LEFT JOIN stock_moves m ON (m.to_location_id = l.id OR m.from_location_id = l.id)
      WHERE l.is_active = 1 AND l.type = 'internal'
      GROUP BY l.id
      HAVING (current_stock / l.max_capacity) > 0.9
    `;

    for (const loc of capacities) {
      const pct = (loc.current_stock / loc.max_capacity) * 100;
      socketEmitter.toManagers('anomaly:capacity_alert', {
        locationId: loc.id,
        locationName: loc.name,
        currentStock: loc.current_stock,
        maxCapacity: loc.max_capacity,
        percentage: pct
      });
      console.warn(`[Anomaly] Capacity alert for ${loc.name}: ${pct.toFixed(1)}% full`);
    }

  } catch (error) {
    console.error('[Anomaly Detector] Error during execution:', error);
  }
}
