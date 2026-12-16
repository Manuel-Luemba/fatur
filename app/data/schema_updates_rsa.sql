-- Fatur: RSA Signing Schema Update
-- Adiciona colunas técnicas para conformidade com AGT (Chaining/Assinatura)

ALTER TABLE public.invoices 
ADD COLUMN IF NOT EXISTS hash_control TEXT DEFAULT '1',
ADD COLUMN IF NOT EXISTS previous_hash TEXT,
ADD COLUMN IF NOT EXISTS signature TEXT;

-- Adiciona last_hash na tabela de empresas para facilitar o encadeamento
ALTER TABLE public.companies
ADD COLUMN IF NOT EXISTS last_hash TEXT DEFAULT '0';

COMMENT ON COLUMN public.invoices.hash IS 'O Hash curto exibido no rodapé da fatura (ex: a1b2-)';
COMMENT ON COLUMN public.invoices.signature IS 'A assinatura RSA completa (Base64)';
COMMENT ON COLUMN public.invoices.previous_hash IS 'O hash da fatura anterior para garantir a integridade da corrente';
