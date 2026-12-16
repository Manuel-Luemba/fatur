import { defineEventHandler, readBody, createError } from 'h3'
import { serverSupabaseClient } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const client = await serverSupabaseClient(event)
  
  if (!body.tenantId || !body.month || !body.year) {
    throw createError({ statusCode: 400, statusMessage: 'tenantId, month e year são obrigatórios.' })
  }

  // 1. Obter Tenant
  const { data: tenant, error: tenantErr } = await client
    .from('tenants')
    .select('*')
    .eq('id', body.tenantId)
    .single()

  if (tenantErr || !tenant) {
    throw createError({ statusCode: 404, statusMessage: 'Tenant não encontrado.' })
  }

  // 2. Obter Faturas do período
  const startDate = new Date(body.year, body.month - 1, 1).toISOString()
  const endDate = new Date(body.year, body.month, 0).toISOString()

  const { data: invoices, error: invErr } = await client
    .from('invoices')
    .select('*, items:invoice_items(*)')
    .eq('tenant_id', body.tenantId)
    .gte('date', startDate)
    .lte('date', endDate)

  if (invErr) {
    throw createError({ statusCode: 500, statusMessage: 'Erro ao buscar faturas.' })
  }

  // 3. Estrutura Base SAF-T AO (simplificada para o POC)
  const xml = `<?xml version="1.0" encoding="Windows-1252"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01">
  <Header>
    <AuditFileVersion>1.01_01</AuditFileVersion>
    <CompanyID>${tenant.nif}</CompanyID>
    <TaxRegistrationNumber>${tenant.nif}</TaxRegistrationNumber>
    <TaxAccountingBasis>F</TaxAccountingBasis>
    <CompanyName>${tenant.name}</CompanyName>
    <BusinessName>${tenant.name}</BusinessName>
    <CompanyAddress>
      <AddressDetail>${tenant.address || 'Desconhecido'}</AddressDetail>
      <City>${tenant.city || 'Desconhecido'}</City>
      <Country>AO</Country>
    </CompanyAddress>
    <FiscalYear>${body.year}</FiscalYear>
    <StartDate>${startDate.split('T')[0]}</StartDate>
    <EndDate>${endDate.split('T')[0]}</EndDate>
    <CurrencyCode>AOA</CurrencyCode>
    <DateCreated>${new Date().toISOString().split('T')[0]}</DateCreated>
    <TaxEntity>Global</TaxEntity>
    <ProductCompanyTaxID>999999999</ProductCompanyTaxID>
    <SoftwareCertificateNumber>0000/AGT/2026</SoftwareCertificateNumber>
    <ProductID>Fatur Angola v1.0</ProductID>
    <ProductVersion>1.0</ProductVersion>
  </Header>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>${invoices?.length || 0}</NumberOfEntries>
      <TotalDebit>0.00</TotalDebit>
      <TotalCredit>${invoices?.reduce((acc, inv) => acc + Number(inv.total_amount), 0).toFixed(2) || '0.00'}</TotalCredit>
      <!-- As faturas entrariam aqui no loop -->
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>`

  return {
    status: 'success',
    xml,
    message: 'Ficheiro SAF-T gerado com sucesso (Estrutura Base)'
  }
})
