import { useState, useEffect } from 'react';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { formatCurrency } from '../../lib/utils';
import type { Product, Category } from '../../lib/types';
import { Search, Plus, Minus, Trash2, Barcode, ShoppingCart, ArrowRight, X, Tag } from 'lucide-react';

export default function POSPage() {
  const { items, addItem, removeItem, updateQuantity, updateDiscount, subtotal, totalDiscount, itemCount, clearCart } = useCart();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [prodRes, catRes] = await Promise.all([
        supabase.from('products').select('*, category:categories(*)').eq('is_active', true).limit(200),
        supabase.from('categories').select('*'),
      ]);
      if (prodRes.data) setProducts(prodRes.data);
      if (catRes.data) setCategories(catRes.data);
      setLoading(false);
    };
    fetchData();
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode.includes(search);
    const matchesCategory = !selectedCategory || p.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleBarcode = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.barcode === barcode);
    if (product) {
      addItem(product);
      setBarcode('');
    }
  };

  const tax = subtotal * 0.085;
  const total = subtotal - totalDiscount + tax;

  return (
    <div className="animate-fade-in h-[calc(100vh-7rem)] flex flex-col lg:flex-row gap-4">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <form onSubmit={handleBarcode} className="flex items-center gap-2 bg-white dark:bg-surface-800 rounded-lg border border-surface-300 dark:border-surface-600 px-3 py-2 w-full sm:w-64">
            <Barcode size={16} className="text-surface-400" />
            <input
              type="text"
              value={barcode}
              onChange={e => setBarcode(e.target.value)}
              placeholder="Scan barcode..."
              className="bg-transparent text-sm focus:outline-none w-full text-surface-900 dark:text-surface-100"
            />
          </form>
          <div className="flex items-center gap-2 bg-white dark:bg-surface-800 rounded-lg border border-surface-300 dark:border-surface-600 px-3 py-2 flex-1">
            <Search size={16} className="text-surface-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="bg-transparent text-sm focus:outline-none w-full text-surface-900 dark:text-surface-100"
            />
            {search && <button onClick={() => setSearch('')}><X size={14} className="text-surface-400" /></button>}
          </div>
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              !selectedCategory ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat.id ? 'bg-primary-600 text-white' : 'bg-surface-100 text-surface-600 hover:bg-surface-200 dark:bg-surface-800 dark:text-surface-400'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="card p-3 animate-pulse">
                  <div className="h-24 bg-surface-200 dark:bg-surface-700 rounded-lg mb-2" />
                  <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-3/4 mb-1" />
                  <div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map(product => (
                <div key={product.id} className="card-hover p-3 cursor-pointer group" onClick={() => addItem(product)}>
                  <div className="h-24 bg-surface-100 dark:bg-surface-700 rounded-lg mb-2 overflow-hidden">
                    {product.image_url ? (
                      <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-surface-400">
                        <ShoppingCart size={24} />
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-medium text-surface-900 dark:text-surface-100 truncate">{product.name}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{formatCurrency(product.price)}</span>
                    <span className="text-[10px] text-surface-400">Stock: {product.stock}</span>
                  </div>
                  <button className="mt-2 w-full bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1">
                    <Plus size={12} /> Add
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="w-full lg:w-96 card flex flex-col">
        <div className="p-4 border-b border-surface-200 dark:border-surface-700">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
              <ShoppingCart size={18} /> Cart
            </h3>
            {items.length > 0 && (
              <button onClick={clearCart} className="text-xs text-error-600 hover:text-error-700 flex items-center gap-1 dark:text-error-400">
                <Trash2 size={12} /> Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="text-center py-12 text-surface-400">
              <ShoppingCart size={40} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm">Cart is empty</p>
              <p className="text-xs mt-1">Add products to start</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.product.id} className="flex gap-3 p-3 bg-surface-50 dark:bg-surface-800/50 rounded-lg">
                <div className="w-12 h-12 bg-surface-200 dark:bg-surface-700 rounded-lg flex-shrink-0 overflow-hidden">
                  {item.product.image_url ? (
                    <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-surface-400"><ShoppingCart size={14} /></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate">{item.product.name}</p>
                  <p className="text-xs text-surface-500">{formatCurrency(item.product.price)} each</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <button onClick={() => updateQuantity(item.product.id, item.quantity - 1)} className="w-6 h-6 rounded bg-surface-200 dark:bg-surface-700 flex items-center justify-center hover:bg-surface-300 dark:hover:bg-surface-600">
                      <Minus size={10} />
                    </button>
                    <span className="text-sm font-medium w-6 text-center text-surface-900 dark:text-surface-100">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product.id, item.quantity + 1)} className="w-6 h-6 rounded bg-surface-200 dark:bg-surface-700 flex items-center justify-center hover:bg-surface-300 dark:hover:bg-surface-600">
                      <Plus size={10} />
                    </button>
                    <div className="ml-auto flex items-center gap-1">
                      <Tag size={10} className="text-surface-400" />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={item.discount}
                        onChange={e => updateDiscount(item.product.id, Number(e.target.value))}
                        className="w-12 text-xs text-center bg-transparent border-b border-surface-300 dark:border-surface-600 text-surface-700 dark:text-surface-300 focus:border-primary-500 outline-none"
                        placeholder="%"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end justify-between">
                  <button onClick={() => removeItem(item.product.id)} className="text-surface-400 hover:text-error-500">
                    <X size={14} />
                  </button>
                  <span className="text-sm font-bold text-surface-900 dark:text-surface-100">
                    {formatCurrency(item.product.price * item.quantity * (1 - item.discount / 100))}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-surface-200 dark:border-surface-700 space-y-2">
          <div className="flex justify-between text-sm text-surface-500">
            <span>Subtotal ({itemCount} items)</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-surface-500">
            <span>Discount</span>
            <span>-{formatCurrency(totalDiscount)}</span>
          </div>
          <div className="flex justify-between text-sm text-surface-500">
            <span>Tax (8.5%)</span>
            <span>{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-surface-900 dark:text-white pt-2 border-t border-surface-200 dark:border-surface-700">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <button
            onClick={() => navigate('/pos/checkout')}
            disabled={items.length === 0}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2"
          >
            Checkout <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
