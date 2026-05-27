import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/utils';
import type { InventoryItem, Supplier } from '../../lib/types';
import Pagination from '../ui/Pagination';
import Modal from '../ui/Modal';
import { Search, AlertTriangle, Edit2, Warehouse, Package } from 'lucide-react';

export default function InventoryPage() {
  const { profile } = useAuth();
  const { addToast } = useToast();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({ quantity: 0, low_stock_threshold: 10, supplier_id: '' });
  const perPage = 15;

  useEffect(() => {
    fetchSuppliers();
    fetchInventory();
  }, [page, search, filter]);

  const fetchSuppliers = async () => {
    const { data } = await supabase.from('suppliers').select('*');
    if (data) setSuppliers(data);
  };

  const fetchInventory = async () => {
    setLoading(true);
    let query = supabase.from('inventory').select('*, product:products(*), supplier:suppliers(*)');

    if (search) {
      const { data: prods } = await supabase.from('products').select('id').ilike('name', `%${search}%`);
      if (prods && prods.length > 0) {
        query = query.in('product_id', prods.map(p => p.id));
      } else {
        setInventory([]);
        setLoading(false);
        return;
      }
    }

    if (filter === 'low') query = query.lt('quantity', 20);
    if (filter === 'out') query = query.lte('quantity', 0);

    const from = (page - 1) * perPage;
    const { data } = await query.range(from, from + perPage - 1);
    if (data) setInventory(data as InventoryItem[]);
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (editItem) {
      const { error } = await supabase.from('inventory').update({
        quantity: form.quantity,
        low_stock_threshold: form.low_stock_threshold,
        supplier_id: form.supplier_id || null,
        last_restocked: new Date().toISOString(),
      }).eq('id', editItem.id);
      if (error) { addToast('Failed to update', 'error'); return; }
      addToast('Inventory updated', 'success');
    }
    setShowModal(false);
    setEditItem(null);
    fetchInventory();
  };

  const openEdit = (item: InventoryItem) => {
    setEditItem(item);
    setForm({ quantity: item.quantity, low_stock_threshold: item.low_stock_threshold, supplier_id: item.supplier_id || '' });
    setShowModal(true);
  };

  const lowStockCount = inventory.filter(i => i.quantity > 0 && i.quantity <= i.low_stock_threshold).length;
  const outOfStock = inventory.filter(i => i.quantity <= 0).length;

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white flex items-center gap-2">
            <Warehouse size={24} /> Inventory
          </h1>
          <p className="text-surface-500 text-sm">Track and manage your stock levels</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 rounded-lg flex items-center justify-center"><Package size={20} /></div>
          <div><p className="text-2xl font-bold text-surface-900 dark:text-white">{inventory.length}</p><p className="text-xs text-surface-500">Total Items</p></div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-warning-100 text-warning-600 dark:bg-warning-900/30 dark:text-warning-400 rounded-lg flex items-center justify-center"><AlertTriangle size={20} /></div>
          <div><p className="text-2xl font-bold text-warning-600">{lowStockCount}</p><p className="text-xs text-surface-500">Low Stock</p></div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-error-100 text-error-600 dark:bg-error-900/30 dark:text-error-400 rounded-lg flex items-center justify-center"><AlertTriangle size={20} /></div>
          <div><p className="text-2xl font-bold text-error-600">{outOfStock}</p><p className="text-xs text-surface-500">Out of Stock</p></div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 bg-white dark:bg-surface-800 rounded-lg border border-surface-300 dark:border-surface-600 px-3 py-2 flex-1">
          <Search size={16} className="text-surface-400" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search inventory..." className="bg-transparent text-sm focus:outline-none w-full text-surface-900 dark:text-surface-100" />
        </div>
        <select value={filter} onChange={e => { setFilter(e.target.value as typeof filter); setPage(1); }} className="select-field w-auto">
          <option value="all">All Items</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
      </div>

      {loading ? (
        <div className="card p-8 text-center"><div className="animate-pulse space-y-3">{Array.from({length:5}).map((_,i)=><div key={i} className="h-10 bg-surface-200 dark:bg-surface-700 rounded" />)}</div></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-surface-500 border-b border-surface-200 dark:border-surface-700">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Quantity</th>
                  <th className="px-4 py-3 font-medium">Threshold</th>
                  <th className="px-4 py-3 font-medium">Supplier</th>
                  <th className="px-4 py-3 font-medium">Last Restocked</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  {(profile?.role === 'admin' || profile?.role === 'staff') && <th className="px-4 py-3 font-medium">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => (
                  <tr key={item.id} className="table-row">
                    <td className="px-4 py-3 text-sm font-medium text-surface-900 dark:text-surface-100">{item.product?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm font-bold text-surface-900 dark:text-surface-100">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-400">{item.low_stock_threshold}</td>
                    <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-400">{item.supplier?.name || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-surface-500">{formatDate(item.last_restocked)}</td>
                    <td className="px-4 py-3">
                      {item.quantity <= 0 ? <span className="badge-error">Out of Stock</span> :
                       item.quantity <= item.low_stock_threshold ? <span className="badge-warning">Low Stock</span> :
                       <span className="badge-success">In Stock</span>}
                    </td>
                    {(profile?.role === 'admin' || profile?.role === 'staff') && (
                      <td className="px-4 py-3">
                        <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 text-primary-600 dark:text-primary-400">
                          <Edit2 size={14} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
                {inventory.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-surface-400">No inventory items found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination currentPage={page} totalPages={10} onPageChange={setPage} />

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditItem(null); }} title="Edit Inventory">
        {editItem && (
          <div className="space-y-4">
            <div className="p-3 bg-surface-50 dark:bg-surface-800 rounded-lg">
              <p className="text-sm font-medium text-surface-900 dark:text-surface-100">{editItem.product?.name}</p>
              <p className="text-xs text-surface-500">Current stock: {editItem.quantity}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Quantity</label>
              <input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Low Stock Threshold</label>
              <input type="number" value={form.low_stock_threshold} onChange={e => setForm(f => ({ ...f, low_stock_threshold: Number(e.target.value) }))} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Supplier</label>
              <select value={form.supplier_id} onChange={e => setForm(f => ({ ...f, supplier_id: e.target.value }))} className="select-field">
                <option value="">Select supplier</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSubmit} className="btn-primary flex-1">Update Inventory</button>
              <button onClick={() => { setShowModal(false); setEditItem(null); }} className="btn-secondary">Cancel</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
