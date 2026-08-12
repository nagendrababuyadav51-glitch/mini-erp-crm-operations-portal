import api from './api';
import { ApiResponse, Customer, CustomerFollowUp } from '../types';

export interface CustomerParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  customerType?: string;
}

export const customerService = {
  async getCustomers(params: CustomerParams): Promise<ApiResponse<Customer[]>> {
    const res = await api.get<ApiResponse<Customer[]>>('/customers', { params });
    return res.data;
  },

  async getCustomerById(id: string): Promise<Customer> {
    const res = await api.get<ApiResponse<Customer>>(`/customers/${id}`);
    return res.data.data!;
  },

  async createCustomer(data: Partial<Customer>): Promise<Customer> {
    const res = await api.post<ApiResponse<Customer>>('/customers', data);
    return res.data.data!;
  },

  async updateCustomer(id: string, data: Partial<Customer>): Promise<Customer> {
    const res = await api.put<ApiResponse<Customer>>(`/customers/${id}`, data);
    return res.data.data!;
  },

  async deleteCustomer(id: string): Promise<void> {
    await api.delete(`/customers/${id}`);
  },

  async getFollowUps(customerId: string): Promise<CustomerFollowUp[]> {
    const res = await api.get<ApiResponse<CustomerFollowUp[]>>(`/customers/${customerId}/followups`);
    return res.data.data!;
  },

  async addFollowUp(customerId: string, note: string, followUpDate?: string): Promise<CustomerFollowUp> {
    const res = await api.post<ApiResponse<CustomerFollowUp>>(`/customers/${customerId}/followups`, {
      note,
      followUpDate,
    });
    return res.data.data!;
  },
};
