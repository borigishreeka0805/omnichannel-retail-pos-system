import { useState } from 'react';
import { formatCurrency } from '../../lib/utils';
import { BarChart3, TrendingUp, Users, Package, DollarSign } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const monthlyRevenue = [
  { month: 'Jan', revenue: 42000, orders: 320, customers: 45 },
  { month: 'Feb', revenue: 38000, orders: 290, customers: 38 },
  { month: 'Mar', revenue: 55000, orders: 410, customers: 62 },
  { month: 'Apr', revenue: 47000, orders: 360, customers: 51 },
  { month: 'May', revenue: 62000, orders: 480, customers: 73 },
  { month: 'Jun', revenue: 58000, orders: 450, customers: 68 },
  { month: 'Jul', revenue: 71000, orders: 520, customers: 85 },
  { month: 'Aug', revenue: 68000, orders: 490, customers: 79 },
  { month: 'Sep', revenue: 75000, orders: 560, customers: 92 },
  { month: 'Oct', revenue: 82000, orders: 610, customers: 105 },
  { month: 'Nov', revenue: 91000, orders: 680, customers: 118 },
  { month: 'Dec', revenue: 98000, orders: 740, customers: 132 },
];

const categoryPerformance = [
  { name: 'Electronics', value: 35 },
  { name: 'Fashion', value: 25 },
  { name: 'Grocery', value: 18 },
  { name: 'Furniture', value: 10 },
  { name: 'Beauty', value: 7 },
  { name: 'Others', value: 5 },
];

const productPerformance = [
  { name: 'TV', sales: 342, revenue: 177856 },
  { name: 'Laptop', sales: 289, revenue: 317471 },
  { name: 'Earbuds', sales: 256, revenue: 44774 },
  { name: 'T-Shirt', sales: 234, revenue: 11284 },
  { name: 'Vacuum', sales: 198, revenue: 71802 },
  { name: 'Serum', sales: 176, revenue: 12320 },
  { name: 'Coffee', sales: 165, revenue: 6134 },
  { name: 'Yoga Mat', sales: 154, revenue: 5746 },
];

const PIE_COLORS = ['#2563eb', '#059669', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2"><BarChart3 size={24} /> Analytics</h1>
          <p className="text-surface-500 text-sm">Business insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-2 bg-surface-100 dark:bg-surface-800 rounded-lg p-1">
          <button onClick={() => setPeriod('monthly')} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${period === 'monthly' ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-100 shadow-sm' : 'text-surface-500'}`}>Monthly</button>
          <button onClick={() => setPeriod('yearly')} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${period === 'yearly' ? 'bg-white dark:bg-surface-700 text-surface-900 dark:text-surface-100 shadow-sm' : 'text-surface-500'}`}>Yearly</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatCurrency(827000), change: '+15.3%', icon: DollarSign, color: 'bg-accent-100 text-accent-600 dark:bg-accent-900/30 dark:text-accent-400' },
          { label: 'Total Orders', value: '5,510', change: '+8.7%', icon: Package, color: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' },
          { label: 'New Customers', value: '848', change: '+12.1%', icon: Users, color: 'bg-warning-100 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400' },
          { label: 'Avg. Order Value', value: formatCurrency(150), change: '+3.2%', icon: TrendingUp, color: 'bg-error-100 text-error-600 dark:bg-error-900/30 dark:text-error-400' },
        ].map((stat, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-surface-500">{stat.label}</p>
                <p className="text-2xl font-bold text-surface-900 dark:text-white mt-1">{stat.value}</p>
                <div className="flex items-center gap-1 mt-2 text-xs font-medium text-accent-600"><TrendingUp size={12} />{stat.change}</div>
              </div>
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${stat.color}`}><stat.icon size={20} /></div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Revenue & Orders Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" tickFormatter={v => `$${v / 1000}k`} />
                <Tooltip formatter={(value, name) => [name === 'revenue' ? formatCurrency(Number(value)) : value, name === 'revenue' ? 'Revenue' : 'Orders']} />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" fill="#2563eb" fillOpacity={0.1} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Category Distribution</h3>
          <div className="h-72 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryPerformance} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name, value }) => `${name} ${value}%`}>
                  {categoryPerformance.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Customer Growth</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="customers" stroke="#059669" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Product Performance</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} stroke="#94a3b8" width={60} />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Bar dataKey="revenue" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
