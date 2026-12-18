# 🧾 Fatur — Facturação e Gestão Comercial (SaaS Angola)

Aplicação SaaS multi-tenant de facturação e gestão para pequenas e médias empresas em Angola, preparada para as regras da **AGT**: facturas assinadas digitalmente (RSA), exportação **SAF-T (AO)** e mapa de IVA.

## Funcionalidades
- **Facturação:** facturas com numeração sequencial atómica e assinatura RSA
- **POS:** venda rápida com talão térmico
- **Clientes e fornecedores:** extractos de conta e antiguidade de saldos
- **Stock:** produtos, inventário e ajustes
- **Tesouraria e despesas:** fluxo de caixa e fecho mensal
- **RH:** funcionários e processamento salarial
- **Relatórios:** IVA, SAF-T, top performers, previsão de cash-flow
- **Equipa:** multi-utilizador com perfis e Row Level Security

## Tecnologias
Nuxt 3 · Vue 3 · Pinia · Tailwind CSS · ApexCharts · Supabase (PostgreSQL, Auth, Storage, RLS)

## Como correr
```bash
npm install
copy .env.example .env      # preencher SUPABASE_URL e SUPABASE_KEY
node scripts/generate-keys.cjs   # gera o par de chaves RSA para assinar facturas
npm run dev
```
O esquema da base de dados está em `supabase_schema.sql` e `app/data/`.
