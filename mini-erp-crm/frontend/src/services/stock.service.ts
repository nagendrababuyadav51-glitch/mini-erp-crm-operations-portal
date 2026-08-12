import api from './api';
import { ApiResponse, StockMovement, MovementType } from '../types';

export interface StockMovementInput {
  productId: string;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
}

export const stockService = {
  async getStockMovements(params?: { page?: number; limit?: number }): Promise<ApiResponse<StockMovement[]>> {
    const res = await api.get<ApiResponse<StockMovement[]>>('/stock-movements', { params });
    return res.data;
  },

  async createStockMovement(data: StockMovementInput): Promise<{ movement: StockMovement }> {
    const res = await api.post<ApiResponse<{ movement: StockMovement }>>('/stock-movements', data);
    return res.data.data!;
  },
};
