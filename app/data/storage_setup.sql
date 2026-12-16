-- Fatur SaaS: Supabase Storage Configuration
-- ---------------------------------------------------------
-- Execute estes comandos no SQL Editor para configurar o Storage dos Logótipos.

-- 1. CRIAR BUCKET (Se não existir)
-- Nota: Alguns ambientes Supabase exigem criação via UI, 
-- mas este comando tenta criar o bucket 'companies'.
INSERT INTO storage.buckets (id, name, public) 
VALUES ('companies', 'companies', true)
ON CONFLICT (id) DO NOTHING;

-- 2. POLÍTICAS DE SEGURANÇA (RLS para Storage)

-- Permitir que qualquer pessoa veja os logótipos (Público nas faturas)
CREATE POLICY "Logos publicos" ON storage.objects
    FOR SELECT USING (bucket_id = 'companies');

-- Permitir que utilizadores autenticados façam upload para o bucket 'companies'
CREATE POLICY "Utilizadores fazem upload dos seus logos" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'companies' AND 
        auth.role() = 'authenticated'
    );

-- Permitir que utilizadores apaguem/atualizem os seus próprios ficheiros
CREATE POLICY "Utilizadores gerem os seus logos" ON storage.objects
    FOR UPDATE OR DELETE USING (
        bucket_id = 'companies' AND 
        auth.uid() = owner
    );
