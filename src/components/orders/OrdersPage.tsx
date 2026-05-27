import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, formatDate, getStatusColor } from '../../lib/utils';
import type { Order } from '../../lib/types';
import Pagination from '../ui/Pagination';
import Modal from '../ui/Modal';
import { Search, ClipboardList, Eye, Truck, XCircle, RotateCcw } from 'lucide-react';
import type { OrderStatus } from '../../lib/types';

const statusFilters: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Processing', value: 'processing' },
  { label: 'Shipped', value: 'shipped' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Returned', value: 'returned' },
];

export default function OrdersPage() {
  const { profile } = useAuth();
  const { addToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const perPage = 12;

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    let query = supabase.from('orders').select('*').order('created_at', { ascending: false });
    if (statusFilter !== 'all') query = query.eq('status', statusFilter);
    if (search) query = query.ilike('order_number', `%${search}%`);
    const from = (page - 1) * perPage;
    const { data } = await query.range(from, from + perPage - 1);
    if (data) setOrders(data);
    setLoading(false);
  };

  const viewOrder = async (order: Order) => {
    setSelectedOrder(order);
    const { data } = await supabase.from('order_items').select('*, product:products(*)').eq('order_id', order.id);
    if (data) setOrderItems(data);
  };

  const updateStatus = async (orderId: string, status: OrderStatus) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) { addToast('Failed to update status', 'error'); return; }
    addToast(`Order ${status}`, 'success');
    setSelectedOrder(null);
    fetchOrders();
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2"><ClipboardList size={24} /> Orders</h1>
          <p className="text-surface-500 text-sm">Track and manage customer orders</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 bg-white dark:bg-surface-800 rounded-lg border border-surface-300 dark:border-surface-600 px-3 py-2 flex-1">
          <Search size={16} className="text-surface-400" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by order number..." className="bg-transparent text-sm focus:outline-none w-full text-surface-900 dark:text-surface-100" />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {statusFilters.map(s => (
          <button key={s.value} onClick={() => { setStatusFilter(s.value); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === s.value ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'}`}>
            {s.label}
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
                  <th className="px-4 py-3 font-medium">Order #</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} className="table-row">
                    <td className="px-4 py-3 text-sm font-medium text-primary-600 dark:text-primary-400">{o.order_number}</td>
                    <td className="px-4 py-3 text-sm font-bold text-surface-900 dark:text-surface-100">{formatCurrency(o.total)}</td>
                    <td className="px-4 py-3"><span className={getStatusColor(o.payment_status)}>{o.payment_status}</span></td>
                    <td className="px-4 py-3"><span className={getStatusColor(o.status)}>{o.status}</span></td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(o.created_at)}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => viewOrder(o)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-primary-600 dark:text-primary-400"><Eye size={14} /></button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-surface-400">No orders found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={page} totalPages={5} onPageChange={setPage} />

      <Modal isOpen={!!selectedOrder} onClose={() => { setSelectedOrder(null); setOrderItems([]); }} title="Order Details" size="lg">
        {selectedOrder && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{selectedOrder.order_number}</p>
                <p className="text-xs text-surface-500">Placed on {formatDate(selectedOrder.created_at)}</p>
              </div>
              <span className={getStatusColor(selectedOrder.status)}>{selectedOrder.status}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
                <p className="text-xs text-surface-500">Subtotal</p>
                <p className="text-sm font-bold text-surface-900 dark:text-surface-100">{formatCurrency(selectedOrder.subtotal)}</p>
              </div>
              <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
                <p className="text-xs text-surface-500">Tax</p>
                <p className="text-sm font-bold text-surface-900 dark:text-surface-100">{formatCurrency(selectedOrder.tax)}</p>
              </div>
              <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
                <p className="text-xs text-surface-500">Discount</p>
                <p className="text-sm font-bold text-surface-900 dark:text-surface-100">-{formatCurrency(selectedOrder.discount)}</p>
              </div>
              <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <p className="text-xs text-primary-600 dark:text-primary-400">Total</p>
                <p className="text-sm font-bold text-primary-600 dark:text-primary-400">{formatCurrency(selectedOrder.total)}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-surface-900 dark:text-white mb-3">Items</h4>
              {orderItems.length > 0 ? (
                <div className="space-y-2">
                  {orderItems.map(item => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-surface-900 dark:text-surface-100">{item.product?.name || 'Product'}</p>
                        <p className="text-xs text-surface-500">{formatCurrency(item.unit_price)} x {item.quantity}</p>
                      </div>
                      <span className="text-sm font-bold text-surface-900 dark:text-surface-100">{formatCurrency(item.total)}</span>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-surface-400">No items found</p>}
            </div>

            <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
              <p className="text-xs text-surface-500">Payment: <span className="capitalize font-medium text-surface-700 dark:text-surface-300">{selectedOrder.payment_method}</span></p>
              <p className="text-xs text-surface-500 mt-1">Status: <span className={getStatusColor(selectedOrder.payment_status)}>{selectedOrder.payment_status}</span></p>
              {selectedOrder.notes && <p className="text-xs text-surface-500 mt-1">Notes: {selectedOrder.notes}</p>}
            </div>

            {(profile?.role === 'admin' || profile?.role === 'staff') && selectedOrder.status === 'pending' && (
              <div className="flex gap-3 pt-2">
                <button onClick={() => updateStatus(selectedOrder.id, 'processing')} className="btn-primary flex items-center gap-2"><Truck size={14} /> Process</button>
                <button onClick={() => updateStatus(selectedOrder.id, 'cancelled')} className="btn-danger flex items-center gap-2"><XCircle size={14} /> Cancel</button>
              </div>
            )}
            {(profile?.role === 'admin' || profile?.role === 'staff') && selectedOrder.status === 'processing' && (
              <button onClick={() => updateStatus(selectedOrder.id, 'shipped')} className="btn-primary flex items-center gap-2"><Truck size={14} /> Mark Shipped</button>
            )}
            {(profile?.role === 'admin' || profile?.role === 'staff') && selectedOrder.status === 'shipped' && (
              <button onClick={() => updateStatus(selectedOrder.id, 'delivered')} className="btn-accent flex items-center gap-2">Mark Delivered</button>
            )}
            {selectedOrder.status === 'delivered' && (
              <button onClick={() => updateStatus(selectedOrder.id, 'returned')} className="btn-outline flex items-center gap-2"><RotateCcw size={14} /> Request Return</button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
