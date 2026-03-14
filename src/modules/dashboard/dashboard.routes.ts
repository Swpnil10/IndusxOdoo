import { Router } from 'express';
import * as dbCtrl from './dashboard.controller';
import { requireAuth } from '../../shared/middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.get('/kpis', dbCtrl.getKpis);
router.get('/kanban', dbCtrl.getKanban);
router.get('/warehouse-grid', dbCtrl.getWarehouseGrid);
router.get('/stock-risk', dbCtrl.getStockRisk);

export default router;
