import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Moon, Sun, ShoppingCart, User, LogOut, ChevronDown } from 'lucide-react';

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { profile, signOut } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setShowProfile(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotif(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const initials = profile?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-surface-900/80 backdrop-blur-md border-b border-surface-200 dark:border-surface-800">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <button onClick={onMenuToggle} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 lg:hidden">
            <Menu size={20} className="text-surface-600 dark:text-surface-400" />
          </button>
          <form onSubmit={handleSearch} className="hidden sm:flex items-center gap-2 bg-surface-100 dark:bg-surface-800 rounded-lg px-3 py-2 w-80">
            <Search size={16} className="text-surface-400" />
            <input
              type="text"
              placeholder="Search products, orders..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent text-sm text-surface-900 dark:text-surface-100 placeholder-surface-400 focus:outline-none w-full"
            />
          </form>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/pos')} className="relative p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            <ShoppingCart size={20} className="text-surface-600 dark:text-surface-400" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </button>

          <button onClick={toggleDarkMode} className="p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
            {darkMode ? <Sun size={20} className="text-surface-400" /> : <Moon size={20} className="text-surface-600" />}
          </button>

          <div ref={notifRef} className="relative">
            <button onClick={() => setShowNotif(!showNotif)} className="relative p-2 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <Bell size={20} className="text-surface-600 dark:text-surface-400" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error-500 rounded-full" />
            </button>
            {showNotif && (
              <div className="absolute right-0 top-12 w-80 bg-white dark:bg-surface-800 rounded-xl shadow-elevated border border-surface-200 dark:border-surface-700 animate-slide-down">
                <div className="p-4 border-b border-surface-200 dark:border-surface-700">
                  <h3 className="font-semibold text-surface-900 dark:text-surface-100">Notifications</h3>
                </div>
                <div className="p-2">
                  {[
                    { title: 'New order received', desc: 'Order #ORD-20260526-1 placed', time: '2 min ago', type: 'success' },
                    { title: 'Low stock alert', desc: '5 products below threshold', time: '15 min ago', type: 'warning' },
                    { title: 'Payment received', desc: '$1,250.00 from customer', time: '1 hr ago', type: 'info' },
                  ].map((n, i) => (
                    <div key={i} className="p-3 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors cursor-pointer">
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 mt-2 rounded-full ${
                          n.type === 'success' ? 'bg-accent-500' : n.type === 'warning' ? 'bg-warning-500' : 'bg-primary-500'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-surface-900 dark:text-surface-100">{n.title}</p>
                          <p className="text-xs text-surface-500 mt-0.5">{n.desc}</p>
                          <p className="text-xs text-surface-400 mt-1">{n.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div ref={profileRef} className="relative ml-1">
            <button
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
            >
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-semibold">{initials}</span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-surface-900 dark:text-surface-100 leading-tight">{profile?.full_name || 'User'}</p>
                <p className="text-xs text-surface-500 capitalize">{profile?.role || 'customer'}</p>
              </div>
              <ChevronDown size={14} className="text-surface-400 hidden md:block" />
            </button>
            {showProfile && (
              <div className="absolute right-0 top-12 w-56 bg-white dark:bg-surface-800 rounded-xl shadow-elevated border border-surface-200 dark:border-surface-700 animate-slide-down">
                <div className="p-2">
                  <button onClick={() => { navigate('/settings'); setShowProfile(false); }} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors text-left">
                    <User size={16} className="text-surface-500" />
                    <span className="text-sm text-surface-700 dark:text-surface-300">Profile Settings</span>
                  </button>
                  <button onClick={async () => { await signOut(); navigate('/login'); }} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-surface-50 dark:hover:bg-surface-700 transition-colors text-left">
                    <LogOut size={16} className="text-error-500" />
                    <span className="text-sm text-error-600 dark:text-error-400">Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
