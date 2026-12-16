-- ==========================================
-- INFRAESTRUTURA FINANCEIRA COMPLETA (FATUR ERP)
-- ==========================================

-- 1. TABELA DE FORNECEDORES
CREATE TABLE IF NOT EXISTS public.suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    nif TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    balance DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- 2. TABELA DE CONTAS BANCÁRIAS (Reforçada)
CREATE TABLE IF NOT EXISTS public.bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    bank_name TEXT NOT NULL,
    account_number TEXT,
    iban TEXT,
    currency VARCHAR(3) DEFAULT 'AOA',
    initial_balance DECIMAL(15,2) DEFAULT 0,
    current_balance DECIMAL(15,2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id),
    updated_by UUID REFERENCES auth.users(id)
);

-- 3. TABELA DE TRANSAÇÕES FINANCEIRAS (Fluxo de Caixa)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
    bank_account_id UUID REFERENCES public.bank_accounts(id) ON DELETE SET NULL,
    type TEXT NOT NULL CHECK (type IN ('IN', 'OUT')),
    method TEXT DEFAULT 'CASH' CHECK (method IN ('CASH', 'TRANSFER', 'TPA', 'MULTICAIXA', 'OTHER')),
    category TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    description TEXT,
    reference_id UUID,
    supplier_id UUID REFERENCES public.suppliers(id) ON DELETE SET NULL,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- 4. ÍNDICES DE PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_transactions_company ON public.transactions(company_id);
CREATE INDEX IF NOT EXISTS idx_transactions_bank ON public.transactions(bank_account_id);
CREATE INDEX IF NOT EXISTS idx_suppliers_company ON public.suppliers(company_id);

-- 5. SEGURANÇA (RLS - Isolamento Multi-tenant Atualizado)
ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Utiliza a função get_user_company_id() do schema_multiuser.sql para garantir que toda a equipa
-- acede à parte financeira e não apenas o dono (owner_id).
CREATE POLICY "Equipa gere fornecedores da empresa" ON public.suppliers
    FOR ALL USING (company_id = public.get_user_company_id());

CREATE POLICY "Equipa gere contas bancárias da empresa" ON public.bank_accounts
    FOR ALL USING (company_id = public.get_user_company_id() AND is_deleted = false);

CREATE POLICY "Equipa gere transações da empresa" ON public.transactions
    FOR ALL USING (company_id = public.get_user_company_id());

-- 6. IMUTABILIDADE FINANCEIRA (Bloqueia UPDATE e DELETE em transações)
-- Ninguém pode editar nem apagar uma transação financeira depois de feita, para evitar fraudes e dessincronização
CREATE RULE no_update_transactions AS ON UPDATE TO public.transactions DO INSTEAD NOTHING;
CREATE RULE no_delete_transactions AS ON DELETE TO public.transactions DO INSTEAD NOTHING;

-- 7. AUTOMAÇÃO: ATUALIZAÇÃO DE SALDO BANCÁRIO (TRIGGER)
-- Esta função corre automaticamente sempre que uma transação é inserida
CREATE OR REPLACE FUNCTION public.fn_update_bank_balance()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'INSERT') THEN
        IF (NEW.type = 'IN') THEN
            UPDATE public.bank_accounts 
            SET current_balance = current_balance + NEW.amount 
            WHERE id = NEW.bank_account_id;
        ELSIF (NEW.type = 'OUT') THEN
            UPDATE public.bank_accounts 
            SET current_balance = current_balance - NEW.amount 
            WHERE id = NEW.bank_account_id;
        END IF;
    END IF;
    -- A condição DELETE foi removida do trigger porque foi bloqueada pelas regras de imutabilidade acima
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trig_update_bank_balance ON public.transactions;
CREATE TRIGGER trig_update_bank_balance
AFTER INSERT ON public.transactions
FOR EACH ROW EXECUTE FUNCTION public.fn_update_bank_balance();

COMMENT ON FUNCTION public.fn_update_bank_balance IS 'Mantém o saldo das contas bancárias sincronizado. Modificações bloqueadas por regras imutáveis.';
