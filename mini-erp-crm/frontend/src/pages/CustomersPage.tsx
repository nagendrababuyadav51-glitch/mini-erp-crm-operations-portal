import React, { useEffect, useState, useCallback } from 'react';
import { customerService } from '../services/customer.service';
import { Customer, Pagination as PaginationType } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import { Pagination } from '../components/common/Pagination';
import { CustomerFormModal } from './CustomerFormModal';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import { Link } from 'react-router-dom';
import { Search, Plus, Eye, Edit2, Trash2, Phone, Mail, Building } from 'lucide-react';

export const CustomersPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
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
  const [typeFilter, setTypeFilter] = useState('');

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCustomers = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      try {
        const response = await customerService.getCustomers({
          page,
          limit: 10,
          search,
          status: statusFilter,
          customerType: typeFilter,
        });
        setCustomers(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err: any) {
        showToast(err.message || 'Failed to load customers', 'error');
      } finally {
        setIsLoading(false);
      }
    },
    [search, statusFilter, typeFilter, showToast]
  );

  useEffect(() => {
    fetchCustomers(1);
  }, [fetchCustomers]);

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedCustomer(null);
    setIsFormOpen(true);
  };

  const handleDeleteClick = (customer: Customer) => {
    setCustomerToDelete(customer);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!customerToDelete) return;
    setIsDeleting(true);
    try {
      await customerService.deleteCustomer(customerToDelete.id);
      showToast('Customer record deleted', 'success');
      setIsDeleteModalOpen(false);
      setCustomerToDelete(null);
      fetchCustomers(pagination.page);
    } catch (err: any) {
      showToast(err.message || 'Failed to delete customer', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const canEdit = user?.role === 'ADMIN' || user?.role === 'SALES';
  const canDelete = user?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Customer CRM</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage wholesale leads, active accounts, contact profiles, and follow-ups.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={handleCreate}
            className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Customer</span>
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
            placeholder="Search by name, business, phone..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex w-full md:w-auto items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="LEAD">Lead</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-700"
          >
            <option value="">All Types</option>
            <option value="WHOLESALE">Wholesale</option>
            <option value="DISTRIBUTOR">Distributor</option>
            <option value="RETAIL">Retail</option>
          </select>
        </div>
      </div>

      {/* Customer Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={6} cols={6} />
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <Building className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">No Customers Found</h3>
            <p className="text-xs text-slate-400 mt-1">Try adjusting your search filters or add a new customer.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Customer & Business</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Contact Details</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Follow-ups</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/60 transition">
                    <td className="py-4 px-6">
                      <Link
                        to={`/customers/${cust.id}`}
                        className="font-bold text-slate-800 hover:text-indigo-600 transition block text-sm"
                      >
                        {cust.businessName}
                      </Link>
                      <span className="text-[11px] text-slate-500">{cust.customerName}</span>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={cust.customerType} />
                    </td>
                    <td className="py-4 px-4 space-y-0.5">
                      <div className="flex items-center text-slate-600">
                        <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                        <span>{cust.mobileNumber}</span>
                      </div>
                      {cust.email && (
                        <div className="flex items-center text-slate-500 text-[11px]">
                          <Mail className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                          <span>{cust.email}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant={cust.status} />
                    </td>
                    <td className="py-4 px-4 text-slate-500">
                      <span className="font-semibold text-slate-700">{cust._count?.followUps || 0}</span> notes
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <Link
                        to={`/customers/${cust.id}`}
                        title="View Profile & Follow-ups"
                        className="inline-flex p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>

                      {canEdit && (
                        <button
                          onClick={() => handleEdit(cust)}
                          title="Edit Customer"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}

                      {canDelete && (
                        <button
                          onClick={() => handleDeleteClick(cust)}
                          title="Delete Customer"
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination pagination={pagination} onPageChange={(p) => fetchCustomers(p)} />
      </div>

      {/* Add / Edit Modal */}
      <CustomerFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => fetchCustomers(pagination.page)}
        customer={selectedCustomer}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Delete Customer Record"
        message={`Are you sure you want to delete ${customerToDelete?.businessName}? This action cannot be undone.`}
        confirmText="Delete Customer"
        confirmVariant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};
