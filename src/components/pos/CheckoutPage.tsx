import { useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import { formatCurrency, generateOrderNumber } from '../../lib/utils';
import type { PaymentMethod } from '../../lib/types';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Wallet, Smartphone, Banknote, ArrowLeft, Loader2, Receipt, Tag, X } from 'lucide-react';

const paymentMethods: { id: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { id: 'cash', label: 'Cash', icon: Banknote },
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
];

export default function CheckoutPage() {
  const { items, subtotal, totalDiscount, clearCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [cashReceived, setCashReceived] = useState('');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const tax = subtotal * 0.085;
  const codeDiscount = subtotal * appliedDiscount / 100;
  const total = subtotal - totalDiscount - codeDiscount + tax;
  const change = Number(cashReceived) - total;

  const applyDiscount = () => {
    const codes: Record<string, number> = { 'SAVE10': 10, 'SAVE20': 20, 'FLAT15': 15 };
    const disc = codes[discountCode.toUpperCase()];
    if (disc) {
      setAppliedDiscount(disc);
      addToast(`${disc}% discount applied!`, 'success');
    } else {
      addToast('Invalid discount code', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      addToast('Cart is empty', 'error');
      return;
    }
    setLoading(true);
    try {
      const orderNumber = generateOrderNumber();
      const orderData: Record<string, any> = {
        order_number: orderNumber,
        customer_id: user?.id,
        status: 'pending',
        subtotal,
        tax,
        discount: totalDiscount + codeDiscount,
        total,
        payment_method: paymentMethod,
        payment_status: 'paid',
        notes,
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert(orderData)
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
        total: item.product.price * item.quantity * (1 - item.discount / 100),
      }));

      const { error: itemsError } = await supabase.from('order_items').insert(orderItems);
      if (itemsError) throw itemsError;

      const { error: paymentError } = await supabase.from('payments').insert({
        order_id: order.id,
        amount: total,
        method: paymentMethod,
        status: 'completed',
        transaction_id: `TXN-${Date.now()}`,
      });
      if (paymentError) throw paymentError;

      clearCart();
      addToast('Order placed successfully!', 'success');
      navigate('/pos/success', { state: { orderNumber, total, paymentMethod, items } });
    } catch (err: any) {
      addToast(err?.message || 'Failed to place order', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      <button onClick={() => navigate('/pos')} className="flex items-center gap-2 text-sm text-surface-600 hover:text-surface-900 mb-4 dark:text-surface-400">
        <ArrowLeft size={16} /> Back to POS
      </button>

      <h1 className="text-2xl font-bold text-surface-900 dark:text-white mb-6 flex items-center gap-2">
        <Receipt size={24} /> Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Payment Method</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {paymentMethods.map(pm => (
                <button
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-4 rounded-xl border-2 transition-all text-center ${
                    paymentMethod === pm.id
                      ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-surface-200 hover:border-surface-300 dark:border-surface-700'
                  }`}
                >
                  <pm.icon size={24} className={`mx-auto mb-2 ${paymentMethod === pm.id ? 'text-primary-600' : 'text-surface-400'}`} />
                  <span className={`text-sm font-medium ${paymentMethod === pm.id ? 'text-primary-700 dark:text-primary-400' : 'text-surface-600 dark:text-surface-400'}`}>
                    {pm.label}
                  </span>
                </button>
              ))}
            </div>

            {paymentMethod === 'cash' && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-1.5">Amount Received</label>
                  <input type="number" value={cashReceived} onChange={e => setCashReceived(e.target.value)} placeholder="0.00" className="input-field" />
                </div>
                {Number(cashReceived) > 0 && (
                  <div className={`text-sm font-medium ${change >= 0 ? 'text-accent-600' : 'text-error-600'}`}>
                    Change: {formatCurrency(Math.max(0, change))}
                  </div>
                )}
              </div>
            )}

            {paymentMethod === 'card' && (
              <div className="mt-4 space-y-3">
                <input type="text" value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="Card Number" className="input-field" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="MM/YY" className="input-field" />
                  <input type="text" placeholder="CVV" className="input-field" />
                </div>
              </div>
            )}

            {paymentMethod === 'upi' && (
              <div className="mt-4">
                <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="UPI ID (e.g. user@upi)" className="input-field" />
              </div>
            )}

            {paymentMethod === 'wallet' && (
              <div className="mt-4 p-3 bg-surface-50 dark:bg-surface-800 rounded-lg text-sm text-surface-600 dark:text-surface-400">
                Wallet Balance: {formatCurrency(5000)}
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-3">Discount Code</h3>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-400" />
                <input type="text" value={discountCode} onChange={e => setDiscountCode(e.target.value)} placeholder="Enter code (try SAVE10)" className="input-field pl-9" />
              </div>
              <button onClick={applyDiscount} className="btn-secondary">Apply</button>
            </div>
            {appliedDiscount > 0 && (
              <div className="mt-2 flex items-center gap-2 text-sm text-accent-600 dark:text-accent-400">
                <Tag size={14} /> {appliedDiscount}% discount applied
                <button onClick={() => { setAppliedDiscount(0); setDiscountCode(''); }}><X size={14} /></button>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-3">Notes</h3>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Special instructions..." className="input-field h-20 resize-none" />
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="card p-6 sticky top-24">
            <h3 className="font-semibold text-surface-900 dark:text-white mb-4">Order Summary</h3>
            <div className="space-y-3 mb-4">
              {items.map(item => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span className="text-surface-600 dark:text-surface-400 truncate flex-1 mr-2">{item.product.name} x{item.quantity}</span>
                  <span className="text-surface-900 dark:text-surface-100 font-medium">{formatCurrency(item.product.price * item.quantity * (1 - item.discount / 100))}</span>
                </div>
              ))}
            </div>
            <div className="space-y-2 pt-4 border-t border-surface-200 dark:border-surface-700">
              <div className="flex justify-between text-sm text-surface-500">
                <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-surface-500">
                <span>Item Discounts</span><span>-{formatCurrency(totalDiscount)}</span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-sm text-accent-600 dark:text-accent-400">
                  <span>Code Discount ({appliedDiscount}%)</span><span>-{formatCurrency(codeDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm text-surface-500">
                <span>Tax (8.5%)</span><span>{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-surface-900 dark:text-white pt-3 border-t border-surface-200 dark:border-surface-700">
                <span>Total</span><span>{formatCurrency(total)}</span>
              </div>
            </div>
            <button onClick={handlePlaceOrder} disabled={loading || items.length === 0} className="btn-primary w-full py-3 mt-4 flex items-center justify-center gap-2">
              {loading ? <Loader2 size={18} className="animate-spin" /> : `Place Order - ${formatCurrency(total)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
