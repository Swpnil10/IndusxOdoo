import { Router } from 'express';
import * as productsCtrl from './products.controller';
import { requireAuth } from '../../shared/middleware/auth.middleware';
import { requirePermission as rbac } from '../../shared/middleware/rbac.middleware';

const router = Router();

router.use(requireAuth); // All product routes need auth

router.get('/', productsCtrl.getProducts);
router.post('/', rbac('manage:products'), productsCtrl.createProduct);
router.get('/:id', productsCtrl.getProductById);
router.put('/:id', rbac('manage:products'), productsCtrl.updateProduct);
router.delete('/:id', rbac('manage:products'), productsCtrl.deleteProduct);

router.get('/:id/stock', productsCtrl.getProductStock);
router.get('/:id/moves', productsCtrl.getProductMoves);

export default router;
