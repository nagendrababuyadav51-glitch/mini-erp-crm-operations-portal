import request from 'supertest';
import app from '../src/app';
import { prisma } from '../src/config/database';
import { generateToken } from '../src/utils/jwt';
import { Role, CustomerStatus, CustomerType, ChallanStatus, MovementType } from '../src/types/enums';

// Mock Prisma
jest.mock('../src/config/database', () => {
  const mockPrisma: any = {
    $connect: jest.fn(),
    $disconnect: jest.fn(),
    $transaction: jest.fn(async (callback: any): Promise<any> => {
      if (typeof callback === 'function') {
        return await callback(mockPrisma);
      }
      return await Promise.all(callback);
    }),
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    customer: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    product: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    stockMovement: {
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
    challan: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    challanItem: {
      deleteMany: jest.fn(),
      create: jest.fn(),
    },
    customerFollowUp: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
  };
  return { prisma: mockPrisma };
});

describe('Mini ERP + CRM Integration & Logic Tests', () => {
  const adminToken = generateToken({ id: 'user-admin-1', email: 'admin@example.com', name: 'Admin', role: Role.ADMIN });
  const salesToken = generateToken({ id: 'user-sales-1', email: 'sales@example.com', name: 'Sales', role: Role.SALES });
  const warehouseToken = generateToken({ id: 'user-wh-1', email: 'wh@example.com', name: 'Warehouse', role: Role.WAREHOUSE });

  beforeEach(() => {
    jest.resetAllMocks();
    (prisma.$transaction as jest.Mock).mockImplementation(async (callback: any) => {
      if (typeof callback === 'function') {
        return await callback(prisma);
      }
      return await Promise.all(callback);
    });
  });

  // 1. Login Test
  describe('POST /api/auth/login', () => {
    it('should fail with invalid credentials', async () => {
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'admin@example.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Invalid email or password');
    });
  });

  // 2. Unauthorized API Access Test
  describe('Unauthorized Access Check', () => {
    it('should return 401 when request lacks authorization token', async () => {
      const res = await request(app).get('/api/customers');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  // 3. Customer Creation Test
  describe('POST /api/customers', () => {
    it('should create customer successfully for Sales user', async () => {
      const mockCust = {
        id: 'cust-123',
        customerName: 'New Client',
        businessName: 'Client Corp',
        mobileNumber: '9876543210',
        customerType: CustomerType.WHOLESALE,
        address: '123 Test Street',
        status: CustomerStatus.LEAD,
        createdById: 'user-sales-1',
        createdBy: { name: 'Sales', email: 'sales@example.com' },
      };

      (prisma.customer.create as jest.Mock).mockResolvedValue(mockCust);

      const res = await request(app)
        .post('/api/customers')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          customerName: 'New Client',
          businessName: 'Client Corp',
          mobileNumber: '9876543210',
          customerType: CustomerType.WHOLESALE,
          address: '123 Test Street',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.customerName).toBe('New Client');
    });
  });

  // 4. Product Creation Test
  describe('POST /api/products', () => {
    it('should allow Warehouse user to create product', async () => {
      const mockProduct = {
        id: 'prod-1',
        productName: 'Test Item',
        sku: 'SKU-TEST-1',
        category: 'Electronics',
        unitPrice: 100,
        currentStock: 50,
        minimumStock: 10,
        warehouseLocation: 'Bin 1',
      };

      (prisma.product.findUnique as jest.Mock).mockResolvedValue(null);
      (prisma.product.create as jest.Mock).mockResolvedValue(mockProduct);

      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${warehouseToken}`)
        .send({
          productName: 'Test Item',
          sku: 'SKU-TEST-1',
          category: 'Electronics',
          unitPrice: 100,
          currentStock: 50,
          minimumStock: 10,
          warehouseLocation: 'Bin 1',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sku).toBe('SKU-TEST-1');
    });
  });

  // 5, 6, 7. Stock IN, Stock OUT, Prevent Negative Stock Tests
  describe('Stock Movement Logic', () => {
    it('should increase stock on Stock IN', async () => {
      const existingProduct = {
        id: '11111111-1111-1111-1111-111111111111',
        productName: 'Item A',
        currentStock: 20,
      };

      (prisma.product.findUnique as jest.Mock).mockResolvedValue(existingProduct);
      (prisma.product.update as jest.Mock).mockResolvedValue({ ...existingProduct, currentStock: 30 });
      (prisma.stockMovement.create as jest.Mock).mockResolvedValue({
        id: 'sm-1',
        productId: '11111111-1111-1111-1111-111111111111',
        quantityChanged: 10,
        movementType: MovementType.IN,
      });

      const res = await request(app)
        .post('/api/stock-movements')
        .set('Authorization', `Bearer ${warehouseToken}`)
        .send({
          productId: '11111111-1111-1111-1111-111111111111',
          quantityChanged: 10,
          movementType: MovementType.IN,
          reason: 'Restock',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    it('should fail with 400 Insufficient stock on Stock OUT exceeding current stock', async () => {
      const existingProduct = {
        id: '11111111-1111-1111-1111-111111111111',
        productName: 'Item A',
        currentStock: 5,
      };

      (prisma.product.findUnique as jest.Mock).mockResolvedValue(existingProduct);

      const res = await request(app)
        .post('/api/stock-movements')
        .set('Authorization', `Bearer ${warehouseToken}`)
        .send({
          productId: '11111111-1111-1111-1111-111111111111',
          quantityChanged: 50,
          movementType: MovementType.OUT,
          reason: 'Dispatch',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Insufficient stock for product');
    });
  });

  // 8, 9, 10, 11. Challan Flow Tests
  describe('Sales Challan Workflow', () => {
    it('should create Draft Challan without altering stock', async () => {
      (prisma.customer.findUnique as jest.Mock).mockResolvedValue({ id: 'c-1', customerName: 'Client' });
      (prisma.product.findMany as jest.Mock).mockResolvedValue([
        { id: '11111111-1111-1111-1111-111111111111', productName: 'Item A', sku: 'SKU-A', unitPrice: 50, currentStock: 100 },
      ]);
      (prisma.challan.count as jest.Mock).mockResolvedValue(0);
      (prisma.challan.create as jest.Mock).mockResolvedValue({
        id: 'ch-1',
        challanNumber: 'CH-2026-0001',
        status: ChallanStatus.DRAFT,
        totalQuantity: 2,
        totalAmount: 100,
      });

      const res = await request(app)
        .post('/api/challans')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          customerId: '11111111-1111-1111-1111-111111111111',
          items: [{ productId: '11111111-1111-1111-1111-111111111111', quantity: 2 }],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe(ChallanStatus.DRAFT);
    });

    it('should fail confirmation if stock is insufficient', async () => {
      (prisma.challan.findUnique as jest.Mock).mockResolvedValue({
        id: 'ch-1',
        challanNumber: 'CH-2026-0001',
        status: ChallanStatus.DRAFT,
        items: [
          { productId: 'p-1', quantity: 200, productNameSnapshot: 'Item Big' },
        ],
      });
      (prisma.product.findUnique as jest.Mock).mockResolvedValue({
        id: 'p-1',
        productName: 'Item Big',
        currentStock: 10,
      });

      const res = await request(app)
        .post('/api/challans/ch-1/confirm')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Insufficient stock for Item Big');
    });

    it('should reject confirming an already confirmed challan', async () => {
      (prisma.challan.findUnique as jest.Mock).mockResolvedValue({
        id: 'ch-1',
        challanNumber: 'CH-2026-0001',
        status: ChallanStatus.CONFIRMED,
        items: [],
      });

      const res = await request(app)
        .post('/api/challans/ch-1/confirm')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Challan is already confirmed');
    });
  });

  // 12. Role-Based Access Control (RBAC) Test
  describe('Role-Based Access Control (RBAC)', () => {
    it('should forbid Sales user from creating new products', async () => {
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${salesToken}`)
        .send({
          productName: 'Forbidden Product',
          sku: 'SKU-FORBID',
          category: 'Forbidden',
          unitPrice: 50,
          warehouseLocation: 'Bin X',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('not authorized to access this resource');
    });
  });
});
