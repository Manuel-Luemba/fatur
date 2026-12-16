-- Fatur: Rastreio de Utilizador (Dashboard Support)
-- Permite que o sistema identifique quem criou cada documento para métricas pessoais.

ALTER TABLE public.invoices 
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) DEFAULT auth.uid();

-- Atualizar documentos existentes com o dono da empresa (fallback) se não estiverem preenchidos
UPDATE public.invoices 
SET created_by = (SELECT owner_id FROM public.companies WHERE id = company_id)
WHERE created_by IS NULL;

-- Criar índice para buscas rápidas no dashboard
CREATE INDEX IF NOT EXISTS idx_invoices_created_by ON public.invoices(created_by);

COMMENT ON COLUMN public.invoices.created_by IS 'ID do utilizador que emitiu o documento (para KPIs pessoais)';
