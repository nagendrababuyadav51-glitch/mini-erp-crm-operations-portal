export type Role = 'ADMIN' | 'SALES' | 'WAREHOUSE' | 'ACCOUNTS';
export type CustomerType = 'RETAIL' | 'WHOLESALE' | 'DISTRIBUTOR';
export type CustomerStatus = 'LEAD' | 'ACTIVE' | 'INACTIVE';
export type MovementType = 'IN' | 'OUT';
export type ChallanStatus = 'DRAFT' | 'CONFIRMED' | 'CANCELLED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt?: string;
}

export interface CustomerFollowUp {
  id: string;
  customerId: string;
  note: string;
  followUpDate: string;
  createdById: string;
  createdBy?: { name: string };
  customer?: { customerName: string; businessName: string };
  createdAt: string;
}

export interface Customer {
  id: string;
  customerName: string;
  mobileNumber: string;
  email?: string | null;
  businessName: string;
  gstNumber?: string | null;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate?: string | null;
  notes?: string | null;
  createdById: string;
  createdBy?: { name: string; email: string };
  followUps?: CustomerFollowUp[];
  challans?: Challan[];
  _count?: { followUps: number; challans: number };
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  productName: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minimumStock: number;
  warehouseLocation: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  product?: { productName: string; sku: string; category?: string; warehouseLocation?: string };
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdById: string;
  createdBy?: { name: string; email?: string };
  createdAt: string;
}

export interface ChallanItem {
  id?: string;
  challanId?: string;
  productId: string;
  product?: Product;
  productNameSnapshot?: string;
  skuSnapshot?: string;
  unitPriceSnapshot?: number;
  quantity: number;
  totalPrice?: number;
}

export interface Challan {
  id: string;
  challanNumber: string;
  customerId: string;
  customer?: Customer;
  totalQuantity: number;
  totalAmount: number;
  status: ChallanStatus;
  createdById: string;
  createdBy?: { id?: string; name: string; email?: string; role?: Role };
  items: ChallanItem[];
  _count?: { items: number };
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: Pagination;
  errors?: any[];
}

export interface DashboardStats {
  cards: {
    totalCustomers: number;
    activeCustomers: number;
    totalProducts: number;
    lowStockProducts: number;
    totalStockValue: number;
    draftChallans: number;
    confirmedChallans: number;
    followUpsDue: number;
  };
  charts: {
    customerStatus: { status: string; count: number }[];
    challanSummary: { status: string; count: number; totalAmount: number }[];
    inventoryStatus: { status: string; count: number }[];
  };
  recentActivity: {
    stockMovements: StockMovement[];
    followUps: CustomerFollowUp[];
  };
}
