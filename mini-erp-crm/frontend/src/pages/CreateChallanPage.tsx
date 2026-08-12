import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { customerService } from '../services/customer.service';
import { productService } from '../services/product.service';
import { challanService } from '../services/challan.service';
import { Customer, Product } from '../types';
import { useToast } from '../context/ToastContext';
import { ArrowLeft, Plus, Trash2, ShoppingCart, DollarSign, PackageCheck } from 'lucide-react';

interface ChallanItemInput {
  productId: string;
  quantity: number;
}

export const CreateChallanPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultCustomerId = searchParams.get('customerId') || '';

  const { showToast } = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedCustomerId, setSelectedCustomerId] = useState(defaultCustomerId);
  const [items, setItems] = useState<ChallanItemInput[]>([
    { productId: '', quantity: 1 },
  ]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([
          customerService.getCustomers({ page: 1, limit: 100 }),
          productService.getProducts({ page: 1, limit: 100 }),
        ]);

        setCustomers(custRes.data || []);
        setProducts(prodRes.data || []);

        if (!selectedCustomerId && custRes.data && custRes.data.length > 0) {
          setSelectedCustomerId(custRes.data[0].id);
        }

        if (prodRes.data && prodRes.data.length > 0) {
          setItems([{ productId: prodRes.data[0].id, quantity: 1 }]);
        }
      } catch (err: any) {
        showToast('Failed to load customers or products for challan creation', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialData();
  }, [showToast]);

  const productMap = new Map(products.map((p) => [p.id, p]));

  const handleAddItem = () => {
    const firstProductId = products.length > 0 ? products[0].id : '';
    setItems([...items, { productId: firstProductId, quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      showToast('Challan must contain at least one product line item', 'error');
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof ChallanItemInput, value: any) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  };

  // Calculate live totals
  let totalQuantity = 0;
  let totalAmount = 0;

  items.forEach((item) => {
    const p = productMap.get(item.productId);
    const qty = Math.max(1, item.quantity || 1);
    totalQuantity += qty;
    if (p) {
      totalAmount += p.unitPrice * qty;
    }
  });

  const handleSubmit = async (e: React.FormEvent, autoConfirm: boolean = false) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      showToast('Please select a customer', 'error');
      return;
    }

    if (items.some((it) => !it.productId || it.quantity <= 0)) {
      showToast('Please select valid products and positive quantities for all items', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const createdChallan = await challanService.createChallan({
        customerId: selectedCustomerId,
        items,
      });

      if (autoConfirm) {
        await challanService.confirmChallan(createdChallan.id);
        showToast(`Sales Challan #${createdChallan.challanNumber} created & confirmed! Inventory updated.`, 'success');
      } else {
        showToast(`Sales Challan #${createdChallan.challanNumber} saved as Draft!`, 'success');
      }

      navigate(`/challans/${createdChallan.id}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to create sales challan', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <p className="text-xs text-slate-400 p-8 text-center">Loading sales workspace...</p>;
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back Header */}
      <div>
        <Link
          to="/challans"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Sales Challans
        </Link>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create Sales Challan</h1>
        <p className="text-xs text-slate-500 mt-1">
          Select customer account, add catalog products, and calculate live unit pricing snapshots.
        </p>
      </div>

      <form className="space-y-6">
        {/* Customer Selection Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">
            1. Select Customer Account
          </h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
              Customer Business Name *
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium text-slate-800"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.businessName} ({c.customerName}) — Tier: {c.customerType} | Status: {c.status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Product Items Table Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              2. Add Challan Line Items
            </h3>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-semibold text-xs rounded-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product Row</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, idx) => {
              const selectedProd = productMap.get(item.productId);
              const lineTotal = selectedProd ? selectedProd.unitPrice * item.quantity : 0;
              const isStockAvailable = selectedProd ? selectedProd.currentStock >= item.quantity : false;

              return (
                <div
                  key={idx}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 bg-slate-50/80 rounded-xl border border-slate-200/80"
                >
                  <div className="flex-1 w-full sm:w-auto">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                      Product Item #{idx + 1}
                    </label>
                    <select
                      value={item.productId}
                      onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.productName} ({p.sku}) — ${p.unitPrice.toFixed(2)} | Stock: {p.currentStock}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-28">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                      Quantity
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) =>
                        handleItemChange(idx, 'quantity', parseInt(e.target.value, 10) || 1)
                      }
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-bold text-center"
                    />
                  </div>

                  <div className="w-32 text-right">
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                      Line Snapshot Total
                    </label>
                    <span className="text-sm font-extrabold text-slate-900 block py-1.5">
                      ${lineTotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="pt-4 sm:pt-0">
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Challan Totals & Action Buttons Card */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 border border-slate-800">
          <div>
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
              Challan Summary
            </span>
            <div className="flex items-baseline space-x-4 mt-1">
              <span className="text-3xl font-extrabold">${totalAmount.toFixed(2)}</span>
              <span className="text-xs text-slate-400">{totalQuantity} Total Product Units</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={(e) => handleSubmit(e, false)}
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-xs rounded-xl border border-slate-700 transition shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save as DRAFT'}
            </button>

            <button
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={isSubmitting}
              className="inline-flex items-center space-x-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/30 transition disabled:opacity-50"
            >
              <PackageCheck className="w-4 h-4" />
              <span>{isSubmitting ? 'Processing...' : 'Save & CONFIRM Challan'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
