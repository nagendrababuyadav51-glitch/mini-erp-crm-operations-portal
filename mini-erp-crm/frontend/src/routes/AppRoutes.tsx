import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/LoginPage';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedLayout } from './ProtectedLayout';

import { DashboardPage } from '../pages/DashboardPage';
import { CustomersPage } from '../pages/CustomersPage';
import { CustomerDetailPage } from '../pages/CustomerDetailPage';
import { ProductsPage } from '../pages/ProductsPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { InventoryPage } from '../pages/InventoryPage';
import { ChallansPage } from '../pages/ChallansPage';
import { CreateChallanPage } from '../pages/CreateChallanPage';
import { ChallanDetailPage } from '../pages/ChallanDetailPage';
import { ProfilePage } from '../pages/ProfilePage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Route */}
      <Route path="/login" element={<LoginPage />} />

      {/* Protected Admin Routes */}
      <Route element={<ProtectedLayout />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Customers */}
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/new" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerDetailPage />} />
          <Route path="/customers/:id/edit" element={<CustomersPage />} />

          {/* Products */}
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/products/:id/edit" element={<ProductsPage />} />

          {/* Inventory & Stock */}
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/stock-movements" element={<InventoryPage />} />

          {/* Sales Challans */}
          <Route path="/challans" element={<ChallansPage />} />
          <Route path="/challans/new" element={<CreateChallanPage />} />
          <Route path="/challans/:id" element={<ChallanDetailPage />} />

          {/* User Profile */}
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
