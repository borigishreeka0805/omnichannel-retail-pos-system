/*
  # Fix Infinite Recursion in RLS Policies

  The problem: Policies on `profiles` (and other tables) reference `profiles` 
  in subqueries to check the user's role. When querying `profiles`, RLS fires,
  which queries `profiles` again to check the policy, causing infinite recursion.

  The fix: Create a SECURITY DEFINER function `get_user_role()` that reads 
  the role directly from the profiles table WITH RLS DISABLED (since definer 
  functions run as the function owner, bypassing RLS). Then replace all 
  `EXISTS (SELECT 1 FROM profiles WHERE ...)` checks with `get_user_role()`.

  Steps:
  1. Create `get_user_role()` security definer function
  2. Drop all recursive policies
  3. Recreate all policies using `get_user_role()`
*/

-- 1. Create security definer function to get user role (bypasses RLS)
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT role FROM profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- 2. Drop ALL existing policies on all tables (they have recursive references)

-- profiles policies
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
DROP POLICY IF EXISTS "Admin staff can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admin can update any profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- categories policies
DROP POLICY IF EXISTS "Authenticated can read categories" ON categories;
DROP POLICY IF EXISTS "Admin staff can manage categories" ON categories;
DROP POLICY IF EXISTS "Admin staff can update categories" ON categories;
DROP POLICY IF EXISTS "Admin staff can delete categories" ON categories;

-- products policies
DROP POLICY IF EXISTS "Authenticated can read active products" ON products;
DROP POLICY IF EXISTS "Admin staff can insert products" ON products;
DROP POLICY IF EXISTS "Admin staff can update products" ON products;
DROP POLICY IF EXISTS "Admin staff can delete products" ON products;

-- suppliers policies
DROP POLICY IF EXISTS "Authenticated can read suppliers" ON suppliers;
DROP POLICY IF EXISTS "Admin staff can manage suppliers" ON suppliers;
DROP POLICY IF EXISTS "Admin staff can update suppliers" ON suppliers;
DROP POLICY IF EXISTS "Admin staff can delete suppliers" ON suppliers;

-- inventory policies
DROP POLICY IF EXISTS "Authenticated can read inventory" ON inventory;
DROP POLICY IF EXISTS "Admin staff can manage inventory" ON inventory;
DROP POLICY IF EXISTS "Admin staff can update inventory" ON inventory;
DROP POLICY IF EXISTS "Admin staff can delete inventory" ON inventory;

-- orders policies
DROP POLICY IF EXISTS "Users can read own orders" ON orders;
DROP POLICY IF EXISTS "Authenticated can create orders" ON orders;
DROP POLICY IF EXISTS "Admin staff can update orders" ON orders;
DROP POLICY IF EXISTS "Customers can cancel own orders" ON orders;

-- order_items policies
DROP POLICY IF EXISTS "Users can read order items" ON order_items;
DROP POLICY IF EXISTS "Authenticated can create order items" ON order_items;
DROP POLICY IF EXISTS "Admin staff can update order items" ON order_items;

-- payments policies
DROP POLICY IF EXISTS "Users can read own payments" ON payments;
DROP POLICY IF EXISTS "Admin staff can manage payments" ON payments;
DROP POLICY IF EXISTS "Admin staff can update payments" ON payments;

-- customer_activity policies
DROP POLICY IF EXISTS "Users can read own activity" ON customer_activity;
DROP POLICY IF EXISTS "Authenticated can insert activity" ON customer_activity;
DROP POLICY IF EXISTS "Admin staff can read all activity" ON customer_activity;

-- notifications policies
DROP POLICY IF EXISTS "Users can read own notifications" ON notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
DROP POLICY IF EXISTS "Authenticated can create notifications" ON notifications;
DROP POLICY IF EXISTS "Admin can manage notifications" ON notifications;

-- store_settings policies
DROP POLICY IF EXISTS "Authenticated can read store settings" ON store_settings;
DROP POLICY IF EXISTS "Admin can manage store settings" ON store_settings;
DROP POLICY IF EXISTS "Admin can update store settings" ON store_settings;

-- 3. Recreate ALL policies using get_user_role() instead of subqueries on profiles

-- ===== PROFILES =====
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Admin staff can read all profiles" ON profiles
  FOR SELECT TO authenticated USING (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "Admin can update any profile" ON profiles
  FOR UPDATE TO authenticated USING (get_user_role() = 'admin') WITH CHECK (get_user_role() = 'admin');

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- ===== CATEGORIES =====
CREATE POLICY "Authenticated can read categories" ON categories
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin staff can manage categories" ON categories
  FOR INSERT TO authenticated WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can update categories" ON categories
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can delete categories" ON categories
  FOR DELETE TO authenticated USING (get_user_role() IN ('admin', 'staff'));

-- ===== PRODUCTS =====
CREATE POLICY "Authenticated can read active products" ON products
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin staff can insert products" ON products
  FOR INSERT TO authenticated WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can update products" ON products
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can delete products" ON products
  FOR DELETE TO authenticated USING (get_user_role() IN ('admin', 'staff'));

-- ===== SUPPLIERS =====
CREATE POLICY "Authenticated can read suppliers" ON suppliers
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin staff can manage suppliers" ON suppliers
  FOR INSERT TO authenticated WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can update suppliers" ON suppliers
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can delete suppliers" ON suppliers
  FOR DELETE TO authenticated USING (get_user_role() IN ('admin', 'staff'));

-- ===== INVENTORY =====
CREATE POLICY "Authenticated can read inventory" ON inventory
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin staff can manage inventory" ON inventory
  FOR INSERT TO authenticated WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can update inventory" ON inventory
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can delete inventory" ON inventory
  FOR DELETE TO authenticated USING (get_user_role() IN ('admin', 'staff'));

-- ===== ORDERS =====
CREATE POLICY "Users can read own orders" ON orders
  FOR SELECT TO authenticated USING (
    customer_id = auth.uid() OR staff_id = auth.uid() OR get_user_role() IN ('admin', 'staff')
  );

CREATE POLICY "Authenticated can create orders" ON orders
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Admin staff can update orders" ON orders
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Customers can cancel own orders" ON orders
  FOR UPDATE TO authenticated USING (customer_id = auth.uid()) WITH CHECK (customer_id = auth.uid());

-- ===== ORDER ITEMS =====
CREATE POLICY "Users can read order items" ON order_items
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND (orders.customer_id = auth.uid() OR get_user_role() IN ('admin', 'staff')))
  );

CREATE POLICY "Authenticated can create order items" ON order_items
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Admin staff can update order items" ON order_items
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

-- ===== PAYMENTS =====
CREATE POLICY "Users can read own payments" ON payments
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM orders WHERE orders.id = payments.order_id AND (orders.customer_id = auth.uid() OR get_user_role() IN ('admin', 'staff')))
  );

CREATE POLICY "Admin staff can manage payments" ON payments
  FOR INSERT TO authenticated WITH CHECK (get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Admin staff can update payments" ON payments
  FOR UPDATE TO authenticated USING (get_user_role() IN ('admin', 'staff')) WITH CHECK (get_user_role() IN ('admin', 'staff'));

-- ===== CUSTOMER ACTIVITY =====
CREATE POLICY "Users can read own activity" ON customer_activity
  FOR SELECT TO authenticated USING (customer_id = auth.uid() OR get_user_role() IN ('admin', 'staff'));

CREATE POLICY "Authenticated can insert activity" ON customer_activity
  FOR INSERT TO authenticated WITH CHECK (customer_id = auth.uid());

CREATE POLICY "Admin staff can read all activity" ON customer_activity
  FOR SELECT TO authenticated USING (get_user_role() IN ('admin', 'staff'));

-- ===== NOTIFICATIONS =====
CREATE POLICY "Users can read own notifications" ON notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Authenticated can create notifications" ON notifications
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admin can manage notifications" ON notifications
  FOR DELETE TO authenticated USING (get_user_role() = 'admin');

-- ===== STORE SETTINGS =====
CREATE POLICY "Authenticated can read store settings" ON store_settings
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin can manage store settings" ON store_settings
  FOR INSERT TO authenticated WITH CHECK (get_user_role() = 'admin');

CREATE POLICY "Admin can update store settings" ON store_settings
  FOR UPDATE TO authenticated USING (get_user_role() = 'admin') WITH CHECK (get_user_role() = 'admin');
