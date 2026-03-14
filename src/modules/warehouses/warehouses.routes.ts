import { Router } from 'express';
import * as whCtrl from './warehouses.controller';
import { requireAuth } from '../../shared/middleware/auth.middleware';
import { requirePermission as rbac } from '../../shared/middleware/rbac.middleware';

const router = Router();
router.use(requireAuth);

router.get('/', whCtrl.getWarehouses);
router.post('/', rbac('manage:warehouses'), whCtrl.createWarehouse);
router.get('/:id', whCtrl.getWarehouseById);
router.put('/:id', rbac('manage:warehouses'), whCtrl.updateWarehouse);

router.get('/:id/locations', whCtrl.getWarehouseLocations);
router.post('/:id/locations', rbac('manage:warehouses'), whCtrl.createLocation);
router.put('/locations/:id', rbac('manage:warehouses'), whCtrl.updateLocation);
router.delete('/locations/:id', rbac('manage:warehouses'), whCtrl.deleteLocation);

export default router;
