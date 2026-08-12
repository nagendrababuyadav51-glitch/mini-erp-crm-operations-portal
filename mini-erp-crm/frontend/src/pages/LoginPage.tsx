import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      showToast('Welcome back! Logged in successfully.', 'success');
      navigate('/dashboard');
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please check credentials.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoSelect = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-500/30">
            <Building2 className="w-8 h-8" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight">
          Mini ERP + CRM Portal
        </h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Internal Operations & Inventory Management
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <div className="bg-slate-800/80 backdrop-blur-xl py-8 px-6 shadow-2xl rounded-3xl border border-slate-700/60 sm:px-10">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-slate-900/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/30 hover:shadow-indigo-500/40 transition duration-200 flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Operations'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Accounts */}
          <div className="mt-8 pt-6 border-t border-slate-700/60">
            <div className="flex items-center space-x-2 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              <span>Select Demo Role to Test:</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleDemoSelect('admin@example.com', 'Admin@123')}
                className="p-2.5 bg-slate-900/40 hover:bg-slate-700/60 border border-slate-700 rounded-xl text-slate-300 font-medium text-left transition"
              >
                👑 <span className="font-bold text-white">ADMIN</span>
                <span className="block text-[10px] text-slate-400">admin@example.com</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoSelect('sales@example.com', 'Sales@123')}
                className="p-2.5 bg-slate-900/40 hover:bg-slate-700/60 border border-slate-700 rounded-xl text-slate-300 font-medium text-left transition"
              >
                💼 <span className="font-bold text-white">SALES</span>
                <span className="block text-[10px] text-slate-400">sales@example.com</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoSelect('warehouse@example.com', 'Warehouse@123')}
                className="p-2.5 bg-slate-900/40 hover:bg-slate-700/60 border border-slate-700 rounded-xl text-slate-300 font-medium text-left transition"
              >
                📦 <span className="font-bold text-white">WAREHOUSE</span>
                <span className="block text-[10px] text-slate-400">warehouse@example.com</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoSelect('accounts@example.com', 'Accounts@123')}
                className="p-2.5 bg-slate-900/40 hover:bg-slate-700/60 border border-slate-700 rounded-xl text-slate-300 font-medium text-left transition"
              >
                💳 <span className="font-bold text-white">ACCOUNTS</span>
                <span className="block text-[10px] text-slate-400">accounts@example.com</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
