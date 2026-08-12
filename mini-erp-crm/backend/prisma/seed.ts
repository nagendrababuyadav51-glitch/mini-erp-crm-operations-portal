import { PrismaClient } from '@prisma/client';
import { Role, CustomerType, CustomerStatus, MovementType, ChallanStatus } from '../src/types/enums';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing tables in order
  await prisma.challanItem.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.customerFollowUp.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // Password hashing
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const salesPassword = await bcrypt.hash('Sales@123', salt);
  const warehousePassword = await bcrypt.hash('Warehouse@123', salt);
  const accountsPassword = await bcrypt.hash('Accounts@123', salt);

  // 1. Users
  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin Manager',
      email: 'admin@example.com',
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const salesUser = await prisma.user.create({
    data: {
      name: 'Sarah Executive',
      email: 'sales@example.com',
      password: salesPassword,
      role: Role.SALES,
    },
  });

  const warehouseUser = await prisma.user.create({
    data: {
      name: 'Wayne Logistics',
      email: 'warehouse@example.com',
      password: warehousePassword,
      role: Role.WAREHOUSE,
    },
  });

  const accountsUser = await prisma.user.create({
    data: {
      name: 'Alice Comptroller',
      email: 'accounts@example.com',
      password: accountsPassword,
      role: Role.ACCOUNTS,
    },
  });

  console.log('✅ Users created.');

  // 2. Customers
  const customerData = [
    {
      customerName: 'Rajesh Kumar',
      businessName: 'Apex Electronics Pvt Ltd',
      mobileNumber: '+91 9876543210',
      email: 'rajesh@apexelectronics.com',
      gstNumber: '27AAAAA0000A1Z5',
      customerType: CustomerType.DISTRIBUTOR,
      address: '102 Industrial Estate, Andheri East, Mumbai, MH',
      status: CustomerStatus.ACTIVE,
      notes: 'Key distributor for Western region.',
      createdById: salesUser.id,
    },
    {
      customerName: 'Anita Sharma',
      businessName: 'Global Tech Traders',
      mobileNumber: '+91 9812345678',
      email: 'anita@globaltech.in',
      gstNumber: '27BBBBB1111B1Z2',
      customerType: CustomerType.WHOLESALE,
      address: '45 Trade Center, Connaught Place, New Delhi',
      status: CustomerStatus.ACTIVE,
      notes: 'Prefers bulk computer accessories.',
      createdById: salesUser.id,
    },
    {
      customerName: 'Vikram Mehta',
      businessName: 'Metro Retail Mart',
      mobileNumber: '+91 9988776655',
      email: 'vikram@metromart.org',
      gstNumber: '29CCCCC2222C1Z9',
      customerType: CustomerType.RETAIL,
      address: '89 MG Road, Bengaluru, KA',
      status: CustomerStatus.ACTIVE,
      notes: 'Regular monthly orders.',
      createdById: adminUser.id,
    },
    {
      customerName: 'Sanjay Patel',
      businessName: 'Patel Enterprise Wholesalers',
      mobileNumber: '+91 9765432109',
      email: 'spatel@patelent.com',
      gstNumber: '24DDDDD3333D1Z4',
      customerType: CustomerType.WHOLESALE,
      address: '12 Ring Road, Surat, GJ',
      status: CustomerStatus.LEAD,
      notes: 'Requested product catalog & discount sheet.',
      followUpDate: new Date(Date.now() + 86400000 * 2), // 2 days from now
      createdById: salesUser.id,
    },
    {
      customerName: 'Deepak Verma',
      businessName: 'Verma Hardware Solutions',
      mobileNumber: '+91 9123456789',
      email: 'deepak@vermahardware.com',
      gstNumber: '07EEEEE4444E1Z7',
      customerType: CustomerType.RETAIL,
      address: '77 Nehru Place, New Delhi',
      status: CustomerStatus.LEAD,
      notes: 'Follow up on credit terms quotation.',
      followUpDate: new Date(Date.now() + 86400000 * 1), // 1 day from now
      createdById: salesUser.id,
    },
    {
      customerName: 'Pooja Reddy',
      businessName: 'Deccan Distribution House',
      mobileNumber: '+91 9849012345',
      email: 'pooja@deccandist.com',
      gstNumber: '36FFFFF5555F1Z3',
      customerType: CustomerType.DISTRIBUTOR,
      address: '304 HITEC City, Hyderabad, TS',
      status: CustomerStatus.ACTIVE,
      notes: 'Tier 1 distributor for South region.',
      createdById: adminUser.id,
    },
    {
      customerName: 'Siddharth Joshi',
      businessName: 'Joshi Digital Hub',
      mobileNumber: '+91 9422011223',
      email: 'siddharth@joshidigital.co.in',
      gstNumber: '27GGGGG6666G1Z1',
      customerType: CustomerType.WHOLESALE,
      address: '55 FC Road, Pune, MH',
      status: CustomerStatus.INACTIVE,
      notes: 'No recent activity in past 6 months.',
      createdById: salesUser.id,
    },
    {
      customerName: 'Kavita Roy',
      businessName: 'Eastern Tech Supplies',
      mobileNumber: '+91 9330011224',
      email: 'kavita@easterntech.com',
      gstNumber: '19HHHHH7777H1Z0',
      customerType: CustomerType.DISTRIBUTOR,
      address: '14 Park Street, Kolkata, WB',
      status: CustomerStatus.ACTIVE,
      notes: 'Large order expected next quarter.',
      createdById: salesUser.id,
    },
    {
      customerName: 'Manish Gupta',
      businessName: 'North Star Retailers',
      mobileNumber: '+91 9811099887',
      email: 'mgupta@northstar.com',
      gstNumber: '03IIIII8888I1Z8',
      customerType: CustomerType.RETAIL,
      address: '88 Sector 17, Chandigarh',
      status: CustomerStatus.LEAD,
      notes: 'Initial meeting completed.',
      followUpDate: new Date(Date.now() + 86400000 * 4),
      createdById: salesUser.id,
    },
    {
      customerName: 'Rohan Deshmukh',
      businessName: 'Apex Networking Corp',
      mobileNumber: '+91 9822334455',
      email: 'rohan@apexnet.in',
      gstNumber: '27JJJJJ9999J1Z6',
      customerType: CustomerType.WHOLESALE,
      address: '202 Hinjewadi Tech Park, Pune, MH',
      status: CustomerStatus.ACTIVE,
      notes: 'Focus on enterprise routers and switches.',
      createdById: adminUser.id,
    },
  ];

  const createdCustomers = [];
  for (const cust of customerData) {
    const created = await prisma.customer.create({ data: cust });
    createdCustomers.push(created);
  }

  console.log('✅ 10 Customers created.');

  // Follow-ups
  await prisma.customerFollowUp.createMany({
    data: [
      {
        customerId: createdCustomers[3].id,
        note: 'Sent product price list via email. Waiting for feedback.',
        followUpDate: new Date(Date.now() - 86400000 * 2),
        createdById: salesUser.id,
      },
      {
        customerId: createdCustomers[3].id,
        note: 'Phone discussion held. Customer interested in 500 units of SKU-EC01.',
        followUpDate: new Date(Date.now() + 86400000 * 2),
        createdById: salesUser.id,
      },
      {
        customerId: createdCustomers[4].id,
        note: 'Initial inquiry received regarding wholesale pricing.',
        followUpDate: new Date(Date.now() - 86400000 * 1),
        createdById: salesUser.id,
      },
    ],
  });

  // 3. Products (15 Items)
  const productData = [
    {
      productName: 'Logitech MX Master 3S Wireless Mouse',
      sku: 'SKU-LOGI-MX3S',
      category: 'Peripherals',
      unitPrice: 89.99,
      currentStock: 120,
      minimumStock: 25,
      warehouseLocation: 'Rack A-12',
    },
    {
      productName: 'Keychron K2 Mechanical Keyboard (RGB)',
      sku: 'SKU-KEY-K2RGB',
      category: 'Peripherals',
      unitPrice: 99.00,
      currentStock: 85,
      minimumStock: 20,
      warehouseLocation: 'Rack A-14',
    },
    {
      productName: 'Dell UltraSharp 27" 4K USB-C Monitor',
      sku: 'SKU-DELL-U2723QE',
      category: 'Monitors',
      unitPrice: 549.99,
      currentStock: 18,
      minimumStock: 10,
      warehouseLocation: 'Zone B-04',
    },
    {
      productName: 'Samsung Odyssey G7 32" Gaming Monitor',
      sku: 'SKU-SAMS-G732',
      category: 'Monitors',
      unitPrice: 699.50,
      currentStock: 8, // Low stock!
      minimumStock: 15,
      warehouseLocation: 'Zone B-06',
    },
    {
      productName: 'Cisco Catalyst 1000 Series 24-Port Switch',
      sku: 'SKU-CISCO-C1000-24P',
      category: 'Networking',
      unitPrice: 420.00,
      currentStock: 30,
      minimumStock: 10,
      warehouseLocation: 'Rack C-01',
    },
    {
      productName: 'Ubiquiti UniFi 6 Pro Access Point',
      sku: 'SKU-UBI-U6PRO',
      category: 'Networking',
      unitPrice: 159.00,
      currentStock: 4, // Low stock!
      minimumStock: 20,
      warehouseLocation: 'Rack C-03',
    },
    {
      productName: 'Anker PowerConf C200 2K Webcam',
      sku: 'SKU-ANKER-C200',
      category: 'Peripherals',
      unitPrice: 69.99,
      currentStock: 200,
      minimumStock: 30,
      warehouseLocation: 'Rack A-05',
    },
    {
      productName: 'Jabra Evolve2 65 Wireless Headset',
      sku: 'SKU-JABRA-EV65',
      category: 'Audio',
      unitPrice: 219.00,
      currentStock: 45,
      minimumStock: 15,
      warehouseLocation: 'Shelf D-02',
    },
    {
      productName: 'Sony WH-1000XM5 ANC Headphones',
      sku: 'SKU-SONY-XM5',
      category: 'Audio',
      unitPrice: 398.00,
      currentStock: 12,
      minimumStock: 10,
      warehouseLocation: 'Shelf D-05',
    },
    {
      productName: 'APC Smart-UPS 1500VA LCD 230V',
      sku: 'SKU-APC-SMT1500',
      category: 'Power Protection',
      unitPrice: 580.00,
      currentStock: 5, // Low stock!
      minimumStock: 8,
      warehouseLocation: 'Heavy Storage Zone E-01',
    },
    {
      productName: 'Samsung T7 Shield 2TB Portable SSD',
      sku: 'SKU-SAMS-T7S2TB',
      category: 'Storage',
      unitPrice: 179.99,
      currentStock: 110,
      minimumStock: 25,
      warehouseLocation: 'Shelf F-08',
    },
    {
      productName: 'Western Digital 14TB Red Pro NAS Hard Drive',
      sku: 'SKU-WD-RED14TB',
      category: 'Storage',
      unitPrice: 310.00,
      currentStock: 40,
      minimumStock: 15,
      warehouseLocation: 'Shelf F-10',
    },
    {
      productName: 'Synology DiskStation DS923+ 4-Bay NAS',
      sku: 'SKU-SYN-DS923P',
      category: 'Storage',
      unitPrice: 599.99,
      currentStock: 14,
      minimumStock: 5,
      warehouseLocation: 'Rack F-12',
    },
    {
      productName: 'Belkin BoostCharge Pro 3-in-1 MagSafe Charger',
      sku: 'SKU-BELK-3IN1',
      category: 'Accessories',
      unitPrice: 149.95,
      currentStock: 75,
      minimumStock: 20,
      warehouseLocation: 'Bin G-03',
    },
    {
      productName: 'Thunderbolt 4 Pro Docking Station 12-in-1',
      sku: 'SKU-TB4-DOCK12',
      category: 'Accessories',
      unitPrice: 249.00,
      currentStock: 3, // Low stock!
      minimumStock: 10,
      warehouseLocation: 'Bin G-09',
    },
  ];

  const createdProducts = [];
  for (const prod of productData) {
    const created = await prisma.product.create({ data: prod });
    createdProducts.push(created);
  }

  console.log('✅ 15 Products created.');

  // 4. Initial Stock Movements
  for (const prod of createdProducts) {
    await prisma.stockMovement.create({
      data: {
        productId: prod.id,
        quantityChanged: prod.currentStock + 20,
        movementType: MovementType.IN,
        reason: 'Initial Inventory Inward Shipment',
        createdById: warehouseUser.id,
      },
    });
  }
  console.log('✅ Stock movements recorded.');

  // 5. Sample Challans & Line Items
  // Challan 1: CONFIRMED
  const challan1 = await prisma.challan.create({
    data: {
      challanNumber: 'CH-2026-0001',
      customerId: createdCustomers[0].id,
      totalQuantity: 15,
      totalAmount: 15 * createdProducts[0].unitPrice + 5 * createdProducts[1].unitPrice,
      status: ChallanStatus.CONFIRMED,
      createdById: salesUser.id,
      items: {
        create: [
          {
            productId: createdProducts[0].id,
            productNameSnapshot: createdProducts[0].productName,
            skuSnapshot: createdProducts[0].sku,
            unitPriceSnapshot: createdProducts[0].unitPrice,
            quantity: 15,
            totalPrice: 15 * createdProducts[0].unitPrice,
          },
          {
            productId: createdProducts[1].id,
            productNameSnapshot: createdProducts[1].productName,
            skuSnapshot: createdProducts[1].sku,
            unitPriceSnapshot: createdProducts[1].unitPrice,
            quantity: 5,
            totalPrice: 5 * createdProducts[1].unitPrice,
          },
        ],
      },
    },
  });

  // Outward stock movements for confirmed challan 1
  await prisma.stockMovement.create({
    data: {
      productId: createdProducts[0].id,
      quantityChanged: 15,
      movementType: MovementType.OUT,
      reason: `Challan #${challan1.challanNumber} Dispatch`,
      createdById: warehouseUser.id,
    },
  });

  // Challan 2: DRAFT
  await prisma.challan.create({
    data: {
      challanNumber: 'CH-2026-0002',
      customerId: createdCustomers[1].id,
      totalQuantity: 2,
      totalAmount: 2 * createdProducts[2].unitPrice,
      status: ChallanStatus.DRAFT,
      createdById: salesUser.id,
      items: {
        create: [
          {
            productId: createdProducts[2].id,
            productNameSnapshot: createdProducts[2].productName,
            skuSnapshot: createdProducts[2].sku,
            unitPriceSnapshot: createdProducts[2].unitPrice,
            quantity: 2,
            totalPrice: 2 * createdProducts[2].unitPrice,
          },
        ],
      },
    },
  });

  // Challan 3: DRAFT
  await prisma.challan.create({
    data: {
      challanNumber: 'CH-2026-0003',
      customerId: createdCustomers[2].id,
      totalQuantity: 10,
      totalAmount: 10 * createdProducts[10].unitPrice,
      status: ChallanStatus.DRAFT,
      createdById: salesUser.id,
      items: {
        create: [
          {
            productId: createdProducts[10].id,
            productNameSnapshot: createdProducts[10].productName,
            skuSnapshot: createdProducts[10].sku,
            unitPriceSnapshot: createdProducts[10].unitPrice,
            quantity: 10,
            totalPrice: 10 * createdProducts[10].unitPrice,
          },
        ],
      },
    },
  });

  console.log('✅ Sample Challans created.');

  console.log('\n🚀 SEED COMPLETE!');
  console.log('----------------------------------------------------');
  console.log('Demo Credentials:');
  console.log('  Admin:     admin@example.com     / Admin@123');
  console.log('  Sales:     sales@example.com     / Sales@123');
  console.log('  Warehouse: warehouse@example.com / Warehouse@123');
  console.log('  Accounts:  accounts@example.com  / Accounts@123');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
