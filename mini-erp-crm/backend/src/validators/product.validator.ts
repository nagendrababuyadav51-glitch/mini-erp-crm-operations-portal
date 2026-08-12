import { z } from 'zod';

export const createProductSchema = z.object({
  productName: z.string().min(2, 'Product name is required'),
  sku: z.string().min(2, 'SKU is required'),
  category: z.string().min(2, 'Category is required'),
  unitPrice: z.number().min(0, 'Unit price must be 0 or greater'),
  currentStock: z.number().int().min(0, 'Current stock cannot be negative').optional().default(0),
  minimumStock: z.number().int().min(0, 'Minimum stock cannot be negative').optional().default(0),
  warehouseLocation: z.string().min(1, 'Warehouse location is required'),
});

export const updateProductSchema = createProductSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
