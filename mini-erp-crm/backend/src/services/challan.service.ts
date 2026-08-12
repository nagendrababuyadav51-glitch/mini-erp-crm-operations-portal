import { prisma } from '../config/database';
import { CreateChallanInput, UpdateChallanInput } from '../validators/challan.validator';
import { PaginationParams, PaginatedResult } from '../types';
import { NotFoundError, BadRequestError } from '../utils/errors';
import { Prisma } from '@prisma/client';
import { ChallanStatus, MovementType } from '../types/enums';

export class ChallanService {
  private static async generateChallanNumber(tx?: Prisma.TransactionClient): Promise<string> {
    const db = tx || prisma;
    const year = new Date().getFullYear();
    const count = await db.challan.count();
    const sequence = (count + 1).toString().padStart(4, '0');
    let challanNum = `CH-${year}-${sequence}`;

    const existing = await db.challan.findUnique({ where: { challanNumber: challanNum } });
    if (existing) {
      challanNum = `CH-${year}-${(count + Math.floor(Math.random() * 1000) + 1).toString().padStart(4, '0')}`;
    }
    return challanNum;
  }

  static async getChallans(params: PaginationParams): Promise<PaginatedResult<any>> {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.ChallanWhereInput = {};

    if (params.search) {
      where.OR = [
        { challanNumber: { contains: params.search } },
        { customer: { customerName: { contains: params.search } } },
        { customer: { businessName: { contains: params.search } } },
      ];
    }

    if (params.status && Object.values(ChallanStatus).includes(params.status as ChallanStatus)) {
      where.status = params.status as ChallanStatus;
    }

    const [data, total] = await Promise.all([
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, customerName: true, businessName: true, email: true, mobileNumber: true } },
          createdBy: { select: { name: true, email: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.challan.count({ where }),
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

  static async getChallanById(id: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: { select: { id: true, name: true, email: true, role: true } },
        items: {
          include: {
            product: { select: { id: true, productName: true, sku: true, currentStock: true, warehouseLocation: true } },
          },
        },
      },
    });

    if (!challan) {
      throw new NotFoundError('Sales Challan not found');
    }

    return challan;
  }

  static async createChallan(input: CreateChallanInput, createdById: string) {
    // Check customer existence
    const customer = await prisma.customer.findUnique({
      where: { id: input.customerId },
    });
    if (!customer) {
      throw new NotFoundError('Customer not found');
    }

    // Fetch product details & snapshots
    const productIds = input.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestError('One or more selected products do not exist');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    let totalQuantity = 0;
    let totalAmount = 0;

    const itemsData = input.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const itemTotal = Number((product.unitPrice * item.quantity).toFixed(2));
      totalQuantity += item.quantity;
      totalAmount += itemTotal;

      return {
        productId: product.id,
        productNameSnapshot: product.productName,
        skuSnapshot: product.sku,
        unitPriceSnapshot: product.unitPrice,
        quantity: item.quantity,
        totalPrice: itemTotal,
      };
    });

    const challanNumber = await this.generateChallanNumber();

    return prisma.challan.create({
      data: {
        challanNumber,
        customerId: input.customerId,
        totalQuantity,
        totalAmount: Number(totalAmount.toFixed(2)),
        status: ChallanStatus.DRAFT,
        createdById,
        items: {
          create: itemsData,
        },
      },
      include: {
        customer: true,
        createdBy: { select: { name: true, email: true } },
        items: true,
      },
    });
  }

  static async updateChallan(id: string, input: UpdateChallanInput) {
    const existing = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      throw new NotFoundError('Sales Challan not found');
    }

    if (existing.status !== ChallanStatus.DRAFT) {
      throw new BadRequestError(`Cannot edit a challan with status '${existing.status}'`);
    }

    let customerId = existing.customerId;
    if (input.customerId) {
      const customer = await prisma.customer.findUnique({ where: { id: input.customerId } });
      if (!customer) {
        throw new NotFoundError('Customer not found');
      }
      customerId = input.customerId;
    }

    if (!input.items) {
      return prisma.challan.update({
        where: { id },
        data: { customerId },
        include: { customer: true, items: true },
      });
    }

    const productIds = input.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestError('One or more selected products do not exist');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    let totalQuantity = 0;
    let totalAmount = 0;

    const itemsData = input.items.map((item) => {
      const product = productMap.get(item.productId)!;
      const itemTotal = Number((product.unitPrice * item.quantity).toFixed(2));
      totalQuantity += item.quantity;
      totalAmount += itemTotal;

      return {
        productId: product.id,
        productNameSnapshot: product.productName,
        skuSnapshot: product.sku,
        unitPriceSnapshot: product.unitPrice,
        quantity: item.quantity,
        totalPrice: itemTotal,
      };
    });

    return prisma.$transaction(async (tx) => {
      await tx.challanItem.deleteMany({ where: { challanId: id } });

      return tx.challan.update({
        where: { id },
        data: {
          customerId,
          totalQuantity,
          totalAmount: Number(totalAmount.toFixed(2)),
          items: {
            create: itemsData,
          },
        },
        include: {
          customer: true,
          createdBy: { select: { name: true } },
          items: true,
        },
      });
    });
  }

  static async confirmChallan(id: string, userId: string) {
    return prisma.$transaction(async (tx) => {
      // 1. Fetch challan with items
      const challan = await tx.challan.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!challan) {
        throw new NotFoundError('Sales Challan not found');
      }

      // 2. Validate status = DRAFT
      if (challan.status === ChallanStatus.CONFIRMED) {
        throw new BadRequestError('Challan is already confirmed');
      }

      if (challan.status === ChallanStatus.CANCELLED) {
        throw new BadRequestError('Cancelled challan cannot be confirmed');
      }

      // 3 & 4 & 5. Lock / Verify Stock for all items
      for (const item of challan.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) {
          throw new BadRequestError(`Product '${item.productNameSnapshot}' no longer exists in catalog`);
        }

        if (product.currentStock < item.quantity) {
          throw new BadRequestError(
            `Insufficient stock for ${product.productName}. Available: ${product.currentStock}, Requested: ${item.quantity}`
          );
        }
      }

      // 6 & 7. Reduce stock and create OUT movements for all items
      for (const item of challan.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            currentStock: {
              decrement: item.quantity,
            },
          },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantityChanged: item.quantity,
            movementType: MovementType.OUT,
            reason: `Sales Challan #${challan.challanNumber} Confirmation`,
            createdById: userId,
          },
        });
      }

      // 8. Update Challan status to CONFIRMED
      return tx.challan.update({
        where: { id },
        data: { status: ChallanStatus.CONFIRMED },
        include: {
          customer: true,
          createdBy: { select: { name: true, email: true } },
          items: true,
        },
      });
    });
  }

  static async cancelChallan(id: string) {
    const challan = await prisma.challan.findUnique({ where: { id } });

    if (!challan) {
      throw new NotFoundError('Sales Challan not found');
    }

    if (challan.status === ChallanStatus.CANCELLED) {
      throw new BadRequestError('Challan is already cancelled');
    }

    if (challan.status === ChallanStatus.CONFIRMED) {
      throw new BadRequestError('Confirmed challans cannot be cancelled directly without stock adjustment');
    }

    return prisma.challan.update({
      where: { id },
      data: { status: ChallanStatus.CANCELLED },
      include: {
        customer: true,
        items: true,
      },
    });
  }
}
