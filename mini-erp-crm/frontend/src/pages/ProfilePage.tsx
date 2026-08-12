import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/common/Badge';
import { UserCheck, ShieldCheck, Mail, Calendar, CheckCircle2 } from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  const getRolePermissions = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return [
          'Full CRUD access to Customers, Products, Stock, and Challans',
          'Database management & user administration',
          'Execute stock movement inward/outward overrides',
          'Full operational dashboard analytics & reporting',
        ];
      case 'SALES':
        return [
          'Customer CRM management (Add, Edit, Follow-ups)',
          'Create & manage Sales Challans (Draft & Confirm)',
          'View product catalog & stock availability',
          'Access sales pipeline dashboard metrics',
        ];
      case 'WAREHOUSE':
        return [
          'Manage Product Catalog & inventory locations',
          'Log Inward & Outward Stock Movements',
          'Monitor low stock thresholds & warehouse racks',
          'View & Confirm Sales Challan dispatches',
        ];
      case 'ACCOUNTS':
        return [
          'View Customer accounts & GST records',
          'View Sales Challans & total invoice amounts',
          'Track financial valuation of current inventory',
          'Access accounting dashboard summaries',
        ];
      default:
        return [];
    }
  };

  const permissions = getRolePermissions(user?.role);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">User Account Profile</h1>
        <p className="text-xs text-slate-500 mt-1">
          System role assignment and active security permissions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card */}
        <div className="md:col-span-1 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-center">
          <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <UserCheck className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <div className="pt-2">
            <Badge variant={user?.role} />
          </div>
        </div>

        {/* Permissions & Scope Card */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-800 flex items-center border-b border-slate-100 pb-3">
            <ShieldCheck className="w-5 h-5 mr-2 text-indigo-600" />
            Role Capabilities & Access Control ({user?.role})
          </h3>

          <ul className="space-y-3">
            {permissions.map((perm, idx) => (
              <li key={idx} className="flex items-start space-x-3 text-xs text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>{perm}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
