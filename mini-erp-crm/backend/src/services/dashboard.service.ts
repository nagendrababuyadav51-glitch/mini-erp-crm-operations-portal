import { prisma } from '../config/database';
import { CustomerStatus, ChallanStatus } from '../types/enums';

export class DashboardService {
  static async getStats() {
    const [
      totalCustomers,
      activeCustomers,
      totalProducts,
      allProducts,
      draftChallans,
      confirmedChallans,
      customerStatusGroup,
      challanStatusGroup,
      recentStockMovements,
      recentFollowUps,
      dueFollowUpsCount,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.customer.count({ where: { status: CustomerStatus.ACTIVE } }),
      prisma.product.count(),
      prisma.product.findMany({ select: { unitPrice: true, currentStock: true, minimumStock: true } }),
      prisma.challan.count({ where: { status: ChallanStatus.DRAFT } }),
      prisma.challan.count({ where: { status: ChallanStatus.CONFIRMED } }),
      prisma.customer.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      prisma.challan.groupBy({
        by: ['status'],
        _count: { status: true },
        _sum: { totalAmount: true },
      }),
      prisma.stockMovement.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: {
          product: { select: { productName: true, sku: true } },
          createdBy: { select: { name: true } },
        },
      }),
      prisma.customerFollowUp.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { customerName: true, businessName: true } },
          createdBy: { select: { name: true } },
        },
      }),
      prisma.customer.count({
        where: {
          followUpDate: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    // Calculate Low Stock Count and Total Stock Value
    let lowStockProducts = 0;
    let totalStockValue = 0;

    for (const p of allProducts) {
      if (p.currentStock <= p.minimumStock) {
        lowStockProducts += 1;
      }
      totalStockValue += p.unitPrice * p.currentStock;
    }

    return {
      cards: {
        totalCustomers,
        activeCustomers,
        totalProducts,
        lowStockProducts,
        totalStockValue: Number(totalStockValue.toFixed(2)),
        draftChallans,
        confirmedChallans,
        followUpsDue: dueFollowUpsCount,
      },
      charts: {
        customerStatus: customerStatusGroup.map((g) => ({
          status: g.status,
          count: g._count.status,
        })),
        challanSummary: challanStatusGroup.map((g) => ({
          status: g.status,
          count: g._count.status,
          totalAmount: Number((g._sum.totalAmount || 0).toFixed(2)),
        })),
        inventoryStatus: [
          { status: 'Normal Stock', count: totalProducts - lowStockProducts },
          { status: 'Low Stock', count: lowStockProducts },
        ],
      },
      recentActivity: {
        stockMovements: recentStockMovements,
        followUps: recentFollowUps,
      },
    };
  }
}
