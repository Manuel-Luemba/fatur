-- Fatur SaaS: Database Schema & Multi-tenancy (Supabase)
-- ---------------------------------------------------------
-- Execute este script no SQL Editor do seu projeto Supabase.

-- 1. EXTENSÕES (Se ainda não estiverem ativas)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABELA DE EMPRESAS (Tenants)
CREATE TABLE IF NOT EXISTS public.companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    nif TEXT UNIQUE,
    address TEXT,
    phone TEXT,
    email TEXT,
    logo_url TEXT,
    agt_cert_number TEXT DEFAULT '204/AGT/2026',
    is_onboarded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABELA DE CLIENTES (Pertence a uma empresa)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    nif TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABELA DE PRODUTOS (Pertence a uma empresa)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    sku TEXT,
    price DECIMAL(15,2) NOT NULL DEFAULT 0,
    unit TEXT DEFAULT 'un',
    vat_rate INTEGER DEFAULT 14, -- Padrão Angola 14%
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABELA DE DOCUMENTOS (Faturas, Orçamentos, Notas de Preço)
CREATE TABLE IF NOT EXISTS public.invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('FT', 'OR', 'NP')),
    number TEXT NOT NULL,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name TEXT,
    date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    items JSONB NOT NULL DEFAULT '[]',
    subtotal DECIMAL(15,2) DEFAULT 0,
    tax_total DECIMAL(15,2) DEFAULT 0,
    total_amount DECIMAL(15,2) DEFAULT 0,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'canceled')),
    hash TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------
-- SEGURANÇA (RLS - Row Level Security)
-- ---------------------------------------------------------

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Políticas para COMPANIES: Apenas o dono pode ver/editar a sua empresa
CREATE POLICY "Utilizador gere a sua própria empresa" ON public.companies
    FOR ALL USING (auth.uid() = owner_id);

-- Políticas para CUSTOMERS: Apenas acessível se o utilizador for o dono da empresa associada
CREATE POLICY "Utilizador gere clientes da sua empresa" ON public.customers
    FOR ALL USING (
        company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
    );

-- Políticas para PRODUCTS: Idem
CREATE POLICY "Utilizador gere produtos da sua empresa" ON public.products
    FOR ALL USING (
        company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
    );

-- Políticas para INVOICES: Idem
CREATE POLICY "Utilizador gere documentos da sua empresa" ON public.invoices
    FOR ALL USING (
        company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
    );

-- ---------------------------------------------------------
-- INDEXAÇÃO (Performance)
-- ---------------------------------------------------------
CREATE INDEX idx_customers_company ON public.customers(company_id);
CREATE INDEX idx_products_company ON public.products(company_id);
CREATE INDEX idx_invoices_company ON public.invoices(company_id);
CREATE INDEX idx_companies_owner ON public.companies(owner_id);
