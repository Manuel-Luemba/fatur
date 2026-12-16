import { createError } from 'h3'
import crypto from 'node:crypto'
import { serverSupabaseClient, serverSupabaseUser } from '#supabase/server'

/**
 * Rota de Servidor para Assinatura RSA de Facturas
 * Esta rota garante que a Chave Privada nunca sai do ambiente do servidor.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const user = await serverSupabaseUser(event)
  const client = await serverSupabaseClient(event)

  if (!user) {
    throw createError({ statusCode: 401, message: 'Não autorizado' })
  }

  const { invoiceData } = body
  const tenantId = body.tenantId || body.companyId

  if (!invoiceData || !tenantId) {
    throw createError({ statusCode: 400, message: 'Dados incompletos: invoiceData e tenantId são obrigatórios' })
  }

  try {
    // 1. Obter a Assinatura da fatura anterior para este tipo e tenant (com fallback para company_id se legado)
    let lastInvoice: any = null
    const { data: byTenant, error: tenantErr } = await client
      .from('invoices')
      .select('hash')
      .eq('tenant_id', tenantId)
      .eq('type', invoiceData.type)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!tenantErr && byTenant) {
      lastInvoice = byTenant
    } else {
      const { data: byCompany } = await client
        .from('invoices')
        .select('hash')
        .eq('company_id', tenantId)
        .eq('type', invoiceData.type)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()
      lastInvoice = byCompany
    }

    const previousHash = lastInvoice?.hash || '0'
    const systemDateTime = new Date().toISOString().split('.')[0] // YYYY-MM-DDTHH:mm:ss
    
    // 2. Criar a string de concatenação (Padrão AGT/AT)
    // Formato: Data;DataHora;Numero;Total;HashAnterior
    const totalFormated = Number(invoiceData.total_amount).toFixed(2)
    const concatString = `${invoiceData.date};${systemDateTime};${invoiceData.number};${totalFormated};${previousHash}`

    // 3. Assinar com RSA-SHA1 (Padrão comum em faturação certificada)
    const privateKey = process.env.RSA_PRIVATE_KEY?.replace(/\\n/g, '\n')
    
    if (!privateKey) {
      throw createError({ statusCode: 500, message: 'Configuração RSA em falta no servidor' })
    }

    const signer = crypto.createSign('RSA-SHA1')
    signer.update(concatString)
    const signature = signer.sign(privateKey, 'base64')

    // 4. Gerar o Hash curto (ex: os primeiros 4 caracteres da assinatura para exibição)
    const displayHash = signature.substring(0, 4)

    return {
      status: 'success',
      hash: displayHash,
      signature: signature,
      previous_hash: previousHash,
      control_number: '1',
      system_time: systemDateTime
    }
  } catch (error: any) {
    console.error('RSA Signing Error:', error)
    throw createError({
      statusCode: 500,
      message: `Erro ao assinar documento: ${error.message}`
    })
  }
})
