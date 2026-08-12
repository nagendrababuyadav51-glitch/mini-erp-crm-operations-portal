import { prisma } from '../config/database';
import { CreateProductInput, UpdateProductInput } from '../validators/product.validator';
import { PaginationParams, PaginatedResult } from '../types';
import { NotFoundError, ConflictError } from '../utils/errors';
import { Prisma } from '@prisma/client';

export class ProductService {
  static async getProducts(params: PaginationParams): Promise<PaginatedResult<any>> {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    if (params.search) {
      where.OR = [
        { productName: { contains: params.search } },
        { sku: { contains: params.search } },
        { category: { contains: params.search } },
      ];
    }

    if (params.category) {
      where.category = { equals: params.category };
    }

    if (params.lowStockOnly) {
      // currentStock <= minimumStock
      where.currentStock = { lte: prisma.product.fields.minimumStock as any };
    }

    // Workaround for raw lowStock filtering with Prisma if needed:
    let data;
    let total;

    if (params.lowStockOnly) {
      // Find products where currentStock <= minimumStock
      const allProducts = await prisma.product.findMany({
        where: {
          ...(params.search ? where.OR ? { OR: where.OR } : {} : {}),
          ...(params.category ? { category: where.category } : {}),
        },
        orderBy: { createdAt: 'desc' },
      });

      const lowStockProducts = allProducts.filter((p) => p.currentStock <= p.minimumStock);
      total = lowStockProducts.length;
      data = lowStockProducts.slice(skip, skip + limit);
    } else {
      [data, total] = await Promise.all([
        prisma.product.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.product.count({ where }),
      ]);
    }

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

  static async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        stockMovements: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { createdBy: { select: { name: true } } },
        },
      },
    });

    if (!product) {
      throw new NotFoundError('Product not found');
    }

    return product;
  }

  static async createProduct(input: CreateProductInput) {
    const existingSku = await prisma.product.findUnique({
      where: { sku: input.sku.toUpperCase() },
    });

    if (existingSku) {
      throw new ConflictError(`Product with SKU '${input.sku}' already exists`);
    }

    return prisma.product.create({
      data: {
        productName: input.productName,
        sku: input.sku.toUpperCase(),
        category: input.category,
        unitPrice: input.unitPrice,
        currentStock: input.currentStock ?? 0,
        minimumStock: input.minimumStock ?? 0,
        warehouseLocation: input.warehouseLocation,
      },
    });
  }

  static async updateProduct(id: string, input: UpdateProductInput) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Product not found');
    }

    if (input.sku && input.sku.toUpperCase() !== existing.sku) {
      const duplicateSku = await prisma.product.findUnique({
        where: { sku: input.sku.toUpperCase() },
      });
      if (duplicateSku) {
        throw new ConflictError(`Product with SKU '${input.sku}' already exists`);
      }
    }

    return prisma.product.update({
      where: { id },
      data: {
        ...input,
        sku: input.sku ? input.sku.toUpperCase() : undefined,
      },
    });
  }
}
