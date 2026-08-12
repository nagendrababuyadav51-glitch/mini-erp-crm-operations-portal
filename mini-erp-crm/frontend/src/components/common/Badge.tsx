import React from 'react';
import { CustomerStatus, CustomerType, ChallanStatus, Role } from '../../types';

interface BadgeProps {
  variant?: CustomerStatus | CustomerType | ChallanStatus | Role | 'LOW_STOCK' | 'NORMAL_STOCK' | 'IN' | 'OUT';
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ variant, children }) => {
  const label = children || variant;

  let colorClasses = 'bg-slate-100 text-slate-800 border-slate-200';

  switch (variant) {
    // Customer Statuses
    case 'LEAD':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200/60';
      break;
    case 'ACTIVE':
    case 'CONFIRMED':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      break;
    case 'INACTIVE':
    case 'CANCELLED':
      colorClasses = 'bg-slate-100 text-slate-600 border-slate-200';
      break;

    // Challan
    case 'DRAFT':
      colorClasses = 'bg-blue-50 text-blue-700 border-blue-200/60';
      break;

    // Stock
    case 'LOW_STOCK':
    case 'OUT':
      colorClasses = 'bg-rose-50 text-rose-700 border-rose-200/60';
      break;
    case 'NORMAL_STOCK':
    case 'IN':
      colorClasses = 'bg-teal-50 text-teal-700 border-teal-200/60';
      break;

    // Roles
    case 'ADMIN':
      colorClasses = 'bg-purple-50 text-purple-700 border-purple-200/60';
      break;
    case 'SALES':
      colorClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
      break;
    case 'WAREHOUSE':
      colorClasses = 'bg-sky-50 text-sky-700 border-sky-200/60';
      break;
    case 'ACCOUNTS':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200/60';
      break;

    // Types
    case 'DISTRIBUTOR':
      colorClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
      break;
    case 'WHOLESALE':
      colorClasses = 'bg-sky-50 text-sky-700 border-sky-200/60';
      break;
    case 'RETAIL':
      colorClasses = 'bg-violet-50 text-violet-700 border-violet-200/60';
      break;
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClasses}`}
    >
      {label}
    </span>
  );
};
