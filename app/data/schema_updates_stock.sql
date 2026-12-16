-- Fatur: Gestão de Stock (Migração)
-- Adiciona suporte para inventário e histórico de movimentos

-- 1. Atualizar tabela de produtos
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS stock_quantity DECIMAL(15,3) DEFAULT 0,
ADD COLUMN IF NOT EXISTS min_stock_level DECIMAL(15,3) DEFAULT 5,
ADD COLUMN IF NOT EXISTS track_stock BOOLEAN DEFAULT FALSE;

-- 2. Criar tabela de movimentos de stock
CREATE TABLE IF NOT EXISTS public.stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('IN', 'OUT', 'ADJUST')),
    quantity DECIMAL(15,3) NOT NULL,
    reason TEXT,
    reference_id UUID, -- Pode ser o ID da fatura (documento)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- 3. Índices de Performance
CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON public.stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_company ON public.stock_movements(company_id);

-- 4. Segurança (RLS)
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Utilizador gere movimentos de stock da sua empresa" ON public.stock_movements
    FOR ALL USING (
        company_id IN (SELECT id FROM public.companies WHERE owner_id = auth.uid())
    );

COMMENT ON TABLE public.stock_movements IS 'Histórico de todas as entradas e saídas de inventário por empresa.';
