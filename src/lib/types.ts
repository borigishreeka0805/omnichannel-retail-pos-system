export type UserRole = 'admin' | 'staff' | 'customer';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar_url: string;
  loyalty_points: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  compare_price: number;
  category_id: string;
  category?: Category;
  image_url: string;
  barcode: string;
  stock: number;
  rating: number;
  review_count: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface InventoryItem {
  id: string;
  product_id: string;
  product?: Product;
  quantity: number;
  low_stock_threshold: number;
  supplier_id: string;
  supplier?: Supplier;
  last_restocked: string;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  customer?: Profile;
  staff_id: string | null;
  status: OrderStatus;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  payment_method: string;
  payment_status: PaymentStatus;
  notes: string;
  order_items?: OrderItem[];
  created_at: string;
  updated_at: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product?: Product;
  quantity: number;
  unit_price: number;
  total: number;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  order?: Order;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transaction_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export type PaymentMethod = 'cash' | 'card' | 'upi' | 'wallet' | 'bank_transfer';

export interface CustomerActivity {
  id: string;
  customer_id: string;
  customer?: Profile;
  action: string;
  details: Record<string, unknown>;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  is_read: boolean;
  created_at: string;
}

export interface StoreSettings {
  id: string;
  store_name: string;
  address: string;
  phone: string;
  email: string;
  tax_rate: number;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  discount: number;
}

export interface WishlistItem {
  product: Product;
  added_at: string;
}
