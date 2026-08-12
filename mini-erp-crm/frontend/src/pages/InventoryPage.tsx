import React, { useEffect, useState, useCallback } from 'react';
import { stockService } from '../services/stock.service';
import { StockMovement, Pagination as PaginationType } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Pagination } from '../components/common/Pagination';
import { StockMovementModal } from './StockMovementModal';
import { ArrowRightLeft, Plus, ArrowUpRight, ArrowDownRight, Clock } from 'lucide-react';

export const InventoryPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchMovements = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      try {
        const response = await stockService.getStockMovements({ page, limit: 10 });
        setMovements(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err: any) {
        showToast(err.message || 'Failed to load stock movements', 'error');
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchMovements(1);
  }, [fetchMovements]);

  const canLogMovement = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Inventory & Stock Movements
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track inward shipments, sales outward dispatches, and warehouse stock audits.
          </p>
        </div>
        {canLogMovement && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Log Manual Stock Movement</span>
          </button>
        )}
      </div>

      {/* Movements Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : movements.length === 0 ? (
          <div className="p-12 text-center">
            <ArrowRightLeft className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">No Stock Movements Logged</h3>
            <p className="text-xs text-slate-400 mt-1">Stock movements will appear here when inventory is updated.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Timestamp</th>
                  <th className="py-3.5 px-4">Product & SKU</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Quantity</th>
                  <th className="py-3.5 px-4">Reason / Notes</th>
                  <th className="py-3.5 px-6">Logged By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {movements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      <div className="flex items-center space-x-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{new Date(m.createdAt).toLocaleString()}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-800">{m.product?.productName}</p>
                      <span className="text-[11px] font-mono text-indigo-600 font-semibold">
                        {m.product?.sku}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={m.movementType} />
                    </td>
                    <td className="py-4 px-4 font-extrabold text-sm">
                      <span
                        className={`inline-flex items-center ${
                          m.movementType === 'IN' ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {m.movementType === 'IN' ? (
                          <ArrowDownRight className="w-4 h-4 mr-1" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 mr-1" />
                        )}
                        {m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged} units
                      </span>
                    </td>
                    <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                      {m.reason}
                    </td>
                    <td className="py-4 px-6 text-slate-600 font-medium">
                      {m.createdBy?.name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchMovements(p)} />
      </div>

      {/* Stock Movement Modal */}
      <StockMovementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchMovements(pagination.page)}
      />
    </div>
  );
};
