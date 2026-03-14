import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes';
import productsRoutes from './modules/products/products.routes';
import operationsRoutes from './modules/operations/operations.routes';
import movesRoutes from './modules/moves/moves.routes';
import warehousesRoutes from './modules/warehouses/warehouses.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import usersRoutes from './modules/users/users.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/products', productsRoutes);
router.use('/operations', operationsRoutes);
router.use('/moves', movesRoutes);
router.use('/warehouses', warehousesRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', usersRoutes);

export default router;
