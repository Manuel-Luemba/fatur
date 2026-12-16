-- Fatur - Supabase SQL Schema (MVP + AGT-Ready)

-- 1. Tenants (Companies)
CREATE TABLE tenants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    nif TEXT NOT NULL UNIQUE,
    address TEXT,
    city TEXT,
    logo_url TEXT,
    phone TEXT,
    email TEXT,
    rsa_private_key TEXT, -- Encrypted at application level
    rsa_public_key TEXT,
    last_hash TEXT DEFAULT '0', -- For AGT Chaining
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Profiles (Users linked to Tenants)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    tenant_id UUID REFERENCES tenants(id),
    full_name TEXT,
    role TEXT DEFAULT 'operator', -- admin, manager, operator
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Customers (Clients of each Tenant)
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    name TEXT NOT NULL,
    nif TEXT DEFAULT '999999999', -- Final Consumer default for Angola
    address TEXT,
    email TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Products & Services
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    name TEXT NOT NULL,
    sku TEXT,
    price DECIMAL(15,2) NOT NULL DEFAULT 0,
    unit TEXT DEFAULT 'un',
    vat_rate DECIMAL(5,2) DEFAULT 14.00, -- Default Angola VAT
    vat_code TEXT DEFAULT 'NOR', -- NOR, ISE, etc.
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Invoices (Documents)
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    customer_id UUID REFERENCES customers(id) NOT NULL,
    number TEXT NOT NULL, -- Format: FT 2024/1
    sequence_number INT NOT NULL,
    date DATE DEFAULT CURRENT_DATE,
    total_net DECIMAL(15,2) NOT NULL,
    total_vat DECIMAL(15,2) NOT NULL,
    total_gross DECIMAL(15,2) NOT NULL,
    status TEXT DEFAULT 'draft', -- draft, signed, cancelled
    
    -- AGT Compliance Fields (for Phase 3)
    hash TEXT, 
    signature TEXT,
    previous_hash TEXT,
    control_number TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(tenant_id, number)
);

-- 6. Invoice Items
CREATE TABLE invoice_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id),
    name TEXT NOT NULL,
    quantity DECIMAL(15,3) NOT NULL,
    unit_price DECIMAL(15,2) NOT NULL,
    vat_rate DECIMAL(5,2) NOT NULL,
    total DECIMAL(15,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Data API Explicit Grants (Supabase May 30, 2026 Requirement)
-- Concessões explícitas necessárias para acesso via supabase-js, PostgREST ou GraphQL

-- tenants
GRANT SELECT ON public.tenants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenants TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tenants TO service_role;

-- profiles
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;

-- customers
GRANT SELECT ON public.customers TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers TO service_role;

-- products
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO service_role;

-- invoices
GRANT SELECT ON public.invoices TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoices TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoices TO service_role;

-- invoice_items
GRANT SELECT ON public.invoice_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoice_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.invoice_items TO service_role;

-- RLS (Row Level Security) Configuration
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;

-- 8. Auth Trigger: Auto-create Profile
-- Creates a profile automatically when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', 'operator');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- 9. Helper Function: Get User's Tenant ID
-- Quickly fetches the tenant_id of the current user, bypassing RLS to avoid recursion
CREATE OR REPLACE FUNCTION public.get_user_tenant_id()
RETURNS uuid AS $$
  SELECT tenant_id FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER;


-- 10. RLS Policies (Multi-Tenant Isolation)

-- PROFILES
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);

-- TENANTS
CREATE POLICY "Users can view their tenant" ON public.tenants
  FOR SELECT TO authenticated USING (id = public.get_user_tenant_id());

CREATE POLICY "Users can insert a tenant" ON public.tenants
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Users can update their tenant" ON public.tenants
  FOR UPDATE TO authenticated USING (id = public.get_user_tenant_id());

-- CUSTOMERS
CREATE POLICY "Tenant isolation for customers" ON public.customers
  FOR ALL TO authenticated 
  USING (tenant_id = public.get_user_tenant_id())
  WITH CHECK (tenant_id = public.get_user_tenant_id());

-- PRODUCTS
CREATE POLICY "Tenant isolation for products" ON public.products
  FOR ALL TO authenticated 
  USING (tenant_id = public.get_user_tenant_id())
  WITH CHECK (tenant_id = public.get_user_tenant_id());

-- INVOICES
CREATE POLICY "Tenant isolation for invoices" ON public.invoices
  FOR ALL TO authenticated 
  USING (tenant_id = public.get_user_tenant_id())
  WITH CHECK (tenant_id = public.get_user_tenant_id());

-- INVOICE ITEMS
CREATE POLICY "Tenant isolation for invoice items" ON public.invoice_items
  FOR ALL TO authenticated 
  USING (
    EXISTS (
      SELECT 1 FROM public.invoices 
      WHERE invoices.id = invoice_items.invoice_id 
      AND invoices.tenant_id = public.get_user_tenant_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.invoices 
      WHERE invoices.id = invoice_items.invoice_id 
      AND invoices.tenant_id = public.get_user_tenant_id()
    )
  );
