import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { User, Store, Bell, Shield, Palette, Save, Moon, Sun } from 'lucide-react';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'store', label: 'Store', icon: Store },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

export default function SettingsPage() {
  const { profile, updateProfile } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('profile');
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({
    full_name: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
  });

  const [storeForm, setStoreForm] = useState({
    store_name: 'RetailPOS Store',
    address: '123 Commerce Street, Business District',
    phone: '+1-800-RETAIL',
    email: 'admin@retailpos.com',
    tax_rate: '8.5',
    currency: 'USD',
  });

  const [notifSettings, setNotifSettings] = useState({
    order_updates: true,
    low_stock: true,
    payment_received: true,
    new_customer: false,
    daily_report: true,
  });

  const [securityForm, setSecurityForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await updateProfile(profileForm);
    setSaving(false);
    if (error) { addToast('Failed to update profile', 'error'); return; }
    addToast('Profile updated successfully', 'success');
  };

  const handleSaveStore = () => {
    addToast('Store settings saved', 'success');
  };

  const handleSaveSecurity = () => {
    if (securityForm.new_password !== securityForm.confirm_password) {
      addToast('Passwords do not match', 'error');
      return;
    }
    if (securityForm.new_password.length < 6) {
      addToast('Password must be at least 6 characters', 'error');
      return;
    }
    addToast('Password updated successfully', 'success');
    setSecurityForm({ current_password: '', new_password: '', confirm_password: '' });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Settings</h1>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-56 flex-shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                    : 'text-surface-600 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-800'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 max-w-2xl">
          {activeTab === 'profile' && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Profile Settings</h3>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400 rounded-xl flex items-center justify-center text-xl font-bold">
                  {profileForm.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="font-medium text-surface-900 dark:text-white">{profileForm.full_name}</p>
                  <p className="text-sm text-surface-500 capitalize">{profile?.role}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Full Name</label>
                  <input type="text" value={profileForm.full_name} onChange={e => setProfileForm(f => ({ ...f, full_name: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Email</label>
                  <input type="email" value={profileForm.email} disabled className="input-field bg-surface-50 dark:bg-surface-800" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Phone</label>
                  <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))} className="input-field" />
                </div>
                <button onClick={handleSaveProfile} disabled={saving} className="btn-primary flex items-center gap-2">
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'store' && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Store Settings</h3>
              <div className="space-y-4">
                <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Store Name</label><input type="text" value={storeForm.store_name} onChange={e => setStoreForm(f => ({ ...f, store_name: e.target.value }))} className="input-field" /></div>
                <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Address</label><input type="text" value={storeForm.address} onChange={e => setStoreForm(f => ({ ...f, address: e.target.value }))} className="input-field" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Phone</label><input type="text" value={storeForm.phone} onChange={e => setStoreForm(f => ({ ...f, phone: e.target.value }))} className="input-field" /></div>
                  <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Email</label><input type="email" value={storeForm.email} onChange={e => setStoreForm(f => ({ ...f, email: e.target.value }))} className="input-field" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Tax Rate (%)</label><input type="number" value={storeForm.tax_rate} onChange={e => setStoreForm(f => ({ ...f, tax_rate: e.target.value }))} className="input-field" /></div>
                  <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Currency</label><select value={storeForm.currency} onChange={e => setStoreForm(f => ({ ...f, currency: e.target.value }))} className="select-field"><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="INR">INR</option></select></div>
                </div>
                <button onClick={handleSaveStore} className="btn-primary flex items-center gap-2"><Save size={16} /> Save Settings</button>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Notification Settings</h3>
              <div className="space-y-4">
                {Object.entries(notifSettings).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-sm font-medium text-surface-900 dark:text-surface-100 capitalize">{key.replace(/_/g, ' ')}</p>
                    </div>
                    <button
                      onClick={() => setNotifSettings(s => ({ ...s, [key]: !value }))}
                      className={`relative w-11 h-6 rounded-full transition-colors ${value ? 'bg-primary-600' : 'bg-surface-300 dark:bg-surface-600'}`}
                    >
                      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${value ? 'translate-x-5' : ''}`} />
                    </button>
                  </div>
                ))}
                <button onClick={() => addToast('Notification settings saved', 'success')} className="btn-primary flex items-center gap-2"><Save size={16} /> Save Settings</button>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Security Settings</h3>
              <div className="space-y-4">
                <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Current Password</label><input type="password" value={securityForm.current_password} onChange={e => setSecurityForm(f => ({ ...f, current_password: e.target.value }))} className="input-field" /></div>
                <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">New Password</label><input type="password" value={securityForm.new_password} onChange={e => setSecurityForm(f => ({ ...f, new_password: e.target.value }))} className="input-field" /></div>
                <div><label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Confirm New Password</label><input type="password" value={securityForm.confirm_password} onChange={e => setSecurityForm(f => ({ ...f, confirm_password: e.target.value }))} className="input-field" /></div>
                <button onClick={handleSaveSecurity} className="btn-primary flex items-center gap-2"><Save size={16} /> Update Password</button>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-4">Appearance</h3>
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-medium text-surface-900 dark:text-surface-100 mb-3">Theme</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => darkMode && toggleDarkMode()}
                      className={`p-4 rounded-xl border-2 transition-all text-center ${!darkMode ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-surface-200 dark:border-surface-700'}`}
                    >
                      <Sun size={24} className="mx-auto mb-2 text-warning-500" />
                      <span className="text-sm font-medium text-surface-900 dark:text-surface-100">Light</span>
                    </button>
                    <button
                      onClick={() => !darkMode && toggleDarkMode()}
                      className={`p-4 rounded-xl border-2 transition-all text-center ${darkMode ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-surface-200 dark:border-surface-700'}`}
                    >
                      <Moon size={24} className="mx-auto mb-2 text-primary-400" />
                      <span className="text-sm font-medium text-surface-900 dark:text-surface-100">Dark</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
