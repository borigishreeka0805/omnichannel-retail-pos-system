import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils';
import type { Payment } from '../../lib/types';
import Pagination from '../ui/Pagination';
import { CreditCard, DollarSign, Smartphone, Wallet, Landmark } from 'lucide-react';

const methodIcons: Record<string, typeof CreditCard> = {
  cash: DollarSign,
  card: CreditCard,
  upi: Smartphone,
  wallet: Wallet,
  bank_transfer: Landmark,
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [methodFilter, setMethodFilter] = useState('all');
  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => { fetchPayments(); }, [page, methodFilter]);

  const fetchPayments = async () => {
    setLoading(true);
    let query = supabase.from('payments').select('*').order('created_at', { ascending: false });
    if (methodFilter !== 'all') query = query.eq('method', methodFilter);
    const from = (page - 1) * perPage;
    const { data } = await query.range(from, from + perPage - 1);
    if (data) setPayments(data as Payment[]);
    setLoading(false);
  };

  const methodTotals = payments.reduce((acc, p) => {
    acc[p.method] = (acc[p.method] || 0) + Number(p.amount);
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2"><CreditCard size={24} /> Payments</h1>
        <p className="text-surface-500 text-sm">Manage and track all transactions</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { method: 'cash', label: 'Cash', icon: DollarSign },
          { method: 'card', label: 'Card', icon: CreditCard },
          { method: 'upi', label: 'UPI', icon: Smartphone },
          { method: 'wallet', label: 'Wallet', icon: Wallet },
          { method: 'bank_transfer', label: 'Transfer', icon: Landmark },
        ].map(m => (
          <div key={m.method} className="card p-4 text-center cursor-pointer hover:border-primary-300 dark:hover:border-primary-600 transition-colors" onClick={() => setMethodFilter(methodFilter === m.method ? 'all' : m.method)}>
            <m.icon size={20} className={`mx-auto mb-2 ${methodFilter === m.method ? 'text-primary-600' : 'text-surface-400'}`} />
            <p className="text-xs text-surface-500">{m.label}</p>
            <p className="text-sm font-bold text-surface-900 dark:text-surface-100 mt-0.5">{formatCurrency(methodTotals[m.method] || 0)}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'cash', 'card', 'upi', 'wallet', 'bank_transfer'].map(m => (
          <button key={m} onClick={() => { setMethodFilter(m); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors capitalize ${methodFilter === m ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400'}`}>
            {m === 'all' ? 'All Methods' : m.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card p-8 text-center"><div className="animate-pulse space-y-3">{Array.from({length:5}).map((_,i)=><div key={i} className="h-10 bg-surface-200 dark:bg-surface-700 rounded" />)}</div></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-surface-500 border-b border-surface-200 dark:border-surface-700">
                  <th className="px-4 py-3 font-medium">Transaction ID</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Method</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map(p => {
                  const Icon = methodIcons[p.method] || CreditCard;
                  return (
                    <tr key={p.id} className="table-row">
                      <td className="px-4 py-3 text-sm font-medium text-surface-900 dark:text-surface-100">{p.transaction_id || p.id.slice(0, 8)}</td>
                      <td className="px-4 py-3 text-sm font-bold text-surface-900 dark:text-surface-100">{formatCurrency(p.amount)}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-400 capitalize">
                          <Icon size={14} /> {p.method.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3"><span className={getStatusColor(p.status)}>{p.status}</span></td>
                      <td className="px-4 py-3 text-sm text-surface-500">{formatDate(p.created_at)}</td>
                    </tr>
                  );
                })}
                {payments.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-surface-400">No payments found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />
    </div>
  );
}
