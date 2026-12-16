import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const startDate = query.startDate as string
  const endDate = query.endDate as string
  
  if (!startDate || !endDate) {
    throw createError({ statusCode: 400, message: 'startDate and endDate are required' })
  }

  const client = await serverSupabaseClient(event)
  const user = await serverSupabaseUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Unauthorized' })

  // 1. Fetch Tenant/Company Info (Suporta 'tenants' ou 'companies')
  let company: any = null
  const { data: tenantData } = await client
    .from('tenants')
    .select('*')
    .limit(1)
    .maybeSingle()

  if (tenantData) {
    company = tenantData
  } else {
    const { data: companyData } = await client
      .from('companies')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle()
    company = companyData
  }

  if (!company) throw createError({ statusCode: 404, message: 'Empresa/Tenant não encontrado' })

  const companyId = company.id

  // 2. Fetch Master Files (Customers & Products)
  const [{ data: customers }, { data: products }] = await Promise.all([
    client.from('customers').select('*').or(`tenant_id.eq.${companyId},company_id.eq.${companyId}`),
    client.from('products').select('*').or(`tenant_id.eq.${companyId},company_id.eq.${companyId}`)
  ])

  // 3. Fetch Invoices within range
  const { data: invoices } = await client
    .from('invoices')
    .select('*')
    .or(`tenant_id.eq.${companyId},company_id.eq.${companyId}`)
    .gte('date', startDate)
    .lte('date', endDate)
    .not('status', 'eq', 'draft')

  // 4. Generate XML Header
  const today = new Date().toISOString().split('T')[0]
  
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<AuditFile xmlns="urn:OECD:StandardAuditFile-Tax:AO_1.01_01" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <Header>
    <AuditFileVersion>1.01_01</AuditFileVersion>
    <CompanyID>${company.nif}</CompanyID>
    <TaxRegistrationNumber>${company.nif}</TaxRegistrationNumber>
    <TaxAccountingBasis>S</TaxAccountingBasis>
    <CompanyName>${escapeXml(company.name)}</CompanyName>
    <BusinessName>${escapeXml(company.name)}</BusinessName>
    <CompanyAddress>
      <AddressDetail>${escapeXml(company.address || 'Angola')}</AddressDetail>
      <City>${escapeXml(company.city || 'Luanda')}</City>
      <Country>AO</Country>
    </CompanyAddress>
    <FiscalYear>${startDate.split('-')[0]}</FiscalYear>
    <StartDate>${startDate}</StartDate>
    <EndDate>${endDate}</EndDate>
    <CurrencyCode>AOA</CurrencyCode>
    <DateCreated>${today}</DateCreated>
    <TaxEntity>Global</TaxEntity>
    <ProductCompanyID>Fatur SaaS</ProductCompanyID>
    <ProductDescription>Sistema de Facturação Nuxt</ProductDescription>
    <ProductVersion>1.0.0</ProductVersion>
    <SoftwareCertificateNumber>0/AGT/2026</SoftwareCertificateNumber>
  </Header>
  <MasterFiles>
    ${customers?.map(c => `
    <Customer>
      <CustomerID>${c.id}</CustomerID>
      <AccountID>Desconhecido</AccountID>
      <CustomerTaxID>${c.nif || '999999999'}</CustomerTaxID>
      <CompanyName>${escapeXml(c.name)}</CompanyName>
      <BillingAddress>
        <AddressDetail>${escapeXml(c.address || 'Desconhecido')}</AddressDetail>
        <City>${escapeXml(c.city || 'Luanda')}</City>
        <Country>AO</Country>
      </BillingAddress>
      <SelfBillingIndicator>0</SelfBillingIndicator>
    </Customer>`).join('')}
    
    ${products?.map(p => `
    <Product>
      <ProductCode>${p.id.substring(0, 8)}</ProductCode>
      <ProductGroup>Geral</ProductGroup>
      <ProductDescription>${escapeXml(p.name)}</ProductDescription>
      <ProductNumberCode>${p.id.substring(0, 8)}</ProductNumberCode>
    </Product>`).join('')}
  </MasterFiles>
  <SourceDocuments>
    <SalesInvoices>
      <NumberOfEntries>${invoices?.length || 0}</NumberOfEntries>
      <TotalDebit>0.00</TotalDebit>
      <TotalCredit>${invoices?.reduce((acc, inv) => acc + Number(inv.total_amount), 0).toFixed(2)}</TotalCredit>
      ${invoices?.map(inv => `
      <Invoice>
        <InvoiceNo>${inv.number}</InvoiceNo>
        <DocumentStatus>
          <InvoiceStatus>${inv.status === 'canceled' ? 'A' : 'N'}</InvoiceStatus>
          <InvoiceStatusDate>${inv.date}T12:00:00</InvoiceStatusDate>
          <SourceID>${user.id}</SourceID>
          <SourceBilling>P</SourceBilling>
        </DocumentStatus>
        <Hash>${inv.signature || '---'}</Hash>
        <HashControl>1</HashControl>
        <Period>${inv.date.split('-')[1]}</Period>
        <InvoiceDate>${inv.date}</InvoiceDate>
        <InvoiceType>${inv.type}</InvoiceType>
        <SelfBillingIndicator>0</SelfBillingIndicator>
        <SystemEntryDate>${inv.date}T12:00:00</SystemEntryDate>
        <CustomerID>${inv.customer_id || '999999999'}</CustomerID>
        <Line>
          <LineNumber>1</LineNumber>
          <ProductCode>Geral</ProductCode>
          <ProductDescription>Total Venda</ProductDescription>
          <Quantity>1</Quantity>
          <UnitOfMeasure>UN</UnitOfMeasure>
          <UnitPrice>${inv.total_amount}</UnitPrice>
          <TaxPointDate>${inv.date}</TaxPointDate>
          <Description>Total</Description>
          <CreditAmount>${inv.total_amount}</CreditAmount>
          <Tax>
            <TaxType>IVA</TaxType>
            <TaxCountryRegion>AO</TaxCountryRegion>
            <TaxCode>ISE</TaxCode>
            <TaxPercentage>0.00</TaxPercentage>
          </Tax>
          <SettlementAmount>0.00</SettlementAmount>
        </Line>
        <DocumentTotals>
          <TaxPayable>0.00</TaxPayable>
          <NetTotal>${inv.total_amount}</NetTotal>
          <GrossTotal>${inv.total_amount}</GrossTotal>
        </DocumentTotals>
      </Invoice>`).join('')}
    </SalesInvoices>
  </SourceDocuments>
</AuditFile>`

  event.node.res.setHeader('Content-Type', 'application/xml')
  event.node.res.setHeader('Content-Disposition', `attachment; filename="SAFT_AO_${company.nif}_${startDate}_${endDate}.xml"`)
  
  return xml
})

function escapeXml(unsafe: string) {
  if (!unsafe) return ''
  return unsafe.replace(/[<>&"']/g, function (m) {
    switch (m) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '"': return '&quot;';
      case "'": return '&apos;';
      default: return m;
    }
  });
}
