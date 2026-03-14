import prisma from '../../config/database';
import { Prisma } from '@prisma/client';
import { createId } from '@paralleldrive/cuid2';

interface StockMoveInput {
  productId:      string;
  fromLocationId: string | null;  // null = external source (receipts)
  toLocationId:   string | null;  // null = external sink (deliveries)
  quantity:       number;
  referenceType:  'receipt' | 'delivery' | 'transfer' | 'adjustment';
  referenceId:    string;
  referenceLineId?: string;
  movedById:      string;
}

export async function createStockMoves(
  moves: StockMoveInput[],
  tx: Prisma.TransactionClient
): Promise<void> {
  for (const move of moves) {
    if (move.quantity <= 0) throw new Error(`Invalid quantity: ${move.quantity}`);
    await tx.stockMove.create({
      data: {
        id:             createId(),
        productId:      move.productId,
        fromLocationId: move.fromLocationId,
        toLocationId:   move.toLocationId,
        quantity:       move.quantity,
        referenceType:  move.referenceType,
        referenceId:    move.referenceId,
        referenceLineId: move.referenceLineId ?? null,
        movedById:      move.movedById,
        movedAt:        new Date(),
      }
    });
  }
}

export async function getStockOnHand(
  productId: string,
  locationId: string,
  tx?: Prisma.TransactionClient
): Promise<number> {
  const client = tx ?? prisma;
  const result = await client.$queryRaw<[{ on_hand: number }]>`
    SELECT COALESCE(SUM(
      CASE
        WHEN to_location_id   = ${locationId} THEN  quantity
        WHEN from_location_id = ${locationId} THEN -quantity
        ELSE 0
      END
    ), 0) AS on_hand
    FROM stock_moves
    WHERE product_id = ${productId}
      AND (to_location_id = ${locationId} OR from_location_id = ${locationId})
  `;
  return Number(result[0].on_hand);
}
