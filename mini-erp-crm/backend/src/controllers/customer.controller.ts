import { Response, NextFunction } from 'express';
import { CustomerService } from '../services/customer.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export class CustomerController {
  static async getCustomers(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const search = req.query.search as string;
      const status = req.query.status as string;
      const customerType = req.query.customerType as string;

      const result = await CustomerService.getCustomers({ page, limit, search, status, customerType });
      return sendSuccess(res, 'Customers retrieved successfully', result.data, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getCustomerById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const customer = await CustomerService.getCustomerById(req.params.id);
      return sendSuccess(res, 'Customer details retrieved', customer);
    } catch (error) {
      next(error);
    }
  }

  static async createCustomer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const createdById = req.user!.id;
      const customer = await CustomerService.createCustomer(req.body, createdById);
      return sendSuccess(res, 'Customer created successfully', customer, 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateCustomer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const customer = await CustomerService.updateCustomer(req.params.id, req.body);
      return sendSuccess(res, 'Customer updated successfully', customer);
    } catch (error) {
      next(error);
    }
  }

  static async deleteCustomer(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      await CustomerService.deleteCustomer(req.params.id);
      return sendSuccess(res, 'Customer deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getFollowUps(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const followUps = await CustomerService.getFollowUps(req.params.id);
      return sendSuccess(res, 'Customer follow-up history retrieved', followUps);
    } catch (error) {
      next(error);
    }
  }

  static async addFollowUp(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const createdById = req.user!.id;
      const followUp = await CustomerService.addFollowUp(req.params.id, req.body, createdById);
      return sendSuccess(res, 'Follow-up note recorded successfully', followUp, 201);
    } catch (error) {
      next(error);
    }
  }
}
