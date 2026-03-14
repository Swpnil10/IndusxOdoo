import { Request, Response, NextFunction } from 'express';
import * as dashboardService from './dashboard.service';
import { ok } from '../../shared/utils/response';

export async function getKpis(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getDashboardKpis();
    res.json(ok(data));
  } catch (e) { next(e); }
}

export async function getKanban(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getDashboardKanban();
    res.json(ok(data));
  } catch (e) { next(e); }
}

export async function getWarehouseGrid(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getWarehouseGrid();
    res.json(ok(data));
  } catch (e) { next(e); }
}

export async function getStockRisk(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getStockRisk();
    res.json(ok(data));
  } catch (e) { next(e); }
}
