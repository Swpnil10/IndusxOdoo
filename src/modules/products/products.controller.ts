import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as productsService from './products.service';
import { ok } from '../../shared/utils/response';
import { getPagination } from '../../shared/utils/pagination';

const createProductSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  categoryId: z.string().optional(),
  unitOfMeasure: z.string().default('pcs'),
  reorderPoint: z.number().default(0),
  costPrice: z.number().optional(),
  salePrice: z.number().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional()
});

const updateProductSchema = createProductSchema.partial();

export async function createProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createProductSchema.parse(req.body);
    const result = await productsService.createProduct(data, req.user.sub);
    res.status(201).json(ok(result));
  } catch (err) { next(err); }
}

export async function getProducts(req: Request, res: Response, next: NextFunction) {
  try {
    const options = {
      search: req.query.search as string,
      category: req.query.category as string,
      lowStock: req.query.lowStock as string,
      ...getPagination(req)
    };
    const result = await productsService.getProducts(options);
    res.json(ok(result.items, result.meta));
  } catch (err) { next(err); }
}

export async function getProductById(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productsService.getProductById(req.params.id as string);
    res.json(ok(result));
  } catch (err) { next(err); }
}

export async function updateProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateProductSchema.parse(req.body);
    const result = await productsService.updateProduct(req.params.id as string, data);
    res.json(ok(result));
  } catch (err) { next(err); }
}

export async function deleteProduct(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productsService.deleteProduct(req.params.id as string);
    res.json(ok({ success: true }));
  } catch (err) { next(err); }
}

export async function getProductStock(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await productsService.getStockByLocation(req.params.id as string);
    res.json(ok(result));
  } catch (err) { next(err); }
}

export async function getProductMoves(req: Request, res: Response, next: NextFunction) {
  try {
    const options = {
      from: req.query.from as string,
      to: req.query.to as string,
      ...getPagination(req)
    };
    const result = await productsService.getProductMoves(req.params.id as string, options);
    res.json(ok(result));
  } catch (err) { next(err); }
}
