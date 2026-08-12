import { Response, NextFunction } from 'express';
import { ChallanService } from '../services/challan.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export class ChallanController {
  static async getChallans(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const search = req.query.search as string;
      const status = req.query.status as string;

      const result = await ChallanService.getChallans({ page, limit, search, status });
      return sendSuccess(res, 'Sales challans retrieved', result.data, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getChallanById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.getChallanById(req.params.id);
      return sendSuccess(res, 'Sales challan details retrieved', challan);
    } catch (error) {
      next(error);
    }
  }

  static async createChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const createdById = req.user!.id;
      const challan = await ChallanService.createChallan(req.body, createdById);
      return sendSuccess(res, 'Sales challan draft created successfully', challan, 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.updateChallan(req.params.id, req.body);
      return sendSuccess(res, 'Sales challan updated successfully', challan);
    } catch (error) {
      next(error);
    }
  }

  static async confirmChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const challan = await ChallanService.confirmChallan(req.params.id, userId);
      return sendSuccess(res, 'Sales challan confirmed and stock updated', challan);
    } catch (error) {
      next(error);
    }
  }

  static async cancelChallan(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challan = await ChallanService.cancelChallan(req.params.id);
      return sendSuccess(res, 'Sales challan cancelled', challan);
    } catch (error) {
      next(error);
    }
  }
}
