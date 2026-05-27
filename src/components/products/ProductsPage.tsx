import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency } from '../../lib/utils';
import type { Product, Category } from '../../lib/types';
import Pagination from '../ui/Pagination';
import Modal from '../ui/Modal';
import { Search, Star, Heart, ShoppingCart, Eye, Grid3X3, List, Plus, X, Package } from 'lucide-react';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const { addItem } = useCart();
  const { addToast } = useToast();
  const perPage = 20;

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, search, selectedCategory, sortBy]);

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*');
    if (data) setCategories(data);
  };

  const fetchProducts = async () => {
    setLoading(true);
    let query = supabase.from('products').select('*, category:categories(*)', { count: 'exact' }).eq('is_active', true);

    if (search) query = query.ilike('name', `%${search}%`);
    if (selectedCategory) query = query.eq('category_id', selectedCategory);

    query = query.order(sortBy === 'price_low' ? 'price' : sortBy === 'price_high' ? 'price' : sortBy === 'rating' ? 'rating' : 'name',
      { ascending: sortBy === 'price_low' || sortBy === 'name' });

    if (sortBy === 'price_high') query = query.order('price', { ascending: false });

    const from = (page - 1) * perPage;
    query = query.range(from, from + perPage - 1);

    const { data, count } = await query;
    if (data) setProducts(data);
    if (count) setTotal(count);
    setLoading(false);
  };

  const totalPages = Math.ceil(total / perPage);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        addToast('Removed from wishlist', 'info');
      } else {
        next.add(id);
        addToast('Added to wishlist', 'success');
      }
      return next;
    });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Products</h1>
          <p className="text-surface-500 text-sm">{total} products available</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30' : 'text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`}>
            <Grid3X3 size={18} />
          </button>
          <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30' : 'text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800'}`}>
            <List size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 bg-white dark:bg-surface-800 rounded-lg border border-surface-300 dark:border-surface-600 px-3 py-2 flex-1">
          <Search size={16} className="text-surface-400" />
          <input type="text" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search products..." className="bg-transparent text-sm focus:outline-none w-full text-surface-900 dark:text-surface-100" />
          {search && <button onClick={() => setSearch('')}><X size={14} className="text-surface-400" /></button>}
        </div>
        <select value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setPage(1); }} className="select-field w-auto">
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="select-field w-auto">
          <option value="name">Name A-Z</option>
          <option value="price_low">Price: Low to High</option>
          <option value="price_high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="card animate-pulse"><div className="h-40 bg-surface-200 dark:bg-surface-700" /><div className="p-3 space-y-2"><div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-3/4" /><div className="h-3 bg-surface-200 dark:bg-surface-700 rounded w-1/2" /></div></div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <Package size={48} className="mx-auto mb-4 opacity-50" />
          <p>No products found</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {products.map(product => (
            <div key={product.id} className="card-hover group">
              <div className="relative h-40 bg-surface-100 dark:bg-surface-700 overflow-hidden">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-surface-400"><Package size={32} /></div>
                )}
                <button onClick={() => toggleWishlist(product.id)} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/80 dark:bg-surface-800/80 flex items-center justify-center hover:bg-white transition-colors">
                  <Heart size={14} className={wishlist.has(product.id) ? 'text-error-500 fill-error-500' : 'text-surface-400'} />
                </button>
                {product.compare_price > product.price && (
                  <span className="absolute top-2 left-2 bg-error-500 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {Math.round((1 - product.price / product.compare_price) * 100)}% OFF
                  </span>
                )}
              </div>
              <div className="p-3">
                <p className="text-xs text-surface-400 mb-0.5">{product.category?.name}</p>
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate mb-1">{product.name}</p>
                <div className="flex items-center gap-1 mb-1">
                  <Star size={10} className="text-warning-500 fill-warning-500" />
                  <span className="text-[10px] text-surface-500">{product.rating} ({product.review_count})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-primary-600 dark:text-primary-400">{formatCurrency(product.price)}</span>
                  {product.compare_price > product.price && (
                    <span className="text-xs text-surface-400 line-through">{formatCurrency(product.compare_price)}</span>
                  )}
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => addItem(product)} className="flex-1 bg-primary-600 hover:bg-primary-700 text-white text-xs font-medium py-1.5 rounded-lg transition-colors flex items-center justify-center gap-1">
                    <Plus size={12} /> Add
                  </button>
                  <button onClick={() => setSelectedProduct(product)} className="p-1.5 rounded-lg border border-surface-300 dark:border-surface-600 hover:bg-surface-50 dark:hover:bg-surface-800 transition-colors">
                    <Eye size={14} className="text-surface-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-surface-500 border-b border-surface-200 dark:border-surface-700">
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Rating</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} className="table-row">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-100 dark:bg-surface-700 overflow-hidden flex-shrink-0">
                        {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package size={14} className="text-surface-400" /></div>}
                      </div>
                      <span className="text-sm font-medium text-surface-900 dark:text-surface-100 truncate max-w-[200px]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-400">{p.category?.name}</td>
                  <td className="px-4 py-3">
                    <span className="text-sm font-medium text-primary-600 dark:text-primary-400">{formatCurrency(p.price)}</span>
                    {p.compare_price > p.price && <span className="text-xs text-surface-400 line-through ml-1">{formatCurrency(p.compare_price)}</span>}
                  </td>
                  <td className="px-4 py-3"><span className="flex items-center gap-1 text-sm"><Star size={12} className="text-warning-500 fill-warning-500" />{p.rating}</span></td>
                  <td className="px-4 py-3 text-sm text-surface-600 dark:text-surface-400">{p.stock}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => addItem(p)} className="p-1.5 rounded-lg hover:bg-primary-50 dark:hover:bg-primary-900/30 text-primary-600 dark:text-primary-400"><ShoppingCart size={14} /></button>
                      <button onClick={() => toggleWishlist(p.id)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"><Heart size={14} className={wishlist.has(p.id) ? 'text-error-500 fill-error-500' : 'text-surface-400'} /></button>
                      <button onClick={() => setSelectedProduct(p)} className="p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800"><Eye size={14} className="text-surface-400" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={!!selectedProduct} onClose={() => setSelectedProduct(null)} title="Product Details" size="lg">
        {selectedProduct && (
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="w-full sm:w-64 h-64 bg-surface-100 dark:bg-surface-700 rounded-xl overflow-hidden flex-shrink-0">
              {selectedProduct.image_url ? (
                <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-surface-400"><Package size={48} /></div>
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs text-surface-400 mb-1">{selectedProduct.category?.name}</p>
              <h3 className="text-xl font-bold text-surface-900 dark:text-white mb-2">{selectedProduct.name}</h3>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < Math.round(selectedProduct.rating) ? 'text-warning-500 fill-warning-500' : 'text-surface-300'} />)}</div>
                <span className="text-sm text-surface-500">({selectedProduct.review_count} reviews)</span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">{formatCurrency(selectedProduct.price)}</span>
                {selectedProduct.compare_price > selectedProduct.price && (
                  <span className="text-lg text-surface-400 line-through">{formatCurrency(selectedProduct.compare_price)}</span>
                )}
              </div>
              <p className="text-sm text-surface-600 dark:text-surface-400 mb-4">{selectedProduct.description}</p>
              <div className="flex items-center gap-4 text-sm text-surface-500 mb-4">
                <span>Stock: <strong className="text-surface-900 dark:text-surface-100">{selectedProduct.stock}</strong></span>
                <span>Barcode: <strong className="text-surface-900 dark:text-surface-100">{selectedProduct.barcode}</strong></span>
              </div>
              <div className="flex gap-3">
                <button onClick={() => { addItem(selectedProduct); setSelectedProduct(null); addToast('Added to cart', 'success'); }} className="btn-primary flex items-center gap-2">
                  <ShoppingCart size={16} /> Add to Cart
                </button>
                <button onClick={() => toggleWishlist(selectedProduct.id)} className="btn-outline flex items-center gap-2">
                  <Heart size={16} className={wishlist.has(selectedProduct.id) ? 'text-error-500 fill-error-500' : ''} /> Wishlist
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
