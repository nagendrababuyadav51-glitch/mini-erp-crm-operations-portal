import api from './api';
import { ApiResponse, Challan } from '../types';

export interface ChallanParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface CreateChallanPayload {
  customerId: string;
  items: { productId: string; quantity: number }[];
}

export const challanService = {
  async getChallans(params: ChallanParams): Promise<ApiResponse<Challan[]>> {
    const res = await api.get<ApiResponse<Challan[]>>('/challans', { params });
    return res.data;
  },

  async getChallanById(id: string): Promise<Challan> {
    const res = await api.get<ApiResponse<Challan>>(`/challans/${id}`);
    return res.data.data!;
  },

  async createChallan(data: CreateChallanPayload): Promise<Challan> {
    const res = await api.post<ApiResponse<Challan>>('/challans', data);
    return res.data.data!;
  },

  async updateChallan(id: string, data: Partial<CreateChallanPayload>): Promise<Challan> {
    const res = await api.put<ApiResponse<Challan>>(`/challans/${id}`, data);
    return res.data.data!;
  },

  async confirmChallan(id: string): Promise<Challan> {
    const res = await api.post<ApiResponse<Challan>>(`/challans/${id}/confirm`);
    return res.data.data!;
  },

  async cancelChallan(id: string): Promise<Challan> {
    const res = await api.post<ApiResponse<Challan>>(`/challans/${id}/cancel`);
    return res.data.data!;
  },
};
