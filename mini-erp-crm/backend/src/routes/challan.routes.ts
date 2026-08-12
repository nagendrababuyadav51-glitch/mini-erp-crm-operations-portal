import { Router } from 'express';
import { ChallanController } from '../controllers/challan.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { createChallanSchema, updateChallanSchema } from '../validators/challan.validator';
import { Role } from '../types/enums';

const router = Router();

router.use(authenticateJWT);

router.get(
  '/',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ChallanController.getChallans
);

router.get(
  '/:id',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  ChallanController.getChallanById
);

router.post(
  '/',
  authorizeRoles(Role.ADMIN, Role.SALES),
  validateRequest(createChallanSchema),
  ChallanController.createChallan
);

router.put(
  '/:id',
  authorizeRoles(Role.ADMIN, Role.SALES),
  validateRequest(updateChallanSchema),
  ChallanController.updateChallan
);

router.post(
  '/:id/confirm',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE),
  ChallanController.confirmChallan
);

router.post(
  '/:id/cancel',
  authorizeRoles(Role.ADMIN, Role.SALES),
  ChallanController.cancelChallan
);

export default router;
