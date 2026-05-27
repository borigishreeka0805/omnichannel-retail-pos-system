import { useLocation, useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../lib/utils';
import { CheckCircle2, Printer, ShoppingCart, ClipboardList } from 'lucide-react';

export default function PaymentSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderNumber, total, paymentMethod, items } = (location.state as {
    orderNumber?: string;
    total?: number;
    paymentMethod?: string;
    items?: { product: { name: string }; quantity: number }[];
  }) || {};

  return (
    <div className="animate-fade-in max-w-lg mx-auto py-12 text-center">
      <div className="w-20 h-20 bg-accent-100 dark:bg-accent-900/30 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-in">
        <CheckCircle2 size={48} className="text-accent-600" />
      </div>
      <h1 className="text-3xl font-bold text-surface-900 dark:text-white mb-2">Payment Successful!</h1>
      <p className="text-surface-500 mb-8">Your order has been placed successfully</p>

      <div className="card p-6 text-left mb-6">
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-surface-200 dark:border-surface-700">
          <div>
            <p className="text-xs text-surface-500">Order Number</p>
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">{orderNumber || 'N/A'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-surface-500">Amount Paid</p>
            <p className="text-lg font-bold text-surface-900 dark:text-white">{formatCurrency(total || 0)}</p>
          </div>
        </div>

        {items && items.length > 0 && (
          <div className="space-y-2 mb-4">
            {items.slice(0, 5).map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-surface-600 dark:text-surface-400">{item.product.name} x{item.quantity}</span>
              </div>
            ))}
            {items.length > 5 && <p className="text-xs text-surface-400">+{items.length - 5} more items</p>}
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-surface-500">
          <span>Payment Method:</span>
          <span className="font-medium text-surface-700 dark:text-surface-300 capitalize">{paymentMethod || 'cash'}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <button onClick={() => navigate('/pos')} className="btn-primary flex items-center justify-center gap-2">
          <ShoppingCart size={16} /> New Sale
        </button>
        <button onClick={() => navigate('/orders')} className="btn-secondary flex items-center justify-center gap-2">
          <ClipboardList size={16} /> View Orders
        </button>
        <button onClick={() => window.print()} className="btn-outline flex items-center justify-center gap-2">
          <Printer size={16} /> Print Receipt
        </button>
      </div>
    </div>
  );
}
