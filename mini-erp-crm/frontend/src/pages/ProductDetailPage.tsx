import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productService } from '../services/product.service';
import { Product, StockMovement } from '../types';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import {
  ArrowLeft,
  Package,
  MapPin,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchProductDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const prod = await productService.getProductById(id);
      setProduct(prod);

      const movRes = await productService.getProductStockMovements(id, { page: 1, limit: 20 });
      setMovements(movRes.data || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load product details', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchProductDetails();
  }, [fetchProductDetails]);

  if (isLoading) {
    return <TableSkeleton rows={4} cols={4} />;
  }

  if (!product) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold text-slate-700">Product Not Found</h2>
        <Link to="/products" className="text-xs font-semibold text-indigo-600 mt-2 inline-block">
          Back to Product Catalog
        </Link>
      </div>
    );
  }

  const isLowStock = product.currentStock <= product.minimumStock;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/products"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Products
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {product.productName}
              </h1>
              {isLowStock ? (
                <Badge variant="LOW_STOCK">Low Stock Alert</Badge>
              ) : (
                <Badge variant="NORMAL_STOCK">In Stock</Badge>
              )}
            </div>
            <p className="text-xs font-mono text-indigo-600 font-semibold mt-1">SKU: {product.sku}</p>
          </div>

          <Link
            to="/inventory"
            className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl shadow-md transition"
          >
            <Package className="w-4 h-4" />
            <span>Manage Stock</span>
          </Link>
        </div>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Unit Price</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">${product.unitPrice.toFixed(2)}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Current Inventory</span>
          <p className={`text-2xl font-extrabold mt-1 ${isLowStock ? 'text-rose-600' : 'text-slate-900'}`}>
            {product.currentStock} units
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Minimum Stock Threshold</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{product.minimumStock} units</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Warehouse Rack</span>
          <p className="text-xl font-bold text-slate-800 mt-1">{product.warehouseLocation}</p>
        </div>
      </div>

      {/* Movement Log Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-800 flex items-center">
          <Clock className="w-4 h-4 mr-2 text-indigo-600" />
          Stock Movement Log for {product.sku}
        </h3>

        {movements.length === 0 ? (
          <p className="text-xs text-slate-400 italic">No movement records logged for this item yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Reason / Dispatch Info</th>
                  <th className="py-3 px-4">Logged By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {movements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-3 px-4 text-slate-500">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={m.movementType} />
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      {m.movementType === 'IN' ? '+' : '-'}{m.quantityChanged}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{m.reason}</td>
                    <td className="py-3 px-4 text-slate-500">{m.createdBy?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
