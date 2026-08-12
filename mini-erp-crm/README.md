# Mini ERP + CRM Operations Portal

A complete, production-ready Full Stack Developer Case Study project designed for wholesale and distribution internal operations. The application enables Admin, Sales, Warehouse, and Accounts teams to manage customer CRM, product catalogs, stock movements with atomic transactional safeguards, and end-to-end sales challan order fulfillment workflows.

---

## Overview

The **Mini ERP + CRM Operations Portal** is an enterprise-grade web application built to streamline operations for distribution businesses. It addresses core operational challenges:
- **CRM & Accounts**: Track B2B leads, wholesale accounts, distributor tiers, and follow-up notes.
- **Inventory & Logistics**: Maintain real-time stock levels, warehouse rack locations, and audit logs for inward and outward stock movements.
- **Sales Fulfillment**: Generate draft sales challans with frozen product snapshots, and confirm dispatches with ACID transactional inventory reservation.
- **Role-Based Security**: Strict JWT authentication with granular Role-Based Access Control (RBAC) across 4 roles (`ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`).

---

## Features

- 🔒 **Authentication & RBAC**: JWT token authentication with bcrypt password hashing and role-based endpoint protection.
- 👥 **Customer CRM Module**: Search, filter by tier/status, server-side pagination, profile details, and interactive follow-up history timelines.
- 📦 **Inventory & Stock Management**: Real-time stock tracking, minimum stock warning alerts, live stock preview on manual movements, and historical movement logs.
- 📜 **Sales Challan Workflow**:
  - Multi-item order creation with automatic snapshot of product names, SKUs, and unit prices.
  - Draft state editing without altering stock.
  - Transactional confirmation (`prisma.$transaction`) enforcing stock availability checks across all line items and logging outward movements atomically.
- 📊 **Executive Dashboard**: KPI summary cards, Recharts visual analytics (pipeline distribution, stock health), and recent activity feed.
- 🐳 **DevOps & Docker Ready**: Containerized local environment with Docker Compose for PostgreSQL, Node.js API, and Nginx React frontend.

---

## Tech Stack

### Backend
- **Runtime**: Node.js & TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma ORM
- **Validation**: Zod & express-validator
- **Security**: JWT (`jsonwebtoken`), bcryptjs, Helmet, CORS, express-rate-limit
- **Testing**: Jest & Supertest

### Frontend
- **Framework**: React 18 & TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS & Headless UI patterns
- **Data Fetching**: Axios with request/response interceptors
- **Icons & Charts**: Lucide React & Recharts

### DevOps & Infrastructure
- Docker & Docker Compose
- Nginx (Production reverse proxy)
- Prepared for AWS Deployment (S3, CloudFront, EC2, RDS PostgreSQL)

---

## Architecture

```
                       ┌──────────────────────────────────────┐
                       │           React + Vite App           │
                       │   (Tailwind CSS, React Router v6)    │
                       └──────────────────┬───────────────────┘
                                          │  REST API Calls (Axios + JWT)
                                          ▼
                       ┌──────────────────────────────────────┐
                       │           Express.js API             │
                       │   (Controllers, Services, Routers)   │
                       └──────────────────┬───────────────────┘
                                          │  Prisma Client (ACID Transactions)
                                          ▼
                       ┌──────────────────────────────────────┐
                       │        PostgreSQL Database           │
                       │ (Users, Customers, Products, Stock,  │
                       │       Challans, Snapshots)           │
                       └──────────────────────────────────────┘
```

```
mini-erp-crm/
├── backend/
│   ├── src/
│   │   ├── config/          # Database & Environment variables
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Auth, RBAC, Validation, Error Handling
│   │   ├── routes/          # Express Routers
│   │   ├── services/        # Core Business Logic & Transactions
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── utils/           # JWT, Bcrypt, Helpers
│   │   ├── types/           # TS Interfaces
│   │   ├── app.ts           # Express Application configuration
│   │   └── server.ts        # Server entrypoint
│   ├── prisma/
│   │   ├── schema.prisma    # PostgreSQL Prisma Schema
│   │   └── seed.ts          # Comprehensive Demo Seed Script
│   ├── tests/               # Jest Integration Tests
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Badges, Modals, Tables, Skeletons, Notifications
│   │   ├── pages/           # Dashboard, Customers, Products, Inventory, Challans, Profile
│   │   ├── layouts/         # AdminLayout with responsive Sidebar & Topbar
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── services/        # Axios API Client & Modules
│   │   ├── routes/          # Protected & Role-restricted routes
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── .env.example
├── docker-compose.yml
└── README.md
```

---

## Database Schema

```prisma
enum Role {
  ADMIN
  SALES
  WAREHOUSE
  ACCOUNTS
}

enum CustomerType {
  RETAIL
  WHOLESALE
  DISTRIBUTOR
}

enum CustomerStatus {
  LEAD
  ACTIVE
  INACTIVE
}

enum MovementType {
  IN
  OUT
}

enum ChallanStatus {
  DRAFT
  CONFIRMED
  CANCELLED
}

model User {
  id             String             @id @default(uuid())
  email          String             @unique
  password       String
  name           String
  role           Role               @default(SALES)
  customers      Customer[]
  followUps      CustomerFollowUp[]
  stockMovements StockMovement[]
  challans       Challan[]
  createdAt      DateTime           @default(now())
  updatedAt      DateTime           @updatedAt
}

model Customer {
  id           String             @id @default(uuid())
  customerName String
  mobileNumber String
  email        String?
  businessName String
  gstNumber    String?
  customerType CustomerType       @default(WHOLESALE)
  address      String
  status       CustomerStatus     @default(LEAD)
  followUpDate DateTime?
  notes        String?
  createdById  String
  createdBy    User               @relation(fields: [createdById], references: [id])
  followUps    CustomerFollowUp[]
  challans     Challan[]
  createdAt    DateTime           @default(now())
  updatedAt    DateTime           @updatedAt
}

model CustomerFollowUp {
  id           String   @id @default(uuid())
  customerId   String
  customer     Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  note         String
  followUpDate DateTime
  createdById  String
  createdBy    User     @relation(fields: [createdById], references: [id])
  createdAt    DateTime @default(now())
}

model Product {
  id                String          @id @default(uuid())
  productName       String
  sku               String          @unique
  category          String
  unitPrice         Float
  currentStock      Int             @default(0)
  minimumStock      Int             @default(0)
  warehouseLocation String
  stockMovements    StockMovement[]
  challanItems      ChallanItem[]
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt
}

model StockMovement {
  id              String       @id @default(uuid())
  productId       String
  product         Product      @relation(fields: [productId], references: [id], onDelete: Cascade)
  quantityChanged Int
  movementType    MovementType
  reason          String
  createdById     String
  createdBy       User         @relation(fields: [createdById], references: [id])
  createdAt       DateTime     @default(now())
}

model Challan {
  id            String        @id @default(uuid())
  challanNumber String        @unique
  customerId    String
  customer      Customer      @relation(fields: [customerId], references: [id])
  totalQuantity Int           @default(0)
  totalAmount   Float         @default(0)
  status        ChallanStatus @default(DRAFT)
  createdById   String
  createdBy     User          @relation(fields: [createdById], references: [id])
  items         ChallanItem[]
  createdAt     DateTime      @default(now())
  updatedAt     DateTime      @updatedAt
}

model ChallanItem {
  id                  String   @id @default(uuid())
  challanId           String
  challan             Challan  @relation(fields: [challanId], references: [id], onDelete: Cascade)
  productId           String
  product             Product  @relation(fields: [productId], references: [id])
  productNameSnapshot String
  skuSnapshot         String
  unitPriceSnapshot   Float
  quantity            Int
  totalPrice          Float
  createdAt           DateTime @default(now())
}
```

---

## Authentication & Roles

Authentication is handled via JWT tokens passed in the `Authorization: Bearer <token>` header.

### Permissions Matrix
- **ADMIN**: Full system access across all modules.
- **SALES**: Manage Customers, log Follow-ups, view Products, create/confirm Sales Challans, view Dashboard.
- **WAREHOUSE**: Manage Product Catalog, log Inward/Outward Stock Movements, view & confirm Challan dispatches.
- **ACCOUNTS**: View Customer accounts, view Challans & financial inventory valuation, access financial dashboard metrics.

---

## Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://erp_user:erp_password@localhost:5432/erp_crm?schema=public"
JWT_SECRET="super-secret-jwt-key-minierp-2026"
JWT_EXPIRES_IN="1d"
FRONTEND_URL="http://localhost:3000"
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Local Setup (Non-Docker)

### 1. Prerequisites
- Node.js (v18+ or v20+)
- PostgreSQL installed and running locally

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env

# Generate Prisma Client & Push Database Schema
npm run prisma:generate
npm run prisma:db-push

# Seed Demo Data
npm run prisma:seed

# Start Development Server
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
cp .env.example .env

# Start Frontend Vite Server
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Docker Setup

Run the entire application (PostgreSQL DB, Express Backend, Nginx Frontend) with a single command:

```bash
docker compose up --build
```

Access Points:
- **Frontend App**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000/api`
- **Health Check**: `http://localhost:5000/health`

---

## Seed Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin@123` |
| **Sales** | `sales@example.com` | `Sales@123` |
| **Warehouse** | `warehouse@example.com` | `Warehouse@123` |
| **Accounts** | `accounts@example.com` | `Accounts@123` |

Executing `npm run prisma:seed` creates:
- 4 Demo accounts with hashed passwords
- 10 Customer records with addresses & GST numbers
- 15 Detailed products with SKUs and warehouse rack locations
- Initial inward stock movements
- Sample follow-up timeline notes
- Draft and Confirmed sales challans

---

## Running Backend Tests

Run the automated Jest unit and integration test suite:

```bash
cd backend
npm test
```

Tests verify:
1. User Authentication & Login
2. Unauthorized endpoint protection
3. Customer creation
4. Product creation
5. Stock IN calculations
6. Stock OUT calculations
7. **Negative stock prevention** (rejects with HTTP 400 `"Insufficient stock for product"`)
8. Draft Sales Challan generation without altering inventory
9. Transactional Sales Challan confirmation & automatic stock deduction
10. Rejection of duplicate confirmations on confirmed challans
11. Role-based access control (RBAC) enforcement

---

## API Documentation

### Auth
- `POST /api/auth/login` — Authenticate user & return JWT token
- `GET /api/auth/me` — Return current logged in user profile

### Customers & CRM
- `GET /api/customers?page=1&limit=10&search=abc&status=ACTIVE&customerType=WHOLESALE` — List paginated customers
- `GET /api/customers/:id` — Get customer details with follow-up history
- `POST /api/customers` — Create customer
- `PUT /api/customers/:id` — Update customer details
- `DELETE /api/customers/:id` — Delete customer (Admin only)
- `GET /api/customers/:id/followups` — Get follow-up timeline notes
- `POST /api/customers/:id/followups` — Record follow-up note

### Products & Catalog
- `GET /api/products?page=1&limit=10&search=sku&lowStock=true` — List products
- `GET /api/products/:id` — Get product detail
- `POST /api/products` — Create product
- `PUT /api/products/:id` — Update product details

### Stock Movements
- `GET /api/stock-movements?page=1&limit=10` — List stock movement log
- `POST /api/stock-movements` — Record manual IN/OUT stock movement
- `GET /api/products/:id/stock-movements` — Get itemized stock movement history

### Sales Challans
- `GET /api/challans?page=1&limit=10&status=DRAFT` — List sales challans
- `GET /api/challans/:id` — Get printable sales challan with snapshot data
- `POST /api/challans` — Create draft sales challan
- `PUT /api/challans/:id` — Update draft sales challan
- `POST /api/challans/:id/confirm` — Confirm challan & deduct stock inside DB transaction
- `POST /api/challans/:id/cancel` — Cancel draft sales challan

### Dashboard
- `GET /api/dashboard/stats` — Metrics cards & chart data
- `GET /api/dashboard/recent-activity` — Audit log of recent movements & follow-ups

---

## Business Rules

1. **Snapshot Data Integrity**: Challan line items store `productNameSnapshot`, `skuSnapshot`, and `unitPriceSnapshot`. Changing product price or name in the catalog later does not modify historical challans.
2. **Atomic Inventory Confirmation**: Confirming a Sales Challan checks every line item stock. If any product stock is less than requested, the entire operation is rolled back with HTTP 400 and detailed error message.
3. **No Negative Stock**: Manual stock OUT movements or challan confirmations that would result in negative current stock are blocked at API level.

---

## AWS Deployment Guide

### 1. Database: AWS RDS PostgreSQL
- Create PostgreSQL RDS Instance (Multi-AZ optional for production).
- Set Security Group to allow inbound traffic on port `5432` from EC2 Instance Security Group.
- Note the Endpoint, DB Name, User, and Password.

### 2. Backend: AWS EC2 Instance
- Launch Ubuntu 22.04 LTS EC2 instance.
- Configure Security Group: Allow HTTP (80), HTTPS (443), and custom TCP (5000).
- SSH into EC2 and install Node.js 20, Git, and PM2:
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs git
  sudo npm install -g pm2
  ```
- Clone Repository & Setup Environment:
  ```bash
  git clone https://github.com/your-username/mini-erp-crm.git
  cd mini-erp-crm/backend
  cp .env.example .env
  # Update .env with AWS RDS DATABASE_URL and JWT_SECRET
  npm install
  npm run build
  npm run prisma:deploy
  npm run prisma:seed
  pm2 start dist/server.js --name "erp-backend"
  pm2 save
  ```

### 3. Frontend: AWS S3 + CloudFront
- Build production bundle:
  ```bash
  cd frontend
  VITE_API_URL=https://api.yourdomain.com/api npm run build
  ```
- Create S3 Bucket and enable Static Website Hosting.
- Upload contents of `dist/` directory to S3.
- Create CloudFront Distribution pointing to S3 origin with SSL (AWS Certificate Manager).
- Set up route fallback for SPA SPA routing (`/index.html`).

---

## Screenshots

- **Executive Dashboard**: KPI Cards, Recharts Distribution, Recent Activity
- **Customer CRM**: Paginated accounts table, tier filters, follow-up timeline
- **Product Catalog**: Inventory health, SKU lookup, low stock alerts
- **Sales Challans**: Multi-item wizard, snapshot prices, printable invoice view

---

## Future Improvements

- PDF invoice generator export for sales challans
- Multi-warehouse inventory location transfers
- Automated email alerts for low-stock products to procurement managers
- Customer portal for online order placements

---

## Author

Full Stack Engineering Team — Built as a production-grade 48-hour Case Study.
