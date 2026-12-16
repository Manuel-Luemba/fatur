-- Fatur: Suporte a Serviços e Conformidade AGT
-- Adiciona o tipo de item e o código de motivo de isenção

ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'P' CHECK (type IN ('P', 'S')),
ADD COLUMN IF NOT EXISTS vat_code TEXT DEFAULT 'NOR';

COMMENT ON COLUMN public.products.type IS 'P para Produto, S para Serviço';
COMMENT ON COLUMN public.products.vat_code IS 'Código de motivo de isenção AGT (ex: NOR, ISE, M01)';
