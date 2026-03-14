import { Request, Response, NextFunction, Router } from 'express';
import { z } from 'zod';
import prisma from '../../config/database';
import { ok } from '../../shared/utils/response';
import { requireAuth } from '../../shared/middleware/auth.middleware';
import { requirePermission } from '../../shared/middleware/rbac.middleware';
import { getPagination } from '../../shared/utils/pagination';

export async function getMoves(req: Request, res: Response, next: NextFunction) {
  try {
    const { productId, locationId, type, from, to } = req.query;
    const { skip, take, page, pageSize } = getPagination(req);
    
    let where: any = {};
    if (productId) where.productId = productId;
    if (type) where.referenceType = type;
    if (from || to) {
      where.movedAt = {};
      if (from) where.movedAt.gte = new Date(from as string);
      if (to) where.movedAt.lte = new Date(to as string);
    }
    if (locationId) {
      where.OR = [ { fromLocationId: locationId }, { toLocationId: locationId } ];
    }

    const moves = await prisma.stockMove.findMany({
      where, skip, take, orderBy: { movedAt: 'desc' },
      include: { product: true, fromLocation: true, toLocation: true, movedBy: true }
    });
    const total = await prisma.stockMove.count({ where });

    res.json(ok(moves, { page, pageSize, total }));
  } catch(e) { next(e); }
}

export async function exportMoves(req: Request, res: Response, next: NextFunction) {
  // Return CSV for simplicity since it's a small app
  try {
    const moves = await prisma.stockMove.findMany({
      orderBy: { movedAt: 'desc' },
      include: { product: true }
    });
    
    let csv = 'id,productId,productSku,fromLocationId,toLocationId,quantity,referenceType,referenceId,movedAt\n';
    moves.forEach(m => {
      csv += `${m.id},${m.productId},${m.product.sku},${m.fromLocationId},${m.toLocationId},${m.quantity},${m.referenceType},${m.referenceId},${m.movedAt.toISOString()}\n`;
    });
    
    res.header('Content-Type', 'text/csv');
    res.attachment('moves_export.csv');
    res.send(csv);
  } catch(e) { next(e); }
}

const router = Router();
router.use(requireAuth);

router.get('/', getMoves);
router.get('/export', requirePermission('export:data'), exportMoves);

export default router;
