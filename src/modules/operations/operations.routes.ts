import { Router } from 'express';
import * as opCtrl from './operations.controller';
import { requireAuth } from '../../shared/middleware/auth.middleware';

const router = Router();
router.use(requireAuth);

router.post('/', opCtrl.createOperation);
router.get('/', opCtrl.getOperations);
router.get('/:id', opCtrl.getOperationById);
router.put('/:id', opCtrl.updateOperation);
router.delete('/:id', opCtrl.cancelOperation);

router.patch('/:id/lines/:lineId', opCtrl.updateLineQty);
router.post('/:id/validate', opCtrl.validateOperation);
router.post('/:id/cancel', opCtrl.cancelOperation);
router.get('/:id/pick-route', opCtrl.getPickRoute);

export default router;
