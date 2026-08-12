import { prisma } from '../config/database';
import { CreateStockMovementInput } from '../validators/stock.validator';
import { PaginationParams, PaginatedResult } from '../types';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { MovementType } from '../types/enums';

export class StockService {
  static async getStockMovements(params: PaginationParams): Promise<PaginatedResult<any>> {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      prisma.stockMovement.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { productName: true, sku: true, category: true, warehouseLocation: true } },
          createdBy: { select: { name: true, email: true } },
        },
      }),
      prisma.stockMovement.count(),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  static async getProductStockMovements(productId: string, params: PaginationParams): Promise<PaginatedResult<any>> {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundError('Product not found');
    }

    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const skip = (page - 1) * limit;

    const where = { productId };

    const [data, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { name: true } },
        },
      }),
      prisma.stockMovement.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  static async createStockMovement(input: CreateStockMovementInput, createdById: string) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: input.productId },
      });

      if (!product) {
        throw new NotFoundError('Product not found');
      }

      let newStock = product.currentStock;

      if (input.movementType === MovementType.IN) {
        newStock += input.quantityChanged;
      } else if (input.movementType === MovementType.OUT) {
        if (product.currentStock < input.quantityChanged) {
          throw new BadRequestError('Insufficient stock for product');
        }
        newStock -= input.quantityChanged;
      }

      // Update product current stock
      const updatedProduct = await tx.product.update({
        where: { id: input.productId },
        data: { currentStock: newStock },
      });

      // Create stock movement record
      const movement = await tx.stockMovement.create({
        data: {
          productId: input.productId,
          quantityChanged: input.quantityChanged,
          movementType: input.movementType,
          reason: input.reason,
          createdById,
        },
        include: {
          product: { select: { productName: true, sku: true } },
          createdBy: { select: { name: true } },
        },
      });

      return {
        movement,
        product: updatedProduct,
      };
    });
  }
}
