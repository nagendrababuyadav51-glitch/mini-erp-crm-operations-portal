import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboard.service';
import { DashboardStats } from '../types';
import { useAuth } from '../context/AuthContext';
import { CardSkeleton } from '../components/common/Skeleton';
import { Link } from 'react-router-dom';
import {
  Users,
  Package,
  AlertTriangle,
  FileSpreadsheet,
  TrendingUp,
  Clock,
  ArrowRight,
  PlusCircle,
  PackagePlus,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load dashboard stats', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  if (isLoading || !stats) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-extrabold text-slate-800">Dashboard Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const { cards, charts, recentActivity } = stats;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border border-slate-800">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-medium mb-3">
            <span>Operations Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Logged in as <span className="font-semibold text-indigo-400">{user?.role}</span>. Here is the operational overview of inventory, customers, and active challans.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap gap-2">
          {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
            <Link
              to="/challans/new"
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Sales Challan</span>
            </Link>
          )}
          {(user?.role === 'ADMIN' || user?.role === 'WAREHOUSE') && (
            <Link
              to="/inventory"
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs rounded-xl border border-slate-700 transition"
            >
              <PackagePlus className="w-4 h-4" />
              <span>Log Stock Movement</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Customers */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Customers
            </span>
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900">{cards.totalCustomers}</span>
            <span className="text-xs font-semibold text-emerald-600 flex items-center">
              {cards.activeCustomers} Active
            </span>
          </div>
        </div>

        {/* Card 2: Total Products */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Products
            </span>
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900">{cards.totalProducts}</span>
            <span className={`text-xs font-semibold ${cards.lowStockProducts > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
              {cards.lowStockProducts} Low Stock
            </span>
          </div>
        </div>

        {/* Card 3: Total Stock Value */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Stock Valuation
            </span>
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-slate-900">
              ${cards.totalStockValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Card 4: Challans Overview */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Confirmed Challans
            </span>
            <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-slate-900">{cards.confirmedChallans}</span>
            <span className="text-xs font-semibold text-amber-600">
              {cards.draftChallans} Drafts Pending
            </span>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Status Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-indigo-600" />
            Customer Pipeline Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.customerStatus}>
                <XAxis dataKey="status" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory Status Pie Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h3 className="text-base font-bold text-slate-800 mb-4 flex items-center">
            <AlertTriangle className="w-4 h-4 mr-2 text-amber-500" />
            Inventory Stock Health
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.inventoryStatus}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="status"
                  label
                >
                  {charts.inventoryStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Activity Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Stock Movements */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-800">Recent Stock Movements</h3>
            <Link to="/inventory" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center">
              View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivity.stockMovements.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No stock movements recorded yet.</p>
            ) : (
              recentActivity.stockMovements.map((sm) => (
                <div
                  key={sm.id}
                  className="flex items-center justify-between p-3 bg-slate-50/80 rounded-xl border border-slate-100"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-lg ${
                        sm.movementType === 'IN'
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-rose-50 text-rose-600'
                      }`}
                    >
                      {sm.movementType === 'IN' ? (
                        <ArrowDownRight className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">{sm.product?.productName}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-xs">{sm.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`text-xs font-bold ${
                        sm.movementType === 'IN' ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {sm.movementType === 'IN' ? '+' : '-'}{sm.quantityChanged} units
                    </span>
                    <p className="text-[10px] text-slate-400">
                      {new Date(sm.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent CRM Follow Ups */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-800">Recent CRM Follow-Up Notes</h3>
            <Link to="/customers" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center">
              View Customers <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivity.followUps.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No follow-ups recorded yet.</p>
            ) : (
              recentActivity.followUps.map((fu) => (
                <div
                  key={fu.id}
                  className="p-3 bg-slate-50/80 rounded-xl border border-slate-100 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      {fu.customer?.businessName} ({fu.customer?.customerName})
                    </span>
                    <span className="text-[10px] text-slate-400 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {new Date(fu.followUpDate).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 italic">"{fu.note}"</p>
                  <p className="text-[10px] text-slate-400">Logged by {fu.createdBy?.name}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
