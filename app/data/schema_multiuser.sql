-- ==========================================
-- 1. TABELA DE PERFIS (PROFILES)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
    full_name TEXT,
    role TEXT DEFAULT 'operator' CHECK (role IN ('admin', 'manager', 'operator')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 2. FUNÇÃO SEGURA PARA EVITAR RECURSÃO INFINITA
-- ==========================================
-- Esta função obtém o company_id do utilizador atual sem disparar as políticas RLS novamente
CREATE OR REPLACE FUNCTION public.get_user_company_id()
RETURNS UUID AS $$
    SELECT company_id FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- ==========================================
-- 3. POLÍTICAS DA TABELA PROFILES (Segurança contra Invasão)
-- ==========================================
-- A. Leitura: Utilizadores da mesma empresa podem ver-se
CREATE POLICY "Membros da equipa veem perfis uns dos outros" ON public.profiles
    FOR SELECT USING (
        company_id = public.get_user_company_id() OR id = auth.uid()
    );

-- B. Atualização Restrita: Utilizador só pode mudar o próprio nome (impede escalar para admin)
CREATE POLICY "Utilizador atualiza apenas dados pessoais" ON public.profiles
    FOR UPDATE USING (id = auth.uid())
    WITH CHECK (
        id = auth.uid() AND
        role = (SELECT role FROM public.profiles WHERE id = auth.uid()) AND
        company_id = (SELECT company_id FROM public.profiles WHERE id = auth.uid())
    );

-- ==========================================
-- 4. ATUALIZAR POLÍTICAS DOS MÓDULOS GERAIS
-- ==========================================
DROP POLICY IF EXISTS "Utilizador gere clientes da sua empresa" ON public.customers;
CREATE POLICY "Equipa gere clientes da empresa" ON public.customers
    FOR ALL USING (company_id = public.get_user_company_id());

DROP POLICY IF EXISTS "Utilizador gere produtos da sua empresa" ON public.products;
CREATE POLICY "Equipa gere produtos da empresa" ON public.products
    FOR ALL USING (company_id = public.get_user_company_id());

DROP POLICY IF EXISTS "Utilizador gere documentos da sua empresa" ON public.invoices;
CREATE POLICY "Equipa gere documentos da empresa" ON public.invoices
    FOR ALL USING (company_id = public.get_user_company_id());

DROP POLICY IF EXISTS "Utilizador gere despesas da sua empresa" ON public.expenses;
CREATE POLICY "Equipa gere despesas da empresa" ON public.expenses
    FOR ALL USING (company_id = public.get_user_company_id());
