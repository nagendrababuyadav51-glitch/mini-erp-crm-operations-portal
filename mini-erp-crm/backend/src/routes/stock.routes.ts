import { Router } from 'express';
import { StockController } from '../controllers/stock.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { createStockMovementSchema } from '../validators/stock.validator';
import { Role } from '../types/enums';

const router = Router();

router.use(authenticateJWT);

router.get(
  '/',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  StockController.getStockMovements
);

router.post(
  '/',
  authorizeRoles(Role.ADMIN, Role.WAREHOUSE),
  validateRequest(createStockMovementSchema),
  StockController.createStockMovement
);

export default router;
