-- ==========================================
-- BLINDAGEM DE DADOS (RLS) - FATUR ERP
-- ==========================================

-- 1. Habilitar RLS em todas as tabelas
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE treasury_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_profiles ENABLE ROW LEVEL SECURITY;

-- 2. Função auxiliar para obter a empresa do utilizador logado
-- Assume-se que existe uma tabela 'user_profiles' vinculando auth.uid() a company_id
CREATE OR REPLACE FUNCTION get_my_company()
RETURNS uuid AS $$
  SELECT company_id FROM user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 3. Políticas para CLIENTES (Isolamento Total)
CREATE POLICY "Utilizadores só vêem clientes da sua empresa" 
ON customers FOR SELECT 
USING (company_id = get_my_company());

CREATE POLICY "Utilizadores só inserem clientes na sua empresa" 
ON customers FOR INSERT 
WITH CHECK (company_id = get_my_company());

CREATE POLICY "Utilizadores só editam clientes da sua empresa" 
ON customers FOR UPDATE 
USING (company_id = get_my_company());

-- 4. Políticas para FATURAS (Crítico para Fiscalidade)
CREATE POLICY "Isolamento de Faturas por Empresa" 
ON invoices FOR ALL 
USING (company_id = get_my_company());

-- 5. Políticas para ITENS DE FATURA (Segurança em cascata)
CREATE POLICY "Isolamento de Itens de Fatura" 
ON invoice_items FOR ALL 
USING (
  exists (
    select 1 from invoices 
    where invoices.id = invoice_items.invoice_id 
    and invoices.company_id = get_my_company()
  )
);

-- 6. Políticas para PRODUTOS (Gestão de Inventário)
CREATE POLICY "Isolamento de Catálogo de Produtos" 
ON products FOR ALL 
USING (company_id = get_my_company());

-- 7. Políticas para TESOURARIA (Segurança Financeira)
CREATE POLICY "Isolamento de Transações Financeiras" 
ON treasury_transactions FOR ALL 
USING (company_id = get_my_company());

-- 8. Políticas para FORNECEDORES
CREATE POLICY "Isolamento de Fornecedores" 
ON suppliers FOR ALL 
USING (company_id = get_my_company());

-- 9. Política para a própria EMPRESA (Apenas leitura/edição própria)
CREATE POLICY "Acesso aos dados da própria empresa" 
ON company_profiles FOR ALL 
USING (id = get_my_company());

-- ==========================================
-- NOTA: Execute este script no SQL Editor do Supabase.
-- Garanta que a tabela 'user_profiles' existe e está populada.
-- ==========================================
