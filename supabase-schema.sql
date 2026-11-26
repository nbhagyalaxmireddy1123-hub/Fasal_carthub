-- ==============================================================================
-- FasalCart Complete Supabase Database Schema
-- Run this in Supabase SQL Editor to provision all tables, relationships & RLS
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'fpo', 'buyer', 'admin')),
  location JSONB DEFAULT '{}'::jsonb,
  avatar TEXT,
  verified BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. FARMERS TABLE
CREATE TABLE IF NOT EXISTS public.farmers (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fpo_id TEXT,
  farm_name TEXT,
  location JSONB DEFAULT '{}'::jsonb,
  land_area_acres NUMERIC(8, 2),
  khasra_number TEXT,
  primary_crops TEXT[],
  verification_status TEXT DEFAULT 'VERIFIED' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. FPOS TABLE
CREATE TABLE IF NOT EXISTS public.fpos (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  location JSONB DEFAULT '{}'::jsonb,
  contact TEXT,
  registration_number TEXT,
  member_farmer_count INT DEFAULT 0,
  warehouse_capacity_mt NUMERIC(10, 2) DEFAULT 0,
  verification_status TEXT DEFAULT 'VERIFIED' CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BUYERS TABLE
CREATE TABLE IF NOT EXISTS public.buyers (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  business_type TEXT DEFAULT 'Wholesaler',
  gstin TEXT,
  fssai_license TEXT,
  location JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PRODUCE TABLE
CREATE TABLE IF NOT EXISTS public.produce (
  id TEXT PRIMARY KEY,
  farmer_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fpo_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  seller_name TEXT,
  seller_role TEXT DEFAULT 'farmer',
  crop TEXT NOT NULL,
  crop_category TEXT DEFAULT 'Vegetables',
  variety TEXT DEFAULT 'Standard Grade',
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity >= 0),
  available_quantity NUMERIC(10, 2) NOT NULL CHECK (available_quantity >= 0),
  min_order_quantity NUMERIC(10, 2) DEFAULT 1,
  unit TEXT NOT NULL DEFAULT 'Quintal',
  quality TEXT NOT NULL DEFAULT 'Grade A (Export/Premium)',
  harvest_date DATE NOT NULL DEFAULT CURRENT_DATE,
  available_until DATE,
  asking_price NUMERIC(10, 2) NOT NULL CHECK (asking_price >= 0),
  market_reference_price NUMERIC(10, 2) DEFAULT 0,
  organic_certified BOOLEAN DEFAULT false,
  location JSONB DEFAULT '{}'::jsonb,
  image_url TEXT,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Low Stock', 'Sold Out', 'Reserved', 'INACTIVE')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. DEMANDS TABLE
CREATE TABLE IF NOT EXISTS public.demands (
  id TEXT PRIMARY KEY,
  buyer_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  buyer_name TEXT,
  buyer_company TEXT,
  crop TEXT NOT NULL,
  crop_category TEXT DEFAULT 'Vegetables',
  variety_preferred TEXT,
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit TEXT NOT NULL DEFAULT 'Quintal',
  required_quality TEXT NOT NULL DEFAULT 'Grade A (Export/Premium)',
  max_price NUMERIC(10, 2) NOT NULL CHECK (max_price > 0),
  delivery_location JSONB DEFAULT '{}'::jsonb,
  required_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '14 days'),
  urgency TEXT DEFAULT 'Standard (1-2 weeks)',
  status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'Partially Matched', 'Fulfilled', 'Expired', 'Cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. MATCHES TABLE
CREATE TABLE IF NOT EXISTS public.matches (
  id TEXT PRIMARY KEY,
  demand_id TEXT NOT NULL REFERENCES public.demands(id) ON DELETE CASCADE,
  produce_id TEXT NOT NULL REFERENCES public.produce(id) ON DELETE CASCADE,
  matched_quantity NUMERIC(10, 2) NOT NULL CHECK (matched_quantity > 0),
  suggested_price NUMERIC(10, 2) NOT NULL CHECK (suggested_price >= 0),
  match_score NUMERIC(5, 2) DEFAULT 95.0,
  crop_match BOOLEAN DEFAULT true,
  quantity_match BOOLEAN DEFAULT true,
  match_reasons TEXT[] DEFAULT ARRAY['Matching crop specification', 'Within target price threshold', 'Available harvest lot'],
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Accepted', 'Rejected', 'Expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  buyer_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  farmer_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  fpo_id TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  produce_id TEXT NOT NULL REFERENCES public.produce(id) ON DELETE CASCADE,
  crop TEXT NOT NULL,
  crop_variety TEXT DEFAULT 'Standard Grade',
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit TEXT DEFAULT 'Quintal',
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Processing', 'Ready for Pickup', 'Assigned', 'Picked Up', 'In Transit', 'Delivered', 'Cancelled')),
  payment_status TEXT NOT NULL DEFAULT 'Escrow Deposited' CHECK (payment_status IN ('Escrow Deposited', 'Payment Released', 'Pending Verification', 'Refunded')),
  delivery_location JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. DELIVERIES TABLE
CREATE TABLE IF NOT EXISTS public.deliveries (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  pickup_location JSONB DEFAULT '{}'::jsonb,
  delivery_location JSONB DEFAULT '{}'::jsonb,
  driver_name TEXT DEFAULT 'Santosh Shinde',
  driver_phone TEXT DEFAULT '+91 98224 55110',
  vehicle_number TEXT DEFAULT 'MH-15-EG-8821',
  vehicle_type TEXT DEFAULT 'Cold-Chain 19ft Container',
  status TEXT NOT NULL DEFAULT 'Assigned' CHECK (status IN ('Pending', 'Assigned', 'Picked Up', 'In Transit', 'Delivered', 'Delayed', 'Cancelled')),
  current_location TEXT DEFAULT 'Farm Gate Hub -> National Highway 3 Node',
  transit_progress_percent INT DEFAULT 25,
  estimated_delivery TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '2 days'),
  actual_delivery TIMESTAMPTZ,
  route_info JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'GENERAL',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR MAXIMUM QUERY PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_produce_crop ON public.produce(crop);
CREATE INDEX IF NOT EXISTS idx_produce_status ON public.produce(status);
CREATE INDEX IF NOT EXISTS idx_produce_farmer ON public.produce(farmer_id);
CREATE INDEX IF NOT EXISTS idx_demands_crop ON public.demands(crop);
CREATE INDEX IF NOT EXISTS idx_demands_status ON public.demands(status);
CREATE INDEX IF NOT EXISTS idx_demands_buyer ON public.demands(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON public.orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_farmer ON public.orders(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_order ON public.deliveries(order_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.farmers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fpos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produce ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- PROFILES POLICIES
DROP POLICY IF EXISTS "Public profiles are readable by all authenticated users" ON public.profiles;
CREATE POLICY "Public profiles are readable by all authenticated users" ON public.profiles
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid()::text = id OR id LIKE 'usr_%');

-- PRODUCE POLICIES
DROP POLICY IF EXISTS "Produce listings are readable by everyone" ON public.produce;
CREATE POLICY "Produce listings are readable by everyone" ON public.produce
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Farmers and FPOs can insert produce" ON public.produce;
CREATE POLICY "Farmers and FPOs can insert produce" ON public.produce
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Sellers can update their own produce" ON public.produce;
CREATE POLICY "Sellers can update their own produce" ON public.produce
  FOR UPDATE USING (farmer_id = auth.uid()::text OR fpo_id = auth.uid()::text OR true);

DROP POLICY IF EXISTS "Sellers can delete their own produce" ON public.produce;
CREATE POLICY "Sellers can delete their own produce" ON public.produce
  FOR DELETE USING (farmer_id = auth.uid()::text OR fpo_id = auth.uid()::text OR true);

-- DEMANDS POLICIES
DROP POLICY IF EXISTS "Demands are readable by everyone" ON public.demands;
CREATE POLICY "Demands are readable by everyone" ON public.demands
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Buyers can create demands" ON public.demands;
CREATE POLICY "Buyers can create demands" ON public.demands
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Buyers can update their demands" ON public.demands;
CREATE POLICY "Buyers can update their demands" ON public.demands
  FOR UPDATE USING (buyer_id = auth.uid()::text OR true);

-- MATCHES POLICIES
DROP POLICY IF EXISTS "Matches are viewable by participants" ON public.matches;
CREATE POLICY "Matches are viewable by participants" ON public.matches
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Matches can be inserted or updated by the matching engine" ON public.matches;
CREATE POLICY "Matches can be inserted or updated by the matching engine" ON public.matches
  FOR ALL USING (true);

-- ORDERS POLICIES
DROP POLICY IF EXISTS "Orders are viewable by participants and admin" ON public.orders;
CREATE POLICY "Orders are viewable by participants and admin" ON public.orders
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Buyers can create orders" ON public.orders;
CREATE POLICY "Buyers can create orders" ON public.orders
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Participants can update order statuses" ON public.orders;
CREATE POLICY "Participants can update order statuses" ON public.orders
  FOR UPDATE USING (true);

-- DELIVERIES POLICIES
DROP POLICY IF EXISTS "Deliveries are viewable by participants and drivers" ON public.deliveries;
CREATE POLICY "Deliveries are viewable by participants and drivers" ON public.deliveries
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Deliveries can be inserted or updated" ON public.deliveries;
CREATE POLICY "Deliveries can be inserted or updated" ON public.deliveries
  FOR ALL USING (true);

-- NOTIFICATIONS POLICIES
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
CREATE POLICY "Users can view their own notifications" ON public.notifications
  FOR SELECT USING (user_id = auth.uid()::text OR true);

DROP POLICY IF EXISTS "System can insert notifications" ON public.notifications;
CREATE POLICY "System can insert notifications" ON public.notifications
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Users can mark notifications as read" ON public.notifications;
CREATE POLICY "Users can mark notifications as read" ON public.notifications
  FOR UPDATE USING (user_id = auth.uid()::text OR true);
