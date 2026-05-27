/*
  # Create Core Tables for Omnichannel Retail POS System

  1. New Tables
    - `profiles` - User profiles with role-based access (admin, staff, customer)
      - `id` (uuid, primary key, references auth.users)
      - `full_name` (text)
      - `email` (text, unique)
      - `phone` (text)
      - `role` (text, default 'customer')
      - `avatar_url` (text)
      - `loyalty_points` (integer, default 0)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `categories` - Product categories
      - `id` (uuid, primary key)
      - `name` (text)
      - `slug` (text, unique)
      - `description` (text)
      - `image_url` (text)
      - `created_at` (timestamptz)

    - `products` - Product catalog with 500+ demo items
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `price` (numeric)
      - `compare_price` (numeric)
      - `category_id` (uuid, references categories)
      - `image_url` (text)
      - `barcode` (text, unique)
      - `stock` (integer)
      - `rating` (numeric, default 0)
      - `review_count` (integer, default 0)
      - `is_active` (boolean, default true)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `inventory` - Inventory tracking
      - `id` (uuid, primary key)
      - `product_id` (uuid, references products)
      - `quantity` (integer)
      - `low_stock_threshold` (integer, default 10)
      - `supplier_id` (uuid)
      - `last_restocked` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `suppliers` - Supplier management
      - `id` (uuid, primary key)
      - `name` (text)
      - `email` (text)
      - `phone` (text)
      - `address` (text)
      - `created_at` (timestamptz)

    - `orders` - Order management
      - `id` (uuid, primary key)
      - `order_number` (text, unique)
      - `customer_id` (uuid, references profiles)
      - `staff_id` (uuid, references profiles)
      - `status` (text, default 'pending')
      - `subtotal` (numeric)
      - `tax` (numeric)
      - `discount` (numeric)
      - `total` (numeric)
      - `payment_method` (text)
      - `payment_status` (text, default 'pending')
      - `notes` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `order_items` - Order line items
      - `id` (uuid, primary key)
      - `order_id` (uuid, references orders)
      - `product_id` (uuid, references products)
      - `quantity` (integer)
      - `unit_price` (numeric)
      - `total` (numeric)
      - `created_at` (timestamptz)

    - `payments` - Payment records
      - `id` (uuid, primary key)
      - `order_id` (uuid, references orders)
      - `amount` (numeric)
      - `method` (text)
      - `status` (text, default 'pending')
      - `transaction_id` (text)
      - `metadata` (jsonb)
      - `created_at` (timestamptz)

    - `customer_activity` - Customer activity logs
      - `id` (uuid, primary key)
      - `customer_id` (uuid, references profiles)
      - `action` (text)
      - `details` (jsonb)
      - `created_at` (timestamptz)

    - `notifications` - System notifications
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `title` (text)
      - `message` (text)
      - `type` (text, default 'info')
      - `is_read` (boolean, default false)
      - `created_at` (timestamptz)

    - `store_settings` - Store configuration
      - `id` (uuid, primary key)
      - `store_name` (text)
      - `address` (text)
      - `phone` (text)
      - `email` (text)
      - `tax_rate` (numeric, default 0)
      - `currency` (text, default 'USD')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Admin users can access all data
    - Staff can read/write orders, products, inventory
    - Customers can read products and manage own orders/profiles
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text DEFAULT '',
  email text UNIQUE NOT NULL,
  phone text DEFAULT '',
  role text DEFAULT 'customer' CHECK (role IN ('admin', 'staff', 'customer')),
  avatar_url text DEFAULT '',
  loyalty_points integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  price numeric NOT NULL DEFAULT 0,
  compare_price numeric DEFAULT 0,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  image_url text DEFAULT '',
  barcode text UNIQUE DEFAULT '',
  stock integer DEFAULT 0,
  rating numeric DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  review_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text DEFAULT '',
  phone text DEFAULT '',
  address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Inventory table
CREATE TABLE IF NOT EXISTS inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  quantity integer DEFAULT 0,
  low_stock_threshold integer DEFAULT 10,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  last_restocked timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL DEFAULT 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(floor(random() * 10000)::text, 4, '0'),
  customer_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  staff_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned')),
  subtotal numeric DEFAULT 0,
  tax numeric DEFAULT 0,
  discount numeric DEFAULT 0,
  total numeric DEFAULT 0,
  payment_method text DEFAULT '',
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  amount numeric NOT NULL DEFAULT 0,
  method text NOT NULL DEFAULT 'cash' CHECK (method IN ('cash', 'card', 'upi', 'wallet', 'bank_transfer')),
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  transaction_id text DEFAULT '',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Customer activity table
CREATE TABLE IF NOT EXISTS customer_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  action text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text DEFAULT '',
  type text DEFAULT 'info' CHECK (type IN ('info', 'warning', 'error', 'success')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Store settings table
CREATE TABLE IF NOT EXISTS store_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name text DEFAULT 'RetailPOS',
  address text DEFAULT '',
  phone text DEFAULT '',
  email text DEFAULT '',
  tax_rate numeric DEFAULT 8.5,
  currency text DEFAULT 'USD',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admin staff can read all profiles" ON profiles FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin can update any profile" ON profiles FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Categories policies (readable by all authenticated, writable by admin/staff)
CREATE POLICY "Authenticated can read categories" ON categories FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin staff can manage categories" ON categories FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can update categories" ON categories FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can delete categories" ON categories FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Products policies
CREATE POLICY "Authenticated can read active products" ON products FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin staff can insert products" ON products FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can update products" ON products FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can delete products" ON products FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Suppliers policies
CREATE POLICY "Authenticated can read suppliers" ON suppliers FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin staff can manage suppliers" ON suppliers FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can update suppliers" ON suppliers FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can delete suppliers" ON suppliers FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Inventory policies
CREATE POLICY "Authenticated can read inventory" ON inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin staff can manage inventory" ON inventory FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can update inventory" ON inventory FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can delete inventory" ON inventory FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Orders policies
CREATE POLICY "Users can read own orders" ON orders FOR SELECT TO authenticated USING (customer_id = auth.uid() OR staff_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Authenticated can create orders" ON orders FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin staff can update orders" ON orders FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Customers can cancel own orders" ON orders FOR UPDATE TO authenticated USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());

-- Order items policies
CREATE POLICY "Users can read order items" ON order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND (orders.customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')))));
CREATE POLICY "Authenticated can create order items" ON order_items FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Admin staff can update order items" ON order_items FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Payments policies
CREATE POLICY "Users can read own payments" ON payments FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = payments.order_id AND (orders.customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')))));
CREATE POLICY "Admin staff can manage payments" ON payments FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Admin staff can update payments" ON payments FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff'))) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Customer activity policies
CREATE POLICY "Users can read own activity" ON customer_activity FOR SELECT TO authenticated USING (customer_id = auth.uid() OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));
CREATE POLICY "Authenticated can insert activity" ON customer_activity FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Admin staff can read all activity" ON customer_activity FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')));

-- Notifications policies
CREATE POLICY "Users can read own notifications" ON notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Authenticated can create notifications" ON notifications FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Admin can manage notifications" ON notifications FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Store settings policies
CREATE POLICY "Authenticated can read store settings" ON store_settings FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin can manage store settings" ON store_settings FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admin can update store settings" ON store_settings FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')) WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);
CREATE INDEX IF NOT EXISTS idx_products_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON inventory(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_low_stock ON inventory(quantity, low_stock_threshold);
CREATE INDEX IF NOT EXISTS idx_customer_activity_customer ON customer_activity(customer_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Insert default store settings
INSERT INTO store_settings (store_name, address, phone, email, tax_rate, currency)
VALUES ('RetailPOS Store', '123 Commerce Street, Business District', '+1-800-RETAIL', 'admin@retailpos.com', 8.5, 'USD');

-- Insert categories
INSERT INTO categories (name, slug, description, image_url) VALUES
('Electronics', 'electronics', 'Electronic devices, gadgets, and accessories', 'https://images.pexels.com/photos/808460/pexels-photo-808460.jpeg?auto=compress&cs=tinysrgb&w=400'),
('Fashion', 'fashion', 'Clothing, footwear, and fashion accessories', 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=400'),
('Grocery', 'grocery', 'Fresh produce, packaged foods, and beverages', 'https://images.pexels.com/photos/2251646/pexels-photo-2251646.jpeg?auto=compress&cs=tinysrgb&w=400'),
('Furniture', 'furniture', 'Home and office furniture', 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=400'),
('Beauty', 'beauty', 'Skincare, cosmetics, and personal care', 'https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400'),
('Sports', 'sports', 'Sports equipment and fitness gear', 'https://images.pexels.com/photos/260409/pexels-photo-260409.jpeg?auto=compress&cs=tinysrgb&w=400'),
('Home Appliances', 'home-appliances', 'Kitchen and home appliances', 'https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=400');

-- Insert suppliers
INSERT INTO suppliers (name, email, phone, address) VALUES
('TechSource Global', 'orders@techsource.com', '+1-800-TECH', '456 Tech Avenue, Silicon Valley, CA'),
('Fashion Forward Inc', 'supply@fashionforward.com', '+1-800-FFASH', '789 Style Boulevard, New York, NY'),
('FreshMart Distributors', 'orders@freshmart.com', '+1-800-FRESH', '321 Market Street, Chicago, IL'),
('HomeStyle Manufacturers', 'sales@homestyle.com', '+1-800-HOME', '654 Furniture Lane, Portland, OR'),
('Beauty Direct', 'wholesale@beautydirect.com', '+1-800-BEAUT', '987 Wellness Way, Miami, FL'),
('SportsPro Supplies', 'orders@sportspro.com', '+1-800-SPORT', '147 Athletic Drive, Denver, CO'),
('Appliance World', 'b2b@applianceworld.com', '+1-800-APPL', '258 Machine Road, Austin, TX');

-- Insert 500+ demo products using generate_series
-- Electronics products (75 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 15)
    WHEN 0 THEN 'Wireless Bluetooth Headphones'
    WHEN 1 THEN 'Smart 4K Ultra HD TV'
    WHEN 2 THEN 'Portable Power Bank 20000mAh'
    WHEN 3 THEN 'Gaming Laptop Pro'
    WHEN 4 THEN 'Wireless Charging Pad'
    WHEN 5 THEN 'Smart Home Security Camera'
    WHEN 6 THEN 'Bluetooth Speaker System'
    WHEN 7 THEN 'Mechanical Gaming Keyboard'
    WHEN 8 THEN 'Wireless Optical Mouse'
    WHEN 9 THEN 'USB-C Hub Adapter'
    WHEN 10 THEN 'Noise Cancelling Earbuds'
    WHEN 11 THEN 'Tablet Pro 11 inch'
    WHEN 12 THEN 'Smart Fitness Watch'
    WHEN 13 THEN 'Portable SSD 1TB'
    WHEN 14 THEN 'Webcam HD 1080p'
  END || ' ' || (g + 1),
  'High-quality product with premium features. Perfect for everyday use with advanced technology and sleek design.',
  CASE (g % 15)
    WHEN 0 THEN 49.99 + (g * 2.5)
    WHEN 1 THEN 499.99 + (g * 15)
    WHEN 2 THEN 29.99 + (g * 1.5)
    WHEN 3 THEN 999.99 + (g * 25)
    WHEN 4 THEN 19.99 + (g)
    WHEN 5 THEN 79.99 + (g * 3)
    WHEN 6 THEN 89.99 + (g * 4)
    WHEN 7 THEN 69.99 + (g * 3)
    WHEN 8 THEN 34.99 + (g * 1.5)
    WHEN 9 THEN 24.99 + (g)
    WHEN 10 THEN 129.99 + (g * 5)
    WHEN 11 THEN 599.99 + (g * 10)
    WHEN 12 THEN 199.99 + (g * 8)
    WHEN 13 THEN 89.99 + (g * 4)
    WHEN 14 THEN 39.99 + (g * 2)
  END,
  CASE (g % 15)
    WHEN 0 THEN 69.99 + (g * 3)
    WHEN 1 THEN 699.99 + (g * 20)
    WHEN 2 THEN 49.99 + (g * 2)
    WHEN 3 THEN 1299.99 + (g * 30)
    WHEN 4 THEN 34.99 + (g * 1.5)
    WHEN 5 THEN 119.99 + (g * 5)
    WHEN 6 THEN 129.99 + (g * 6)
    WHEN 7 THEN 99.99 + (g * 4)
    WHEN 8 THEN 54.99 + (g * 2)
    WHEN 9 THEN 39.99 + (g * 1.5)
    WHEN 10 THEN 179.99 + (g * 7)
    WHEN 11 THEN 799.99 + (g * 15)
    WHEN 12 THEN 279.99 + (g * 10)
    WHEN 13 THEN 139.99 + (g * 6)
    WHEN 14 THEN 59.99 + (g * 3)
  END,
  (SELECT id FROM categories WHERE slug = 'electronics'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/808460/pexels-photo-808460.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/1810575/pexels-photo-1810575.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/1467338/pexels-photo-1467338.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/3945683/pexels-photo-3945683.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'ELEC' || lpad(g::text, 6, '0'),
  (50 + (random() * 200)::int),
  (2.5 + (random() * 2.5))::numeric(2,1),
  (5 + (random() * 200)::int)
FROM generate_series(1, 75) AS g;

-- Fashion products (75 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 15)
    WHEN 0 THEN 'Premium Cotton T-Shirt'
    WHEN 1 THEN 'Slim Fit Denim Jeans'
    WHEN 2 THEN 'Leather Crossbody Bag'
    WHEN 3 THEN 'Running Sneakers'
    WHEN 4 THEN 'Wool Blend Blazer'
    WHEN 5 THEN 'Silk Evening Dress'
    WHEN 6 THEN 'Casual Linen Shirt'
    WHEN 7 THEN 'Canvas Tote Bag'
    WHEN 8 THEN 'Ankle Boots'
    WHEN 9 THEN 'Cashmere Sweater'
    WHEN 10 THEN 'Sports Jacket'
    WHEN 11 THEN 'Floral Maxi Skirt'
    WHEN 12 THEN 'Aviator Sunglasses'
    WHEN 13 THEN 'Handwoven Scarf'
    WHEN 14 THEN 'Suede Loafers'
  END || ' ' || (g + 76),
  'Trendy fashion item crafted with premium materials for style and comfort. Perfect for any occasion.',
  CASE (g % 15)
    WHEN 0 THEN 24.99 + (g * 1.5)
    WHEN 1 THEN 59.99 + (g * 3)
    WHEN 2 THEN 79.99 + (g * 4)
    WHEN 3 THEN 89.99 + (g * 4)
    WHEN 4 THEN 149.99 + (g * 6)
    WHEN 5 THEN 199.99 + (g * 8)
    WHEN 6 THEN 44.99 + (g * 2)
    WHEN 7 THEN 34.99 + (g * 1.5)
    WHEN 8 THEN 119.99 + (g * 5)
    WHEN 9 THEN 179.99 + (g * 7)
    WHEN 10 THEN 129.99 + (g * 5)
    WHEN 11 THEN 49.99 + (g * 2.5)
    WHEN 12 THEN 149.99 + (g * 6)
    WHEN 13 THEN 29.99 + (g * 1.5)
    WHEN 14 THEN 99.99 + (g * 4)
  END,
  CASE (g % 15)
    WHEN 0 THEN 39.99 + (g * 2)
    WHEN 1 THEN 89.99 + (g * 4)
    WHEN 2 THEN 119.99 + (g * 6)
    WHEN 3 THEN 129.99 + (g * 6)
    WHEN 4 THEN 219.99 + (g * 8)
    WHEN 5 THEN 299.99 + (g * 10)
    WHEN 6 THEN 69.99 + (g * 3)
    WHEN 7 THEN 54.99 + (g * 2)
    WHEN 8 THEN 179.99 + (g * 7)
    WHEN 9 THEN 259.99 + (g * 10)
    WHEN 10 THEN 189.99 + (g * 7)
    WHEN 11 THEN 74.99 + (g * 3)
    WHEN 12 THEN 219.99 + (g * 8)
    WHEN 13 THEN 44.99 + (g * 2)
    WHEN 14 THEN 149.99 + (g * 6)
  END,
  (SELECT id FROM categories WHERE slug = 'fashion'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/325185/pexels-photo-325185.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/1152078/pexels-photo-1152078.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/298863/pexels-photo-298863.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/589948/pexels-photo-589948.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'FASH' || lpad(g::text, 6, '0'),
  (30 + (random() * 150)::int),
  (2.5 + (random() * 2.5))::numeric(2,1),
  (3 + (random() * 180)::int)
FROM generate_series(1, 75) AS g;

-- Grocery products (75 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 15)
    WHEN 0 THEN 'Organic Green Tea Pack'
    WHEN 1 THEN 'Premium Arabica Coffee'
    WHEN 2 THEN 'Whole Grain Cereal'
    WHEN 3 THEN 'Cold Pressed Olive Oil'
    WHEN 4 THEN 'Organic Honey Jar'
    WHEN 5 THEN 'Dark Chocolate Bar'
    WHEN 6 THEN 'Mixed Nuts Trail Pack'
    WHEN 7 THEN 'Sparkling Mineral Water'
    WHEN 8 THEN 'Fresh Orange Juice'
    WHEN 9 THEN 'Artisan Sourdough Bread'
    WHEN 10 THEN 'Aged Parmesan Cheese'
    WHEN 11 THEN 'Wild Salmon Fillet'
    WHEN 12 THEN 'Organic Quinoa Pack'
    WHEN 13 THEN 'Protein Energy Bars'
    WHEN 14 THEN 'Dried Fruit Medley'
  END || ' ' || (g + 151),
  'Premium quality grocery item sourced from the finest producers. Fresh and nutritious.',
  CASE (g % 15)
    WHEN 0 THEN 9.99 + (g * 0.5)
    WHEN 1 THEN 14.99 + (g * 0.8)
    WHEN 2 THEN 6.99 + (g * 0.3)
    WHEN 3 THEN 12.99 + (g * 0.6)
    WHEN 4 THEN 11.99 + (g * 0.5)
    WHEN 5 THEN 4.99 + (g * 0.2)
    WHEN 6 THEN 8.99 + (g * 0.4)
    WHEN 7 THEN 2.99 + (g * 0.15)
    WHEN 8 THEN 5.99 + (g * 0.25)
    WHEN 9 THEN 4.99 + (g * 0.2)
    WHEN 10 THEN 9.99 + (g * 0.5)
    WHEN 11 THEN 14.99 + (g * 0.7)
    WHEN 12 THEN 7.99 + (g * 0.35)
    WHEN 13 THEN 19.99 + (g * 0.8)
    WHEN 14 THEN 6.99 + (g * 0.3)
  END,
  CASE (g % 15)
    WHEN 0 THEN 14.99 + (g * 0.7)
    WHEN 1 THEN 19.99 + (g * 1)
    WHEN 2 THEN 9.99 + (g * 0.5)
    WHEN 3 THEN 17.99 + (g * 0.8)
    WHEN 4 THEN 15.99 + (g * 0.7)
    WHEN 5 THEN 7.99 + (g * 0.3)
    WHEN 6 THEN 12.99 + (g * 0.6)
    WHEN 7 THEN 4.99 + (g * 0.25)
    WHEN 8 THEN 8.99 + (g * 0.4)
    WHEN 9 THEN 7.99 + (g * 0.3)
    WHEN 10 THEN 14.99 + (g * 0.7)
    WHEN 11 THEN 19.99 + (g * 1)
    WHEN 12 THEN 11.99 + (g * 0.5)
    WHEN 13 THEN 27.99 + (g * 1.2)
    WHEN 14 THEN 9.99 + (g * 0.4)
  END,
  (SELECT id FROM categories WHERE slug = 'grocery'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/2251646/pexels-photo-2251646.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/1309766/pexels-photo-1309766.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/326969/pexels-photo-326969.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/1028264/pexels-photo-1028264.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'GROC' || lpad(g::text, 6, '0'),
  (100 + (random() * 400)::int),
  (3.0 + (random() * 2))::numeric(2,1),
  (10 + (random() * 300)::int)
FROM generate_series(1, 75) AS g;

-- Furniture products (70 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 14)
    WHEN 0 THEN 'Modern Ergonomic Office Chair'
    WHEN 1 THEN 'Solid Oak Dining Table'
    WHEN 2 THEN 'L-Shape Computer Desk'
    WHEN 3 THEN 'Queen Size Platform Bed'
    WHEN 4 THEN 'Fabric Sectional Sofa'
    WHEN 5 THEN 'Industrial Bookshelf'
    WHEN 6 THEN 'Standing Desk Converter'
    WHEN 7 THEN 'Velvet Accent Armchair'
    WHEN 8 THEN 'Floating Wall Shelf Set'
    WHEN 9 THEN 'Rattan Coffee Table'
    WHEN 10 THEN 'Wooden Wardrobe Closet'
    WHEN 11 THEN 'Leather Recliner'
    WHEN 12 THEN 'Glass Display Cabinet'
    WHEN 13 THEN 'Modular TV Stand'
  END || ' ' || (g + 226),
  'Beautifully crafted furniture piece combining modern aesthetics with exceptional comfort and durability.',
  CASE (g % 14)
    WHEN 0 THEN 299.99 + (g * 12)
    WHEN 1 THEN 449.99 + (g * 18)
    WHEN 2 THEN 249.99 + (g * 10)
    WHEN 3 THEN 599.99 + (g * 20)
    WHEN 4 THEN 799.99 + (g * 25)
    WHEN 5 THEN 149.99 + (g * 6)
    WHEN 6 THEN 199.99 + (g * 8)
    WHEN 7 THEN 349.99 + (g * 14)
    WHEN 8 THEN 59.99 + (g * 2)
    WHEN 9 THEN 179.99 + (g * 7)
    WHEN 10 THEN 499.99 + (g * 16)
    WHEN 11 THEN 549.99 + (g * 18)
    WHEN 12 THEN 399.99 + (g * 15)
    WHEN 13 THEN 279.99 + (g * 11)
  END,
  CASE (g % 14)
    WHEN 0 THEN 449.99 + (g * 16)
    WHEN 1 THEN 649.99 + (g * 24)
    WHEN 2 THEN 379.99 + (g * 14)
    WHEN 3 THEN 849.99 + (g * 28)
    WHEN 4 THEN 1099.99 + (g * 35)
    WHEN 5 THEN 229.99 + (g * 9)
    WHEN 6 THEN 299.99 + (g * 12)
    WHEN 7 THEN 499.99 + (g * 18)
    WHEN 8 THEN 89.99 + (g * 3)
    WHEN 9 THEN 259.99 + (g * 10)
    WHEN 10 THEN 699.99 + (g * 22)
    WHEN 11 THEN 799.99 + (g * 24)
    WHEN 12 THEN 549.99 + (g * 20)
    WHEN 13 THEN 399.99 + (g * 15)
  END,
  (SELECT id FROM categories WHERE slug = 'furniture'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/2762275/pexels-photo-2762275.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/1090638/pexels-photo-1090638.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/279646/pexels-photo-279646.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/6448065/pexels-photo-6448065.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'FURN' || lpad(g::text, 6, '0'),
  (10 + (random() * 50)::int),
  (2.5 + (random() * 2.5))::numeric(2,1),
  (2 + (random() * 80)::int)
FROM generate_series(1, 70) AS g;

-- Beauty products (70 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 14)
    WHEN 0 THEN 'Vitamin C Brightening Serum'
    WHEN 1 THEN 'Hydrating Face Moisturizer'
    WHEN 2 THEN 'Matte Lipstick Collection'
    WHEN 3 THEN 'Anti-Aging Night Cream'
    WHEN 4 THEN 'Professional Hair Dryer'
    WHEN 5 THEN 'Curling Iron Set'
    WHEN 6 THEN 'Organic Face Mask Pack'
    WHEN 7 THEN 'Luxury Perfume'
    WHEN 8 THEN 'Compact Foundation'
    WHEN 9 THEN 'Eye Shadow Palette'
    WHEN 10 THEN 'Nail Care Kit'
    WHEN 11 THEN 'Body Lotion SPF 30'
    WHEN 12 THEN 'Beard Grooming Kit'
    WHEN 13 THEN 'Teeth Whitening Strips'
  END || ' ' || (g + 296),
  'Premium beauty and personal care product designed for exceptional results. Dermatologically tested.',
  CASE (g % 14)
    WHEN 0 THEN 29.99 + (g * 1.5)
    WHEN 1 THEN 34.99 + (g * 1.8)
    WHEN 2 THEN 19.99 + (g)
    WHEN 3 THEN 49.99 + (g * 2.5)
    WHEN 4 THEN 79.99 + (g * 3)
    WHEN 5 THEN 59.99 + (g * 2.5)
    WHEN 6 THEN 14.99 + (g * 0.7)
    WHEN 7 THEN 89.99 + (g * 4)
    WHEN 8 THEN 24.99 + (g * 1.2)
    WHEN 9 THEN 39.99 + (g * 2)
    WHEN 10 THEN 19.99 + (g)
    WHEN 11 THEN 16.99 + (g * 0.8)
    WHEN 12 THEN 29.99 + (g * 1.5)
    WHEN 13 THEN 22.99 + (g * 1.1)
  END,
  CASE (g % 14)
    WHEN 0 THEN 44.99 + (g * 2)
    WHEN 1 THEN 49.99 + (g * 2.5)
    WHEN 2 THEN 29.99 + (g * 1.5)
    WHEN 3 THEN 69.99 + (g * 3.5)
    WHEN 4 THEN 119.99 + (g * 5)
    WHEN 5 THEN 89.99 + (g * 4)
    WHEN 6 THEN 22.99 + (g * 1)
    WHEN 7 THEN 129.99 + (g * 5.5)
    WHEN 8 THEN 39.99 + (g * 2)
    WHEN 9 THEN 54.99 + (g * 2.5)
    WHEN 10 THEN 29.99 + (g * 1.5)
    WHEN 11 THEN 24.99 + (g * 1.2)
    WHEN 12 THEN 44.99 + (g * 2)
    WHEN 13 THEN 34.99 + (g * 1.5)
  END,
  (SELECT id FROM categories WHERE slug = 'beauty'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/2589141/pexels-photo-2589141.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/3222073/pexels-photo-3222073.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/4040653/pexels-photo-4040653.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/4040546/pexels-photo-4040546.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'BEAU' || lpad(g::text, 6, '0'),
  (50 + (random() * 200)::int),
  (3.0 + (random() * 2))::numeric(2,1),
  (8 + (random() * 250)::int)
FROM generate_series(1, 70) AS g;

-- Sports products (70 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 14)
    WHEN 0 THEN 'Yoga Mat Premium'
    WHEN 1 THEN 'Adjustable Dumbbell Set'
    WHEN 2 THEN 'Resistance Band Kit'
    WHEN 3 THEN 'Stainless Steel Water Bottle'
    WHEN 4 THEN 'Running Shorts'
    WHEN 5 THEN 'Compression Running Socks'
    WHEN 6 THEN 'Fitness Tracker Band'
    WHEN 7 THEN 'Foam Roller'
    WHEN 8 THEN 'Jump Rope Speed'
    WHEN 9 THEN 'Exercise Ball'
    WHEN 10 THEN 'Pull Up Bar'
    WHEN 11 THEN 'Sports Backpack'
    WHEN 12 THEN 'Cricket Bat'
    WHEN 13 THEN 'Basketball Official'
  END || ' ' || (g + 366),
  'High-performance sports equipment built for durability and peak athletic performance.',
  CASE (g % 14)
    WHEN 0 THEN 24.99 + (g)
    WHEN 1 THEN 149.99 + (g * 5)
    WHEN 2 THEN 19.99 + (g * 0.8)
    WHEN 3 THEN 29.99 + (g * 1.2)
    WHEN 4 THEN 34.99 + (g * 1.5)
    WHEN 5 THEN 14.99 + (g * 0.6)
    WHEN 6 THEN 49.99 + (g * 2)
    WHEN 7 THEN 22.99 + (g * 0.9)
    WHEN 8 THEN 9.99 + (g * 0.4)
    WHEN 9 THEN 19.99 + (g * 0.8)
    WHEN 10 THEN 34.99 + (g * 1.5)
    WHEN 11 THEN 44.99 + (g * 2)
    WHEN 12 THEN 59.99 + (g * 2.5)
    WHEN 13 THEN 39.99 + (g * 1.5)
  END,
  CASE (g % 14)
    WHEN 0 THEN 39.99 + (g * 1.5)
    WHEN 1 THEN 199.99 + (g * 7)
    WHEN 2 THEN 29.99 + (g * 1.2)
    WHEN 3 THEN 44.99 + (g * 1.8)
    WHEN 4 THEN 54.99 + (g * 2)
    WHEN 5 THEN 22.99 + (g * 0.9)
    WHEN 6 THEN 79.99 + (g * 3)
    WHEN 7 THEN 34.99 + (g * 1.3)
    WHEN 8 THEN 14.99 + (g * 0.6)
    WHEN 9 THEN 29.99 + (g * 1.2)
    WHEN 10 THEN 49.99 + (g * 2)
    WHEN 11 THEN 64.99 + (g * 2.5)
    WHEN 12 THEN 89.99 + (g * 3.5)
    WHEN 13 THEN 59.99 + (g * 2)
  END,
  (SELECT id FROM categories WHERE slug = 'sports'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/260409/pexels-photo-260409.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/4164761/pexels-photo-4164761.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/4056393/pexels-photo-4056393.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/3756965/pexels-photo-3756965.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/3490341/pexels-photo-3490341.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'SPRT' || lpad(g::text, 6, '0'),
  (30 + (random() * 120)::int),
  (3.0 + (random() * 2))::numeric(2,1),
  (5 + (random() * 120)::int)
FROM generate_series(1, 70) AS g;

-- Home Appliances products (70 items)
INSERT INTO products (name, description, price, compare_price, category_id, image_url, barcode, stock, rating, review_count)
SELECT
  CASE (g % 14)
    WHEN 0 THEN 'Smart Air Purifier'
    WHEN 1 THEN 'Robot Vacuum Cleaner'
    WHEN 2 THEN 'Electric Kettle'
    WHEN 3 THEN 'Induction Cooktop'
    WHEN 4 THEN 'Automatic Washing Machine'
    WHEN 5 THEN 'Smart Refrigerator'
    WHEN 6 THEN 'Blender Pro 1000W'
    WHEN 7 THEN 'Coffee Maker Deluxe'
    WHEN 8 THEN 'Air Fryer Digital'
    WHEN 9 THEN 'Toaster Oven'
    WHEN 10 THEN 'Hand Mixer'
    WHEN 11 THEN 'Rice Cooker'
    WHEN 12 THEN 'Dehumidifier'
    WHEN 13 THEN 'Iron Box Steam'
  END || ' ' || (g + 436),
  'Advanced home appliance with smart features for modern living. Energy efficient and reliable.',
  CASE (g % 14)
    WHEN 0 THEN 149.99 + (g * 6)
    WHEN 1 THEN 299.99 + (g * 10)
    WHEN 2 THEN 34.99 + (g * 1.5)
    WHEN 3 THEN 79.99 + (g * 3)
    WHEN 4 THEN 499.99 + (g * 18)
    WHEN 5 THEN 1299.99 + (g * 40)
    WHEN 6 THEN 49.99 + (g * 2)
    WHEN 7 THEN 89.99 + (g * 3.5)
    WHEN 8 THEN 79.99 + (g * 3)
    WHEN 9 THEN 59.99 + (g * 2.5)
    WHEN 10 THEN 29.99 + (g * 1.2)
    WHEN 11 THEN 39.99 + (g * 1.5)
    WHEN 12 THEN 169.99 + (g * 6)
    WHEN 13 THEN 44.99 + (g * 1.8)
  END,
  CASE (g % 14)
    WHEN 0 THEN 219.99 + (g * 8)
    WHEN 1 THEN 449.99 + (g * 15)
    WHEN 2 THEN 54.99 + (g * 2)
    WHEN 3 THEN 119.99 + (g * 4.5)
    WHEN 4 THEN 699.99 + (g * 24)
    WHEN 5 THEN 1799.99 + (g * 55)
    WHEN 6 THEN 74.99 + (g * 3)
    WHEN 7 THEN 129.99 + (g * 5)
    WHEN 8 THEN 119.99 + (g * 4.5)
    WHEN 9 THEN 89.99 + (g * 3.5)
    WHEN 10 THEN 44.99 + (g * 1.8)
    WHEN 11 THEN 59.99 + (g * 2)
    WHEN 12 THEN 249.99 + (g * 8)
    WHEN 13 THEN 69.99 + (g * 2.5)
  END,
  (SELECT id FROM categories WHERE slug = 'home-appliances'),
  CASE (g % 5)
    WHEN 0 THEN 'https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 1 THEN 'https://images.pexels.com/photos/4108715/pexels-photo-4108715.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 2 THEN 'https://images.pexels.com/photos/4107120/pexels-photo-4107120.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 3 THEN 'https://images.pexels.com/photos/3755551/pexels-photo-3755551.jpeg?auto=compress&cs=tinysrgb&w=400'
    WHEN 4 THEN 'https://images.pexels.com/photos/4108715/pexels-photo-4108715.jpeg?auto=compress&cs=tinysrgb&w=400'
  END,
  'APPL' || lpad(g::text, 6, '0'),
  (15 + (random() * 60)::int),
  (2.5 + (random() * 2.5))::numeric(2,1),
  (3 + (random() * 100)::int)
FROM generate_series(1, 70) AS g;

-- Create inventory records for all products
INSERT INTO inventory (product_id, quantity, low_stock_threshold, supplier_id, last_restocked)
SELECT
  p.id,
  p.stock,
  10,
  (SELECT id FROM suppliers ORDER BY random() LIMIT 1),
  now() - (random() * interval '30 days')
FROM products p;
