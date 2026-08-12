import { Router } from 'express';
import { CustomerController } from '../controllers/customer.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { authorizeRoles } from '../middleware/rbac.middleware';
import { validateRequest } from '../middleware/validate.middleware';
import { createCustomerSchema, updateCustomerSchema, createFollowUpSchema } from '../validators/customer.validator';
import { Role } from '../types/enums';

const router = Router();

router.use(authenticateJWT);

router.get(
  '/',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  CustomerController.getCustomers
);

router.get(
  '/:id',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.WAREHOUSE, Role.ACCOUNTS),
  CustomerController.getCustomerById
);

router.post(
  '/',
  authorizeRoles(Role.ADMIN, Role.SALES),
  validateRequest(createCustomerSchema),
  CustomerController.createCustomer
);

router.put(
  '/:id',
  authorizeRoles(Role.ADMIN, Role.SALES),
  validateRequest(updateCustomerSchema),
  CustomerController.updateCustomer
);

router.delete(
  '/:id',
  authorizeRoles(Role.ADMIN),
  CustomerController.deleteCustomer
);

router.get(
  '/:id/followups',
  authorizeRoles(Role.ADMIN, Role.SALES, Role.ACCOUNTS),
  CustomerController.getFollowUps
);

router.post(
  '/:id/followups',
  authorizeRoles(Role.ADMIN, Role.SALES),
  validateRequest(createFollowUpSchema),
  CustomerController.addFollowUp
);

export default router;
