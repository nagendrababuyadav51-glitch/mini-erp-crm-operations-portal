import React, { useState, useEffect } from 'react';
import { Modal } from '../components/common/Modal';
import { Product, MovementType } from '../types';
import { productService } from '../services/product.service';
import { stockService } from '../services/stock.service';
import { useToast } from '../context/ToastContext';

interface StockMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const StockMovementModal: React.FC<StockMovementModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [movementType, setMovementType] = useState<MovementType>('IN');
  const [quantity, setQuantity] = useState<number>(10);
  const [reason, setReason] = useState('Routine Warehouse Stock Audit Inward');

  useEffect(() => {
    if (isOpen) {
      setIsLoadingProducts(true);
      productService
        .getProducts({ page: 1, limit: 100 })
        .then((res) => {
          setProducts(res.data || []);
          if (res.data && res.data.length > 0) {
            setSelectedProductId(res.data[0].id);
          }
        })
        .catch((err) => showToast('Failed to load products list', 'error'))
        .finally(() => setIsLoadingProducts(false));
    }
  }, [isOpen, showToast]);

  const selectedProduct = products.find((p) => p.id === selectedProductId);

  let predictedStock = selectedProduct ? selectedProduct.currentStock : 0;
  if (selectedProduct) {
    if (movementType === 'IN') {
      predictedStock += quantity;
    } else {
      predictedStock -= quantity;
    }
  }

  const isInvalidOut = movementType === 'OUT' && selectedProduct && selectedProduct.currentStock < quantity;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId) return;

    if (isInvalidOut) {
      showToast('Insufficient stock for product. Stock cannot become negative.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await stockService.createStockMovement({
        productId: selectedProductId,
        quantityChanged: quantity,
        movementType,
        reason,
      });
      showToast('Stock movement recorded successfully', 'success');
      onSuccess();
      onClose();
    } catch (err: any) {
      showToast(err.message || 'Failed to record stock movement', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record Stock Movement (Inward / Outward)"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Select Product *
          </label>
          {isLoadingProducts ? (
            <p className="text-xs text-slate-400">Loading catalog items...</p>
          ) : (
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.productName} ({p.sku}) — Available: {p.currentStock} units
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Movement Direction *
            </label>
            <select
              value={movementType}
              onChange={(e) => setMovementType(e.target.value as MovementType)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
            >
              <option value="IN">IN (Inward Shipment / Restock)</option>
              <option value="OUT">OUT (Manual Dispatch / Audit Out)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Quantity *
            </label>
            <input
              type="number"
              min="1"
              required
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Live Stock Preview Calculation */}
        {selectedProduct && (
          <div
            className={`p-4 rounded-xl border text-xs flex items-center justify-between ${
              isInvalidOut
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-indigo-50 border-indigo-200 text-indigo-900'
            }`}
          >
            <div>
              <p className="font-bold">Stock Preview Calculation:</p>
              <p className="mt-0.5">
                Current: <span className="font-semibold">{selectedProduct.currentStock}</span> → New:{' '}
                <span className="font-extrabold">{predictedStock} units</span>
              </p>
            </div>
            {isInvalidOut && (
              <span className="text-[11px] font-bold text-rose-600 bg-white px-2 py-1 rounded-md border border-rose-200">
                ⚠️ Insufficient Stock Error
              </span>
            )}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
            Reason / Notes *
          </label>
          <input
            type="text"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Stock audit, vendor delivery, damaged goods..."
            className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="mt-6 flex justify-end space-x-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || isInvalidOut}
            className="px-5 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-md transition disabled:opacity-50"
          >
            {isSubmitting ? 'Recording...' : 'Execute Stock Movement'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
