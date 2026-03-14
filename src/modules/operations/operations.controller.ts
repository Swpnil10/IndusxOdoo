import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as opService from './operations.service';
import { ok } from '../../shared/utils/response';
import { getPagination } from '../../shared/utils/pagination';
import { computePickRoute } from '../../algorithms/pickRouter';

const createOpSchema = z.object({
  type: z.enum(['receipt', 'delivery', 'transfer', 'adjustment']),
  warehouseId: z.string().optional(),
  fromLocationId: z.string().optional(),
  toLocationId: z.string().optional(),
  counterparty: z.string().optional(),
  scheduledDate: z.string().optional(),
  notes: z.string().optional(),
  reason: z.string().optional(),
  lines: z.array(z.object({
    productId: z.string(),
    locationId: z.string(),
    qtyExpected: z.number().positive(),
    theoreticalQty: z.number().optional()
  }))
});

export async function createOperation(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createOpSchema.parse(req.body);
    const result = await opService.createOperation(data, req.user.sub);
    res.status(201).json(ok(result));
  } catch(e) { next(e); }
}

export async function getOperations(req: Request, res: Response, next: NextFunction) {
  try {
    const options = {
      type: req.query.type as string,
      status: req.query.status as string,
      warehouseId: req.query.warehouseId as string,
      search: req.query.search as string,
      ...getPagination(req)
    };
    const result = await opService.getOperations(options);
    res.json(ok(result.items, result.meta));
  } catch(e) { next(e); }
}

export async function getOperationById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await opService.getOperationById(req.params.id as string);
    res.json(ok(result));
  } catch(e) { next(e); }
}

export async function updateOperation(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createOpSchema.omit({ lines: true, type: true }).partial().extend({ status: z.string().optional() }).parse(req.body);
    const result = await opService.updateOperation(req.params.id as string, data);
    res.json(ok(result));
  } catch(e) { next(e); }
}

export async function cancelOperation(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await opService.unreadyOperation(req.params.id as string);
    res.json(ok(result));
  } catch(e) { next(e); }
}

export async function updateLineQty(req: Request, res: Response, next: NextFunction) {
  try {
    const { qtyDone } = z.object({ qtyDone: z.number().nonnegative() }).parse(req.body);
    const result = await opService.updateLineQty(req.params.id as string, req.params.lineId as string, qtyDone);
    res.json(ok(result));
  } catch(e) { next(e); }
}

export async function validateOperation(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { type } = req.body; // or fetch op implicitly
    const user = req.user.sub;
    
    // We could technically fetch the op first to get the type, or expect the client to pass it
    // Fetching is safer
    const op = await opService.getOperationById(id as string);
    let result;
    if (op.type === 'receipt') {
      result = await opService.validateReceipt(id as string, user as string);
    } else if (op.type === 'delivery') {
      result = await opService.validateDelivery(id as string, user as string);
    } else if (op.type === 'transfer') {
      result = await opService.validateTransfer(id as string, user as string);
    } else if (op.type === 'adjustment') {
      result = await opService.validateAdjustment(id as string, user as string);
    } else {
      throw new Error(`Invalid type ${op.type}`);
    }
    res.json(ok(result));
  } catch(e) { next(e); }
}

export async function getPickRoute(req: Request, res: Response, next: NextFunction) {
  try {
    const op = await opService.getOperationById(req.params.id as string);
    if (!op) return res.status(404).json(ok({ error: 'Not found' }));
    if (op.type !== 'delivery') return res.status(400).json(ok({ error: 'Pick routing is only available for delivery operations' }));
    
    const route = await computePickRoute(req.params.id as string);
    res.json(ok(route));
  } catch(e) { next(e); }
}
