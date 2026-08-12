import { z } from 'zod';
import { MovementType } from '../types/enums';

export const createStockMovementSchema = z.object({
  productId: z.string().uuid('Valid product ID required'),
  quantityChanged: z.number().int().positive('Quantity must be greater than 0'),
  movementType: z.nativeEnum(MovementType, { errorMap: () => ({ message: 'Movement type must be IN or OUT' }) }),
  reason: z.string().min(2, 'Reason is required'),
});

export type CreateStockMovementInput = z.infer<typeof createStockMovementSchema>;
