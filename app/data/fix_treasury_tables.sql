-- 1. CRIAR TABELA DE CONTAS BANCÁRIAS (Se não existir)
CREATE TABLE IF NOT EXISTS bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    bank_name TEXT NOT NULL,
    account_number TEXT,
    iban TEXT,
    currency TEXT DEFAULT 'AOA',
    initial_balance DECIMAL(15,2) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. CRIAR TABELA DE TRANSAÇÕES (Com a referência correta)
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID REFERENCES companies(id) NOT NULL,
    bank_account_id UUID REFERENCES bank_accounts(id), -- AGORA A TABELA EXISTE
    type TEXT CHECK (type IN ('IN', 'OUT')),
    category TEXT, -- Venda, Compra, Salário, Imposto, etc.
    amount DECIMAL(15,2) NOT NULL,
    description TEXT,
    reference_id TEXT,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. HABILITAR SEGURANÇA (Opcional, mas recomendado)
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
