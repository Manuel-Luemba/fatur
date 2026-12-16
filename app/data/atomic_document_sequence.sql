-- ==============================================================================
-- FATUR SAAS: FUNÇÃO ATÓMICA DE SEQUENCIAÇÃO DE DOCUMENTOS FISCAIS (AGT)
-- Evita condições de corrida (Race Conditions) e furos de numeração fiscal
-- ==============================================================================

-- 1. Tabela de Controlo de Séries e Numeração Sequencial
CREATE TABLE IF NOT EXISTS public.document_sequences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    document_type VARCHAR(10) NOT NULL, -- 'FT', 'FR', 'NC', 'ND', 'OR', 'NP'
    series_year INT NOT NULL,
    current_number INT NOT NULL DEFAULT 0,
    prefix VARCHAR(10) NOT NULL DEFAULT '',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    CONSTRAINT uq_tenant_doc_series UNIQUE (tenant_id, document_type, series_year)
);

-- Habilitar RLS
ALTER TABLE public.document_sequences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants gerem as suas sequências"
    ON public.document_sequences
    FOR ALL
    USING (tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.users WHERE id = auth.uid()));

-- 2. Função Atómica com Row-Level Lock (FOR UPDATE)
CREATE OR REPLACE FUNCTION public.get_next_document_number(
    p_tenant_id UUID,
    p_document_type VARCHAR,
    p_year INT DEFAULT EXTRACT(YEAR FROM CURRENT_DATE)::INT
)
RETURNS TABLE (
    document_number VARCHAR,
    sequence_number INT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_next_num INT;
    v_formatted_num VARCHAR;
BEGIN
    -- Bloqueia a linha da sequência desta empresa e tipo de documento (Atomicidade)
    INSERT INTO public.document_sequences (tenant_id, document_type, series_year, current_number)
    VALUES (p_tenant_id, p_document_type, p_year, 1)
    ON CONFLICT (tenant_id, document_type, series_year)
    DO UPDATE SET 
        current_number = public.document_sequences.current_number + 1,
        updated_at = timezone('utc'::text, now())
    RETURNING current_number INTO v_next_num;

    -- Formata para o padrão AGT: EX: FT 2026/001
    v_formatted_num := p_document_type || ' ' || p_year || '/' || LPAD(v_next_num::TEXT, 3, '0');

    RETURN QUERY SELECT v_formatted_num, v_next_num;
END;
$$;
