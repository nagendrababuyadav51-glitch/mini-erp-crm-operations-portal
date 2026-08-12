import { Response, NextFunction } from 'express';
import { StockService } from '../services/stock.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export class StockController {
  static async getStockMovements(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const result = await StockService.getStockMovements({ page, limit });
      return sendSuccess(res, 'Stock movements retrieved', result.data, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async getProductStockMovements(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const result = await StockService.getProductStockMovements(req.params.id, { page, limit });
      return sendSuccess(res, 'Product stock movement history retrieved', result.data, 200, result.pagination);
    } catch (error) {
      next(error);
    }
  }

  static async createStockMovement(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const createdById = req.user!.id;
      const result = await StockService.createStockMovement(req.body, createdById);
      return sendSuccess(res, 'Stock movement recorded successfully', result, 201);
    } catch (error) {
      next(error);
    }
  }
}
