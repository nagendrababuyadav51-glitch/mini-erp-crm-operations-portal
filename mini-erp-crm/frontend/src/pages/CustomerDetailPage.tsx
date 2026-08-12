import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { customerService } from '../services/customer.service';
import { Customer, CustomerFollowUp } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { TableSkeleton } from '../components/common/Skeleton';
import {
  ArrowLeft,
  Building,
  Phone,
  Mail,
  MapPin,
  FileText,
  Clock,
  PlusCircle,
  FileSpreadsheet,
  Calendar,
} from 'lucide-react';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // New Follow Up Note Form State
  const [noteText, setNoteText] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  const fetchCustomerDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await customerService.getCustomerById(id);
      setCustomer(data);
    } catch (err: any) {
      showToast(err.message || 'Failed to load customer details', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    fetchCustomerDetails();
  }, [fetchCustomerDetails]);

  const handleAddFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !noteText.trim()) return;

    setIsSubmittingNote(true);
    try {
      await customerService.addFollowUp(id, noteText.trim(), nextFollowUpDate || undefined);
      showToast('Follow-up note logged successfully', 'success');
      setNoteText('');
      setNextFollowUpDate('');
      fetchCustomerDetails();
    } catch (err: any) {
      showToast(err.message || 'Failed to record follow-up note', 'error');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  if (isLoading) {
    return <TableSkeleton rows={4} cols={4} />;
  }

  if (!customer) {
    return (
      <div className="p-12 text-center">
        <h2 className="text-xl font-bold text-slate-700">Customer Not Found</h2>
        <Link to="/customers" className="text-xs font-semibold text-indigo-600 mt-2 inline-block">
          Return to Customers List
        </Link>
      </div>
    );
  }

  const canLogFollowUp = user?.role === 'ADMIN' || user?.role === 'SALES';

  return (
    <div className="space-y-6">
      {/* Back Button & Title */}
      <div>
        <Link
          to="/customers"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Customers
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {customer.businessName}
              </h1>
              <Badge variant={customer.status} />
              <Badge variant={customer.customerType} />
            </div>
            <p className="text-xs text-slate-500 mt-1">Contact Person: {customer.customerName}</p>
          </div>

          {(user?.role === 'ADMIN' || user?.role === 'SALES') && (
            <Link
              to={`/challans/new?customerId=${customer.id}`}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl shadow-md transition"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Create Sales Challan</span>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Customer Details Card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">
              Business Profile
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-3 text-slate-600">
                <Building className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-700">Company Name</p>
                  <p>{customer.businessName}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-slate-600">
                <Phone className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-700">Mobile</p>
                  <p>{customer.mobileNumber}</p>
                </div>
              </div>

              {customer.email && (
                <div className="flex items-start space-x-3 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-700">Email</p>
                    <p>{customer.email}</p>
                  </div>
                </div>
              )}

              {customer.gstNumber && (
                <div className="flex items-start space-x-3 text-slate-600">
                  <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-700">GST Number</p>
                    <p className="font-mono">{customer.gstNumber}</p>
                  </div>
                </div>
              )}

              <div className="flex items-start space-x-3 text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-700">Address</p>
                  <p className="leading-relaxed">{customer.address}</p>
                </div>
              </div>

              {customer.followUpDate && (
                <div className="flex items-start space-x-3 text-slate-600">
                  <Calendar className="w-4 h-4 text-indigo-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-indigo-700">Next Follow-up Due</p>
                    <p className="text-indigo-600 font-medium">
                      {new Date(customer.followUpDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {customer.notes && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-[11px] font-bold text-slate-500 uppercase mb-1">Account Notes</p>
                <p className="text-xs text-slate-600 italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                  "{customer.notes}"
                </p>
              </div>
            )}
          </div>

          {/* Associated Challans Summary */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">
              Recent Sales Challans
            </h3>
            {customer.challans && customer.challans.length > 0 ? (
              <div className="space-y-3">
                {customer.challans.map((ch) => (
                  <Link
                    key={ch.id}
                    to={`/challans/${ch.id}`}
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-indigo-50/50 rounded-xl border border-slate-100 transition"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800">{ch.challanNumber}</p>
                      <p className="text-[10px] text-slate-500">{ch.totalQuantity} items</p>
                    </div>
                    <Badge variant={ch.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No sales challans recorded yet.</p>
            )}
          </div>
        </div>

        {/* Right Column: Follow-up History Timeline & Add Note */}
        <div className="lg:col-span-2 space-y-6">
          {/* Add Follow-Up Form */}
          {canLogFollowUp && (
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
              <h3 className="text-base font-bold text-slate-800 mb-3 flex items-center">
                <PlusCircle className="w-4 h-4 mr-2 text-indigo-600" />
                Log CRM Follow-up Note
              </h3>
              <form onSubmit={handleAddFollowUp} className="space-y-3">
                <div>
                  <textarea
                    required
                    rows={3}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Enter discussion notes, commitments, client requests..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <label className="text-xs font-semibold text-slate-600">Next Follow-up Date:</label>
                    <input
                      type="date"
                      value={nextFollowUpDate}
                      onChange={(e) => setNextFollowUpDate(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingNote || !noteText.trim()}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-xs transition disabled:opacity-50"
                  >
                    {isSubmittingNote ? 'Saving Note...' : 'Save Follow-up Note'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Follow-up Timeline */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center">
              <Clock className="w-4 h-4 mr-2 text-indigo-600" />
              Follow-up History Timeline
            </h3>

            {customer.followUps && customer.followUps.length > 0 ? (
              <div className="relative border-l-2 border-slate-200 ml-4 space-y-6">
                {customer.followUps.map((fu) => (
                  <div key={fu.id} className="relative pl-6">
                    <div className="absolute -left-[9px] top-1.5 w-4 h-4 bg-indigo-600 rounded-full ring-4 ring-white" />
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-800">{fu.createdBy?.name}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(fu.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">{fu.note}</p>
                      {fu.followUpDate && (
                        <p className="text-[10px] font-semibold text-indigo-600 mt-2">
                          Scheduled Follow-up: {new Date(fu.followUpDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic text-center py-6">
                No follow-up activity logged for this account yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
