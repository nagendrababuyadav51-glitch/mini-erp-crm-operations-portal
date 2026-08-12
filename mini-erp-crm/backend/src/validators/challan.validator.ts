import { z } from 'zod';

const challanItemSchema = z.object({
  productId: z.string().uuid('Valid product ID is required'),
  quantity: z.number().int().positive('Quantity must be greater than 0'),
});

export const createChallanSchema = z.object({
  customerId: z.string().uuid('Valid customer ID is required'),
  items: z.array(challanItemSchema).min(1, 'Challan must contain at least one product item'),
});

export const updateChallanSchema = z.object({
  customerId: z.string().uuid('Valid customer ID is required').optional(),
  items: z.array(challanItemSchema).min(1, 'Challan must contain at least one product item').optional(),
});

export type CreateChallanInput = z.infer<typeof createChallanSchema>;
export type UpdateChallanInput = z.infer<typeof updateChallanSchema>;
