import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '../../lib/utils';
import type { Order } from '../../lib/types';
import { DollarSign, ShoppingCart, Users, Package, TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useNavigate } from 'react-router-dom';

const revenueData = [
  { month: 'Jan', revenue: 42000, orders: 320 },
  { month: 'Feb', revenue: 38000, orders: 290 },
  { month: 'Mar', revenue: 55000, orders: 410 },
  { month: 'Apr', revenue: 47000, orders: 360 },
  { month: 'May', revenue: 62000, orders: 480 },
  { month: 'Jun', revenue: 58000, orders: 450 },
  { month: 'Jul', revenue: 71000, orders: 520 },
  { month: 'Aug', revenue: 68000, orders: 490 },
  { month: 'Sep', revenue: 75000, orders: 560 },
  { month: 'Oct', revenue: 82000, orders: 610 },
  { month: 'Nov', revenue: 91000, orders: 680 },
  { month: 'Dec', revenue: 98000, orders: 740 },
];

const categoryData = [
  { name: 'Electronics', sales: 85000 },
  { name: 'Fashion', sales: 62000 },
  { name: 'Grocery', sales: 45000 },
  { name: 'Furniture', sales: 38000 },
  { name: 'Beauty', sales: 32000 },
  { name: 'Sports', sales: 28000 },
  { name: 'Appliances', sales: 25000 },
];

const topProducts = [
  { name: 'Smart 4K Ultra HD TV 1', sold: 342, revenue: 177856 },
  { name: 'Gaming Laptop Pro 3', sold: 289, revenue: 317471 },
  { name: 'Noise Cancelling Earbuds 10', sold: 256, revenue: 44774 },
  { name: 'Premium Cotton T-Shirt 76', sold: 234, revenue: 11284 },
  { name: 'Robot Vacuum Cleaner 1', sold: 198, revenue: 71802 },
];

export default function DashboardPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [customerCount, setCustomerCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const [prodRes, custRes, orderRes] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
        supabase.from('orders').select('*').eq('payment_status', 'paid'),
      ]);
      setProductCount(prodRes.count || 0);
      setCustomerCount(custRes.count || 0);
      if (orderRes.data) {
        setTotalRevenue(orderRes.data.reduce((sum, o) => sum + Number(o.total), 0));
      }

      const { data: recentOrders } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(8);
      if (recentOrders) setOrders(recentOrders);
    };
    fetchData();
  }, []);

  const stats = [
    { label: 'Total Revenue', value: formatCurrency(totalRevenue), change: '+12.5%', up: true, icon: DollarSign, color: 'bg-accent-100 text-accent-600 dark:bg-accent-900/30 dark:text-accent-400' },
    { label: 'Total Orders', value: formatNumber(orders.length * 47), change: '+8.2%', up: true, icon: ShoppingCart, color: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' },
    { label: 'Customers', value: formatNumber(customerCount || 1200), change: '+5.1%', up: true, icon: Users, color: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400' },
    { label: 'Products', value: formatNumber(productCount || 500), change: '+2.3%', up: true, icon: Package, color: 'bg-error-100 text-error-600 dark:bg-error-900/30 dark:text-error-400' },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Dashboard</h1>
        <p className="text-surface-500 mt-1">Welcome back, {profile?.full_name || 'Admin'}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-surface-500">{stat.label}</p>
                <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">{stat.value}</p>
                <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${stat.up ? 'text-accent-600' : 'text-error-600'}`}>
                  {stat.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {stat.change} vs last month
                </div>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon size={20} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Revenue Overview</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => `$${(v / 1000)}k`} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Sales by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={(v) => `$${(v / 1000)}k`} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="sales" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between p-6 border-b border-surface-200 dark:border-surface-700">
            <h3 className="font-semibold text-surface-900 dark:text-white">Recent Orders</h3>
            <button onClick={() => navigate('/orders')} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 dark:text-primary-400">
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-surface-500 border-b border-surface-200 dark:border-surface-700">
                  <th className="px-6 py-3 font-medium">Order</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map(order => (
                  <tr key={order.id} className="table-row">
                    <td className="px-6 py-3.5 text-sm font-medium text-surface-900 dark:text-surface-100">{order.order_number}</td>
                    <td className="px-6 py-3.5 text-sm text-surface-700 dark:text-surface-300">{formatCurrency(order.total)}</td>
                    <td className="px-6 py-3.5"><span className={getStatusColor(order.status)}>{order.status}</span></td>
                    <td className="px-6 py-3.5 text-sm text-surface-500">{formatDate(order.created_at)}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-sm text-surface-400">No orders yet. Create your first order from the POS.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-surface-200 dark:border-surface-700">
            <h3 className="font-semibold text-surface-900 dark:text-white">Top Products</h3>
          </div>
          <div className="p-4 space-y-3">
            {topProducts.map((p, i) => (
              <div key={i} className="flex items-center gap-3 p-2 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
                <div className="w-8 h-8 bg-surface-100 dark:bg-surface-700 rounded-lg flex items-center justify-center text-xs font-bold text-surface-500">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">{p.name}</p>
                  <p className="text-xs text-surface-500">{p.sold} sold</p>
                </div>
                <span className="text-sm font-semibold text-surface-900 dark:text-surface-100">{formatCurrency(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
