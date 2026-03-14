import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as warehousesService from './warehouses.service';
import { ok } from '../../shared/utils/response';

const createWarehouseSchema = z.object({
  name: z.string().min(1),
  shortCode: z.string().min(1),
  address: z.string().optional()
});

export async function getWarehouses(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await warehousesService.getWarehouses();
    res.json(ok(result));
  } catch(e) { next(e); }
}

export async function createWarehouse(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createWarehouseSchema.parse(req.body);
    const w = await warehousesService.createWarehouse(data);
    res.status(201).json(ok(w));
  } catch(e) { next(e); }
}

export async function getWarehouseById(req: Request, res: Response, next: NextFunction) {
  try {
    const w = await warehousesService.getWarehouseById(req.params.id as string);
    res.json(ok(w));
  } catch(e) { next(e); }
}

export async function updateWarehouse(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createWarehouseSchema.partial().parse(req.body);
    const w = await warehousesService.updateWarehouse(req.params.id as string, data);
    res.json(ok(w));
  } catch(e) { next(e); }
}

export async function getWarehouseLocations(req: Request, res: Response, next: NextFunction) {
  try {
    const locs = await warehousesService.getWarehouseLocations(req.params.id as string);
    res.json(ok(locs));
  } catch(e) { next(e); }
}

const locSchema = z.object({
  name: z.string().min(1),
  shortCode: z.string().min(1),
  type: z.string().default('internal'),
  maxCapacity: z.number().default(1000)
});

export async function createLocation(req: Request, res: Response, next: NextFunction) {
  try {
    const data = locSchema.parse(req.body);
    const l = await warehousesService.createLocation(req.params.id as string, data);
    res.status(201).json(ok(l));
  } catch(e) { next(e); }
}

export async function updateLocation(req: Request, res: Response, next: NextFunction) {
  try {
    const data = locSchema.partial().parse(req.body);
    const l = await warehousesService.updateLocation(req.params.id as string, data);
    res.json(ok(l));
  } catch(e) { next(e); }
}

export async function deleteLocation(req: Request, res: Response, next: NextFunction) {
  try {
    await warehousesService.deleteLocation(req.params.id as string);
    res.json(ok({ success: true }));
  } catch(e) { next(e); }
}
