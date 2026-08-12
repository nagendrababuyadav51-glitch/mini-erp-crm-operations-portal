import React, { useEffect, useState, useCallback } from 'react';
import { productService } from '../services/product.service';
import { Product, Pagination as PaginationType } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Pagination } from '../components/common/Pagination';
import { ProductFormModal } from './ProductFormModal';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, Edit2, Package, AlertTriangle, Filter } from 'lucide-react';

export const ProductsPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      try {
        const response = await productService.getProducts({
          page,
          limit: 10,
          search,
          category: categoryFilter,
          lowStock: lowStockOnly,
        });
        setProducts(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err: any) {
        showToast(err.message || 'Failed to load products', 'error');
      } finally {
        setIsLoading(false);
      }
    },
    [search, categoryFilter, lowStockOnly, showToast]
  );

  useEffect(() => {
    fetchProducts(1);
  }, [fetchProducts]);

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedProduct(null);
    setIsFormOpen(true);
  };

  const canManageProducts = user?.role === 'ADMIN' || user?.role === 'WAREHOUSE';

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Product Catalog</h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse items, pricing, inventory levels, and low-stock alerts.
          </p>
        </div>
        {canManageProducts && (
          <button
            onClick={handleCreate}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Product</span>
          </button>
        )}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product name, SKU..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap w-full md:w-auto items-center gap-3">
          <input
            type="text"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            placeholder="Category filter..."
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-700"
          />

          <button
            onClick={() => setLowStockOnly(!lowStockOnly)}
            className={`inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition ${
              lowStockOnly
                ? 'bg-rose-50 border-rose-300 text-rose-700'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Low Stock Alert</span>
          </button>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">No Products Found</h3>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or search terms.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Product & SKU</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Unit Price</th>
                  <th className="py-3.5 px-4">Stock Level</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {products.map((prod) => {
                  const isLowStock = prod.currentStock <= prod.minimumStock;

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50/60 transition">
                      <td className="py-4 px-6">
                        <Link
                          to={`/products/${prod.id}`}
                          className="font-bold text-slate-800 hover:text-indigo-600 transition block text-sm"
                        >
                          {prod.productName}
                        </Link>
                        <span className="text-[11px] font-mono text-indigo-600 font-semibold">{prod.sku}</span>
                      </td>
                      <td className="py-4 px-4 text-slate-600 font-medium">
                        {prod.category}
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-900">
                        ${prod.unitPrice.toFixed(2)}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <span className={`font-bold ${isLowStock ? 'text-rose-600' : 'text-slate-800'}`}>
                            {prod.currentStock} units
                          </span>
                          {isLowStock && <Badge variant="LOW_STOCK">Min: {prod.minimumStock}</Badge>}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-500 font-medium">
                        {prod.warehouseLocation}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <Link
                          to={`/products/${prod.id}`}
                          title="View Details & Movement Log"
                          className="inline-flex p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>

                        {canManageProducts && (
                          <button
                            onClick={() => handleEdit(prod)}
                            title="Edit Product"
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchProducts(p)} />
      </div>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => fetchProducts(pagination.page)}
        product={selectedProduct}
      />
    </div>
  );
};
