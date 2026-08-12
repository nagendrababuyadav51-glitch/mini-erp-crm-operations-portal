import React, { useEffect, useState, useCallback } from 'react';
import { challanService } from '../services/challan.service';
import { Challan, Pagination as PaginationType, ChallanStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Pagination } from '../components/common/Pagination';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, FileSpreadsheet, CheckCircle, XCircle } from 'lucide-react';
import { ConfirmationModal } from '../components/common/ConfirmationModal';

export const ChallansPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [challans, setChallans] = useState<Challan[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Confirmation Modal for quick action
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [targetChallan, setTargetChallan] = useState<Challan | null>(null);
  const [actionType, setActionType] = useState<'CONFIRM' | 'CANCEL'>('CONFIRM');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchChallans = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      try {
        const response = await challanService.getChallans({
          page,
          limit: 10,
          search,
          status: statusFilter,
        });
        setChallans(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err: any) {
        showToast(err.message || 'Failed to load sales challans', 'error');
      } finally {
        setIsLoading(false);
      }
    },
    [search, statusFilter, showToast]
  );

  useEffect(() => {
    fetchChallans(1);
  }, [fetchChallans]);

  const handleActionClick = (challan: Challan, type: 'CONFIRM' | 'CANCEL') => {
    setTargetChallan(challan);
    setActionType(type);
    setConfirmModalOpen(true);
  };

  const executeStatusChange = async () => {
    if (!targetChallan) return;
    setIsProcessing(true);
    try {
      if (actionType === 'CONFIRM') {
        await challanService.confirmChallan(targetChallan.id);
        showToast(`Sales Challan #${targetChallan.challanNumber} confirmed and stock updated`, 'success');
      } else {
        await challanService.cancelChallan(targetChallan.id);
        showToast(`Sales Challan #${targetChallan.challanNumber} cancelled`, 'info');
      }
      setConfirmModalOpen(false);
      setTargetChallan(null);
      fetchChallans(pagination.page);
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const canCreate = user?.role === 'ADMIN' || user?.role === 'SALES';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Sales Challans</h1>
          <p className="text-xs text-slate-500 mt-1">
            Generate draft challans, view product snapshots, and confirm delivery orders with atomic stock reservation.
          </p>
        </div>
        {canCreate && (
          <Link
            to="/challans/new"
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Sales Challan</span>
          </Link>
        )}
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by challan # or customer..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          {['', 'DRAFT', 'CONFIRMED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition ${
                statusFilter === st
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st === '' ? 'All Statuses' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Challans Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : challans.length === 0 ? (
          <div className="p-12 text-center">
            <FileSpreadsheet className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">No Sales Challans Found</h3>
            <p className="text-xs text-slate-400 mt-1">Create a new challan draft to begin order fulfillment.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Challan Number</th>
                  <th className="py-3.5 px-4">Customer Account</th>
                  <th className="py-3.5 px-4">Items / Qty</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {challans.map((ch) => (
                  <tr key={ch.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <Link
                        to={`/challans/${ch.id}`}
                        className="font-bold text-indigo-600 font-mono text-sm hover:underline"
                      >
                        {ch.challanNumber}
                      </Link>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-800">{ch.customer?.businessName}</p>
                      <p className="text-[11px] text-slate-500">{ch.customer?.customerName}</p>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-700">
                      {ch.totalQuantity} units ({ch._count?.items || ch.items?.length || 0} SKUs)
                    </td>
                    <td className="py-4 px-4 font-extrabold text-slate-900">
                      ${ch.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={ch.status} />
                    </td>
                    <td className="py-4 px-4 text-slate-500">
                      {new Date(ch.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <Link
                        to={`/challans/${ch.id}`}
                        title="View Challan Details"
                        className="inline-flex p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      {ch.status === 'DRAFT' && (user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'WAREHOUSE') && (
                        <button
                          onClick={() => handleActionClick(ch, 'CONFIRM')}
                          title="Confirm & Reduce Inventory Stock"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}

                      {ch.status === 'DRAFT' && (user?.role === 'ADMIN' || user?.role === 'SALES') && (
                        <button
                          onClick={() => handleActionClick(ch, 'CANCEL')}
                          title="Cancel Challan"
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchChallans(p)} />
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={executeStatusChange}
        title={actionType === 'CONFIRM' ? 'Confirm Sales Challan' : 'Cancel Sales Challan'}
        message={
          actionType === 'CONFIRM'
            ? `Confirming Challan #${targetChallan?.challanNumber} will validate stock and deduct inventory stock inside a single database transaction. Proceed?`
            : `Are you sure you want to cancel Challan #${targetChallan?.challanNumber}?`
        }
        confirmText={actionType === 'CONFIRM' ? 'Confirm & Deduct Stock' : 'Cancel Challan'}
        confirmVariant={actionType === 'CONFIRM' ? 'success' : 'danger'}
        isLoading={isProcessing}
      />
    </div>
  );
};
