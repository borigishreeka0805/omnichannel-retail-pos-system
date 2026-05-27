import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, formatDateTime } from '../../lib/utils';
import type { Profile } from '../../lib/types';
import Pagination from '../ui/Pagination';
import Modal from '../ui/Modal';
import { Search, Users, Star, Eye, Mail, Phone, ShoppingBag, Award } from 'lucide-react';

export default function CustomersPage() {
  useToast();
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedCustomer, setSelectedCustomer] = useState<Profile | null>(null);
  const [customerOrders, setCustomerOrders] = useState<any[]>([]);
  const perPage = 15;

  useEffect(() => { fetchCustomers(); }, [page, search]);

  const fetchCustomers = async () => {
    setLoading(true);
    let query = supabase.from('profiles').select('*').eq('role', 'customer');
    if (search) query = query.ilike('full_name', `%${search}%`);
    const from = (page - 1) * perPage;
    const { data } = await query.order('created_at', { ascending: false }).range(from, from + perPage - 1);
    if (data) setCustomers(data);
    setLoading(false);
  };

  const viewCustomer = async (customer: Profile) => {
    setSelectedCustomer(customer);
    const { data } = await supabase.from('orders').select('*').eq('customer_id', customer.id).order('created_at', { ascending: false }).limit(10);
    if (data) setCustomerOrders(data);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2"><Users size={24} /> Customers</h1>
          <p className="text-surface-500 text-sm">Manage your customer base</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 rounded-lg flex items-center justify-center"><Users size={20} /></div>
          <div><p className="text-2xl font-bold text-surface-900 dark:text-white">{customers.length * 10}+</p><p className="text-xs text-surface-500">Total Customers</p></div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-accent-100 text-accent-600 dark:bg-accent-900/30 dark:text-accent-400 rounded-lg flex items-center justify-center"><Award size={20} /></div>
          <div><p className="text-2xl font-bold text-surface-900 dark:text-white">12,450</p><p className="text-xs text-surface-500">Loyalty Points Issued</p></div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-warning-100 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400 rounded-lg flex items-center justify-center"><Star size={20} /></div>
          <div><p className="text-2xl font-bold text-surface-900 dark:text-white">4.2</p><p className="text-xs text-surface-500">Avg. Satisfaction</p></div>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-white dark:bg-surface-800 rounded-lg border border-surface-300 dark:border-surface-600 px-3 py-2 max-w-md">
        <Search size={16} className="text-surface-400" />
        <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search customers..." className="bg-transparent text-sm focus:outline-none w-full text-surface-900 dark:text-surface-100" />
      </div>

      {loading ? (
        <div className="card p-8 text-center"><div className="animate-pulse space-y-3">{Array.from({length:5}).map((_,i)=><div key={i} className="h-10 bg-surface-200 dark:bg-surface-700 rounded" />)}</div></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-surface-500 border-b border-surface-200 dark:border-surface-700">
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Loyalty Points</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map(c => (
                  <tr key={c.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 rounded-full flex items-center justify-center text-xs font-bold">
                          {c.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'C'}
                        </div>
                        <span className="text-sm font-medium text-surface-900 dark:text-surface-100">{c.full_name || 'Unnamed'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-400">{c.email}</td>
                    <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-400">{c.phone || '-'}</td>
                    <td className="px-4 py-3 text-sm font-medium text-warning-600 dark:text-warning-400">{c.loyalty_points}</td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(c.created_at)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => viewCustomer(c)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-primary-600 dark:text-primary-400"><Eye size={14} /></button>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-surface-400">No customers found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />

      <Modal isOpen={!!selectedCustomer} onClose={() => { setSelectedCustomer(null); setCustomerOrders([]); }} title="Customer Profile" size="lg">
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 rounded-xl flex items-center justify-center text-xl font-bold">
                {selectedCustomer.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'C'}
              </div>
              <div>
                <h3 className="text-lg font-bold text-surface-900 dark:text-white">{selectedCustomer.full_name}</h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-surface-500">
                  <span className="flex items-center gap-1"><Mail size={12} /> {selectedCustomer.email}</span>
                  {selectedCustomer.phone && <span className="flex items-center gap-1"><Phone size={12} /> {selectedCustomer.phone}</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg text-center">
                <p className="text-2xl font-bold text-surface-900 dark:text-white">{customerOrders.length}</p>
                <p className="text-xs text-surface-500">Orders</p>
              </div>
              <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg text-center">
                <p className="text-2xl font-bold text-warning-600">{selectedCustomer.loyalty_points}</p>
                <p className="text-xs text-surface-500">Loyalty Points</p>
              </div>
              <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg text-center">
                <p className="text-2xl font-bold text-surface-900 dark:text-white">{formatDate(selectedCustomer.created_at)}</p>
                <p className="text-xs text-surface-500">Member Since</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-surface-900 dark:text-white mb-3 flex items-center gap-2"><ShoppingBag size={16} /> Recent Orders</h4>
              {customerOrders.length > 0 ? (
                <div className="space-y-2">
                  {customerOrders.map(o => (
                    <div key={o.id} className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-surface-900 dark:text-surface-100">{o.order_number}</p>
                        <p className="text-xs text-surface-500">{formatDateTime(o.created_at)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-surface-900 dark:text-surface-100">{formatCurrency(o.total)}</p>
                        <span className={`badge-${o.status === 'delivered' ? 'success' : o.status === 'cancelled' ? 'error' : 'info'}`}>{o.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-surface-400 text-center py-4">No orders yet</p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
