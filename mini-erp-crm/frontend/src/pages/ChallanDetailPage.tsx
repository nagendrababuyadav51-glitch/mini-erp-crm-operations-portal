import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { challanService } from '../services/challan.service';
import { Challan } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import {
  ArrowLeft,
  Printer,
  CheckCircle,
  XCircle,
  Building,
  Calendar,
  UserCheck,
  FileSpreadsheet,
} from 'lucide-react';

export const ChallanDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [challan, setChallan] = useState<Challan | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modal
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [actionType, setActionType] = useState<'CONFIRM' | 'CANCEL'>('CONFIRM');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchChallanDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await challanService.getChallanById(id);
      setChallan(data);
    } catch (err: any) {
      showToast(err.message || 'Failed to load sales challan details', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchChallanDetail();
  }, [fetchChallanDetail]);

  const handleAction = (type: 'CONFIRM' | 'CANCEL') => {
    setActionType(type);
    setConfirmModalOpen(true);
  };

  const executeAction = async () => {
    if (!id) return;
    setIsProcessing(true);
    try {
      if (actionType === 'CONFIRM') {
        await challanService.confirmChallan(id);
        showToast('Sales Challan confirmed and inventory stock deducted', 'success');
      } else {
        await challanService.cancelChallan(id);
        showToast('Sales Challan cancelled', 'info');
      }
      setConfirmModalOpen(false);
      fetchChallanDetail();
    } catch (err: any) {
      showToast(err.message || 'Action failed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <TableSkeleton rows={4} cols={4} />;
  }

  if (!challan) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold text-slate-700">Challan Not Found</h2>
        <Link to="/challans" className="text-xs font-semibold text-indigo-600 mt-2 inline-block">
          Back to Sales Challans List
        </Link>
      </div>
    );
  }

  const isDraft = challan.status === 'DRAFT';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Non-printable action header */}
      <div className="print:hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          to="/challans"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Challans
        </Link>

        <div className="flex items-center space-x-3">
          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition"
          >
            <Printer className="w-4 h-4" />
            <span>Print Challan</span>
          </button>

          {isDraft && (user?.role === 'ADMIN' || user?.role === 'SALES' || user?.role === 'WAREHOUSE') && (
            <button
              onClick={() => handleAction('CONFIRM')}
              className="inline-flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md transition"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Confirm & Deduct Stock</span>
            </button>
          )}

          {isDraft && (user?.role === 'ADMIN' || user?.role === 'SALES') && (
            <button
              onClick={() => handleAction('CANCEL')}
              className="inline-flex items-center space-x-1.5 px-3 py-2 bg-rose-50 text-rose-600 hover:bg-rose-100 font-semibold text-xs rounded-xl transition"
            >
              <XCircle className="w-4 h-4" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      </div>

      {/* Official Printable Challan Document Card */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-lg space-y-8">
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between border-b border-slate-200 pb-6 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-indigo-600 text-white rounded-xl">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
                  OFFICIAL SALES CHALLAN
                </h2>
                <p className="text-xs text-slate-500 font-mono">Document #{challan.challanNumber}</p>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <Badge variant={challan.status} />
            <p className="text-xs text-slate-500">
              Generated: {new Date(challan.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Customer & Billing Metadata Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Deliver To / Customer Account:
            </span>
            <p className="text-base font-extrabold text-slate-800">{challan.customer?.businessName}</p>
            <p className="text-xs text-slate-600">Attn: {challan.customer?.customerName}</p>
            <p className="text-xs text-slate-600 leading-relaxed mt-1">{challan.customer?.address}</p>
            <p className="text-xs text-slate-600 mt-1">Mobile: {challan.customer?.mobileNumber}</p>
            {challan.customer?.gstNumber && (
              <p className="text-xs font-mono text-slate-500 mt-0.5">GST: {challan.customer?.gstNumber}</p>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Dispatch Details:
            </span>
            <div className="flex justify-between border-b border-slate-200/60 pb-1">
              <span className="text-slate-500">Sales Representative:</span>
              <span className="font-semibold text-slate-800">{challan.createdBy?.name}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200/60 pb-1">
              <span className="text-slate-500">Total Line Items:</span>
              <span className="font-semibold text-slate-800">{challan.items.length} SKUs</span>
            </div>
            <div className="flex justify-between border-b border-slate-200/60 pb-1">
              <span className="text-slate-500">Total Quantity:</span>
              <span className="font-extrabold text-slate-900">{challan.totalQuantity} units</span>
            </div>
          </div>
        </div>

        {/* Line Items Table with Historical Snapshots */}
        <div>
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
            Itemized Snapshot Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th className="py-3 px-4">SKU Code</th>
                  <th className="py-3 px-4">Product Name Snapshot</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-center">Qty</th>
                  <th className="py-3 px-4 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {challan.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600">
                      {item.skuSnapshot}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {item.productNameSnapshot}
                    </td>
                    <td className="py-3.5 px-4 text-right font-medium text-slate-700">
                      ${item.unitPriceSnapshot?.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 text-center font-extrabold text-slate-900">
                      {item.quantity}
                    </td>
                    <td className="py-3.5 px-4 text-right font-extrabold text-slate-900">
                      ${item.totalPrice?.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invoice Grand Totals */}
        <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 italic">
            * Note: Unit prices and product names are frozen as snapshots at creation time.
          </p>
          <div className="text-right space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase">Grand Total Amount</span>
            <p className="text-3xl font-extrabold text-indigo-600">${challan.totalAmount.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Status Modal */}
      <ConfirmationModal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={executeAction}
        title={actionType === 'CONFIRM' ? 'Confirm Sales Challan' : 'Cancel Sales Challan'}
        message={
          actionType === 'CONFIRM'
            ? `Are you sure you want to confirm Sales Challan #${challan.challanNumber}? This will deduct inventory stock automatically.`
            : `Are you sure you want to cancel Sales Challan #${challan.challanNumber}?`
        }
        confirmText={actionType === 'CONFIRM' ? 'Confirm & Deduct Stock' : 'Cancel Challan'}
        confirmVariant={actionType === 'CONFIRM' ? 'success' : 'danger'}
        isLoading={isProcessing}
      />
    </div>
  );
};
