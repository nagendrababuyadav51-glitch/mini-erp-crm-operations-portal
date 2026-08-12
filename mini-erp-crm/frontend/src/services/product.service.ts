import api from './api';
import { ApiResponse, Product, StockMovement } from '../types';

export interface ProductParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  lowStock?: boolean;
}

export const productService = {
  async getProducts(params: ProductParams): Promise<ApiResponse<Product[]>> {
    const res = await api.get<ApiResponse<Product[]>>('/products', { params });
    return res.data;
  },

  async getProductById(id: string): Promise<Product> {
    const res = await api.get<ApiResponse<Product>>(`/products/${id}`);
    return res.data.data!;
  },

  async createProduct(data: Partial<Product>): Promise<Product> {
    const res = await api.post<ApiResponse<Product>>('/products', data);
    return res.data.data!;
  },

  async updateProduct(id: string, data: Partial<Product>): Promise<Product> {
    const res = await api.put<ApiResponse<Product>>(`/products/${id}`, data);
    return res.data.data!;
  },

  async getProductStockMovements(id: string, params?: { page?: number; limit?: number }): Promise<ApiResponse<StockMovement[]>> {
    const res = await api.get<ApiResponse<StockMovement[]>>(`/products/${id}/stock-movements`, { params });
    return res.data;
  },
};
