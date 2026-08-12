import { Response, NextFunction } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { sendSuccess } from '../utils/response';
import { AuthenticatedRequest } from '../types';

export class DashboardController {
  static async getStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const stats = await DashboardService.getStats();
      return sendSuccess(res, 'Dashboard metrics fetched successfully', stats);
    } catch (error) {
      next(error);
    }
  }

  static async getRecentActivity(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const stats = await DashboardService.getStats();
      return sendSuccess(res, 'Recent activity retrieved', stats.recentActivity);
    } catch (error) {
      next(error);
    }
  }
}
