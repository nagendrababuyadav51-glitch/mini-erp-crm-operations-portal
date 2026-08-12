import { prisma } from '../config/database';
import { CreateCustomerInput, UpdateCustomerInput, CreateFollowUpInput } from '../validators/customer.validator';
import { PaginationParams, PaginatedResult } from '../types';
import { NotFoundError, ConflictError } from '../utils/errors';
import { Prisma } from '@prisma/client';
import { CustomerStatus, CustomerType } from '../types/enums';

export class CustomerService {
  static async getCustomers(params: PaginationParams): Promise<PaginatedResult<any>> {
    const page = Math.max(1, params.page || 1);
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {};

    if (params.search) {
      where.OR = [
        { customerName: { contains: params.search } },
        { businessName: { contains: params.search } },
        { mobileNumber: { contains: params.search } },
        { email: { contains: params.search } },
      ];
    }

    if (params.status && Object.values(CustomerStatus).includes(params.status as CustomerStatus)) {
      where.status = params.status as CustomerStatus;
    }

    if (params.customerType && Object.values(CustomerType).includes(params.customerType as CustomerType)) {
      where.customerType = params.customerType as CustomerType;
    }

    const [data, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: { select: { name: true, email: true } },
          _count: { select: { followUps: true, challans: true } },
        },
      }),
      prisma.customer.count({ where }),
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

  static async getCustomerById(id: string) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        createdBy: { select: { name: true, email: true } },
        followUps: {
          orderBy: { createdAt: 'desc' },
          include: { createdBy: { select: { name: true } } },
        },
        challans: {
          orderBy: { createdAt: 'desc' },
          take: 5,
          include: { createdBy: { select: { name: true } } },
        },
      },
    });

    if (!customer) {
      throw new NotFoundError('Customer not found');
    }

    return customer;
  }

  static async createCustomer(input: CreateCustomerInput, createdById: string) {
    return prisma.customer.create({
      data: {
        customerName: input.customerName,
        mobileNumber: input.mobileNumber,
        email: input.email || null,
        businessName: input.businessName,
        gstNumber: input.gstNumber || null,
        customerType: input.customerType,
        address: input.address,
        status: input.status || CustomerStatus.LEAD,
        followUpDate: input.followUpDate ? new Date(input.followUpDate) : null,
        notes: input.notes || null,
        createdById,
      },
      include: {
        createdBy: { select: { name: true, email: true } },
      },
    });
  }

  static async updateCustomer(id: string, input: UpdateCustomerInput) {
    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundError('Customer not found');
    }

    return prisma.customer.update({
      where: { id },
      data: {
        ...input,
        email: input.email !== undefined ? (input.email || null) : undefined,
        gstNumber: input.gstNumber !== undefined ? (input.gstNumber || null) : undefined,
        followUpDate: input.followUpDate !== undefined ? (input.followUpDate ? new Date(input.followUpDate) : null) : undefined,
      },
      include: {
        createdBy: { select: { name: true, email: true } },
      },
    });
  }

  static async deleteCustomer(id: string) {
    const existing = await prisma.customer.findUnique({
      where: { id },
      include: { _count: { select: { challans: true } } },
    });

    if (!existing) {
      throw new NotFoundError('Customer not found');
    }

    if (existing._count.challans > 0) {
      throw new ConflictError('Cannot delete customer with existing sales challans');
    }

    return prisma.customer.delete({ where: { id } });
  }

  static async getFollowUps(customerId: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new NotFoundError('Customer not found');
    }

    return prisma.customerFollowUp.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: { createdBy: { select: { name: true } } },
    });
  }

  static async addFollowUp(customerId: string, input: CreateFollowUpInput, createdById: string) {
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new NotFoundError('Customer not found');
    }

    const followUpDate = input.followUpDate ? new Date(input.followUpDate) : new Date();

    const [followUp] = await prisma.$transaction([
      prisma.customerFollowUp.create({
        data: {
          customerId,
          note: input.note,
          followUpDate,
          createdById,
        },
        include: { createdBy: { select: { name: true } } },
      }),
      prisma.customer.update({
        where: { id: customerId },
        data: { followUpDate },
      }),
    ]);

    return followUp;
  }
}
