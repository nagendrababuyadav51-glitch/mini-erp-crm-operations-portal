import { z } from 'zod';
import { CustomerType, CustomerStatus } from '../types/enums';

export const createCustomerSchema = z.object({
  customerName: z.string().min(2, 'Customer name must be at least 2 characters'),
  mobileNumber: z.string().min(8, 'Valid mobile number required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  businessName: z.string().min(2, 'Business name required'),
  gstNumber: z.string().optional().or(z.literal('')),
  customerType: z.nativeEnum(CustomerType, { errorMap: () => ({ message: 'Invalid customer type' }) }),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  status: z.nativeEnum(CustomerStatus).optional(),
  followUpDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

export const createFollowUpSchema = z.object({
  note: z.string().min(2, 'Follow up note is required'),
  followUpDate: z.string().optional().or(z.date().transform(d => d.toISOString())),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CreateFollowUpInput = z.infer<typeof createFollowUpSchema>;
