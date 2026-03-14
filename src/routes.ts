import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import productsRoutes from './modules/products/products.routes';
import operationsRoutes from './modules/operations/operations.routes';
import movesRoutes from './modules/moves/moves.routes';
import warehousesRoutes from './modules/warehouses/warehouses.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import usersRoutes from './modules/users/users.routes';
import { runAnomalyDetection } from './jobs/anomalyDetector';
import { ok } from './shared/utils/response';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productsRoutes);
router.use('/operations', operationsRoutes);
router.use('/moves', movesRoutes);
router.use('/warehouses', warehousesRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', usersRoutes);

router.post('/anomalies/scan', async (req, res, next) => {
  try {
    await runAnomalyDetection();
    res.json(ok({ message: 'Scan complete' }));
  } catch (e) { next(e); }
});

export default router;
