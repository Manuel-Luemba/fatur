import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'
import { useStockStore } from './stock'
import type { Invoice, InvoiceItem, InvoiceStatus, DocumentType } from '../types'

export const useInvoiceStore = defineStore('invoices', {
  state: () => ({
    invoices: [] as Invoice[],
    loading: false,
    error: null as string | null,
    
    // UI State Persistence
    ui: {
      activeTab: 'ALL',
      searchQuery: ''
    },
    
    // Document Draft
    draft: {
      type: 'FT' as DocumentType,
      customer_id: '',
      items: [] as InvoiceItem[],
      notes: '',
      date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    }
  }),

  getters: {
    getInvoiceById: (state) => (id: string) => state.invoices.find(i => i.id === id),
    
    totalBilled: (state) => {
      return state.invoices
        .filter(i => i.type === 'FT' && i.status !== 'canceled')
        .reduce((acc, inv) => acc + Number(inv.total_amount), 0)
    },
    
    pendingAmount: (state) => {
      return state.invoices
        .filter(i => i.type === 'FT' && i.status === 'pending')
        .reduce((acc, inv) => acc + Number(inv.total_amount), 0)
    },

    totalVAT: (state) => {
      return state.invoices
        .filter(i => i.type === 'FT' && i.status !== 'canceled')
        .reduce((acc, inv) => acc + Number(inv.tax_total || 0), 0)
    },

    invoiceCount: (state) => state.invoices.filter(i => i.type === 'FT').length,
    quoteCount: (state) => state.invoices.filter(i => i.type === 'OR').length,
    priceNoteCount: (state) => state.invoices.filter(i => i.type === 'NP').length,
    
    // Lucro Total (Faturamento - Custo de todos os itens de faturas FT)
    totalProfit: (state) => {
      return state.invoices
        .filter(i => i.type === 'FT' && i.status !== 'canceled')
        .reduce((acc, inv) => {
          const cost = inv.items?.reduce((sum, item) => sum + (Number(item.costPrice || 0) * Number(item.quantity)), 0) || 0
          return acc + (Number(inv.total_amount) - cost)
        }, 0)
    },

    // Fluxo de Caixa (Faturas pendentes por data de vencimento)
    cashFlow: (state) => {
      const forecast: Record<string, number> = {}
      state.invoices
        .filter(i => i.status === 'pending' && i.type === 'FT')
        .forEach(inv => {
          const date = inv.due_date || inv.date
          forecast[date] = (forecast[date] || 0) + Number(inv.total_amount)
        })
      
      return Object.entries(forecast)
        .map(([date, total]) => ({ date, total }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 30) // Próximos 30 dias de vencimento
    },

    // Lucratividade por Produto (Top 5)
    profitByProduct: (state) => {
      const profits: Record<string, { name: string, profit: number }> = {}
      
      state.invoices
        .filter(i => i.type === 'FT' && i.status !== 'canceled')
        .forEach(inv => {
          inv.items?.forEach(item => {
            const profit = (Number(item.unitPrice) - Number(item.costPrice || 0)) * Number(item.quantity)
            if (profits[item.description]) {
              profits[item.description].profit += profit
            } else {
              profits[item.description] = { name: item.description, profit }
            }
          })
        })

      return Object.values(profits)
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 5)
    },

    // Agrupamento por dia para o gráfico de performance
    dailyRevenue: (state) => {
      const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - i)
        return d.toISOString().split('T')[0]
      }).reverse()

      return last7Days.map(date => {
        const total = state.invoices
          .filter(i => i.date === date && i.type === 'FT' && i.status !== 'canceled')
          .reduce((acc, inv) => acc + Number(inv.total_amount), 0)
        return { date, total }
      })
    },

    // Performance por utilizador (Hoje vs Ontem)
    userPerformance: (state) => (userId: string) => {
      const today = new Date().toISOString().split('T')[0]
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

      const getStats = (date: string) => {
        const docs = state.invoices.filter(i => (i as any).created_by === userId && i.date === date && i.type === 'FT')
        return {
          count: docs.length,
          total: docs.reduce((acc, i) => acc + Number(i.total_amount), 0)
        }
      }

      const todayStats = getStats(today)
      const yesterdayStats = getStats(yesterday)

      return {
        today: todayStats,
        yesterday: yesterdayStats,
        growth: yesterdayStats.total > 0 
          ? ((todayStats.total - yesterdayStats.total) / yesterdayStats.total) * 100 
          : 0
      }
    },

    // Distribuição por estado (Donut Chart)
    statusStats: (state) => {
      const paid = state.invoices.filter(i => i.status === 'paid').length
      const pending = state.invoices.filter(i => i.status === 'pending').length
      const canceled = state.invoices.filter(i => i.status === 'canceled').length
      return { paid, pending, canceled }
    },

    // Dados para o gráfico de linha dos últimos 30 dias
    monthlyRevenueChart: (state) => {
      const days = [...Array(30)].map((_, i) => {
        const d = new Date()
        d.setDate(d.getDate() - i)
        return d.toISOString().split('T')[0]
      }).reverse()

      return days.map(date => {
        const total = state.invoices
          .filter(i => i.date === date && ['FT', 'FR'].includes(i.type) && i.status !== 'canceled')
          .reduce((acc, inv) => acc + Number(inv.total_amount), 0)
        return { x: date, y: total }
      })
    },

    // Top 5 Produtos/Serviços por Faturamento
    topProductsByRevenue: (state) => {
      const perf: Record<string, { id: string, name: string, total: number }> = {}
      state.invoices
        .filter(i => ['FT', 'FR'].includes(i.type) && i.status !== 'canceled')
        .forEach(inv => {
          inv.items?.forEach(item => {
            if (!item.productId) return
            if (!perf[item.productId]) {
              perf[item.productId] = { id: item.productId, name: item.description, total: 0 }
            }
            perf[item.productId].total += Number(item.total)
          })
        })
      return Object.values(perf)
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
    }
  },
 
  actions: {
    initPersistence() {
      if (import.meta.client) {
        const savedUI = localStorage.getItem('fatur_invoices_ui')
        if (savedUI) this.ui = { ...this.ui, ...JSON.parse(savedUI) }
        
        const savedDraft = localStorage.getItem('fatur_invoice_draft')
        if (savedDraft) this.draft = { ...this.draft, ...JSON.parse(savedDraft) }
      }
    },

    setUI(data: Partial<{ activeTab: string, searchQuery: string }>) {
      this.ui = { ...this.ui, ...data }
      if (import.meta.client) {
        localStorage.setItem('fatur_invoices_ui', JSON.stringify(this.ui))
      }
    },

    updateDraft(data: any) {
      this.draft = { ...this.draft, ...data }
      if (import.meta.client) {
        localStorage.setItem('fatur_invoice_draft', JSON.stringify(this.draft))
      }
    },

    clearDraft() {
      this.draft = {
        type: 'FT',
        customer_id: '',
        items: [],
        notes: '',
        date: new Date().toISOString().split('T')[0],
        due_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      }
      if (import.meta.client) {
        localStorage.removeItem('fatur_invoice_draft')
      }
    },

    async fetchInvoices() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        // 1. Procurar as faturas da empresa
        const { data: invoicesData, error: invError } = await client
          .from('invoices')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('created_at', { ascending: false })

        if (invError) throw invError
        if (!invoicesData || invoicesData.length === 0) {
          this.invoices = []
          return
        }

        const invoiceIds = invoicesData.map(i => i.id)
        const customerIds = [...new Set(invoicesData.map(i => i.customer_id))]

        // 2. Procurar itens e clientes em paralelo para performance
        const [itemsRes, customersRes] = await Promise.all([
          client.from('invoice_items').select('*').in('invoice_id', invoiceIds),
          client.from('customers').select('id, phone').in('id', customerIds)
        ])

        const itemsData = itemsRes.data || []
        const customersData = customersRes.data || []

        // 3. Mapear e combinar os dados em memória
        this.invoices = invoicesData.map(inv => {
          const items = itemsData.filter(item => item.invoice_id === inv.id)
          const customer = customersData.find(c => c.id === inv.customer_id)
          
          return {
            ...inv,
            customer_phone: customer?.phone,
            items: items.map((item: any) => ({
              id: item.id,
              productId: item.product_id,
              description: item.name,
              quantity: item.quantity,
              unitPrice: item.unit_price,
              costPrice: item.cost_price,
              taxRate: item.vat_rate,
              taxAmount: (Number(item.unit_price) * Number(item.quantity)) * (Number(item.vat_rate) / 100),
              total: item.total
            }))
          }
        }) as Invoice[]

      } finally {
        this.loading = false
      }
    },

    setupRealtime() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      const notificationStore = useNotificationStore()
      
      if (!tenantStore.currentTenant?.id) return

      console.log('🔌 Ativando WebSocket para Faturas...')

      client
        .channel('public:invoices')
        .on('postgres_changes', { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'invoices',
          filter: `tenant_id=eq.${tenantStore.currentTenant.id}` 
        }, (payload: any) => {
          console.log('📄 Nova Fatura detetada via WebSocket:', payload.new)
          this.fetchInvoices()
          
          // Notificar se não foi o próprio utilizador (opcional, aqui notificamos sempre para demonstração)
          notificationStore.add({
            title: 'Novo Documento',
            message: `Foi emitido um novo documento: ${payload.new.number}`,
            type: 'success'
          })
        })
        .on('postgres_changes', { 
          event: 'UPDATE', 
          schema: 'public', 
          table: 'invoices',
          filter: `tenant_id=eq.${tenantStore.currentTenant.id}` 
        }, () => {
          this.fetchInvoices()
        })
        .subscribe()
    },

    async createInvoice(invoiceData: Omit<Invoice, 'id' | 'tenant_id' | 'number' | 'hash' | 'created_at'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      const syncStore = useSyncStore()
      
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      // Se estiver offline, envia para a fila de sincronização
      if (!syncStore.isOnline) {
        syncStore.addToQueue('invoice', invoiceData)
        // Adicionamos um item temporário à lista para feedback visual
        const tempId = 'offline-' + Math.random().toString(36).substring(7)
        this.invoices.unshift({
          ...invoiceData,
          id: tempId,
          tenant_id: tenantStore.currentTenant.id,
          number: 'AGUARDANDO SYNC',
          status: 'pending',
          hash: 'PENDENTE',
          created_at: new Date().toISOString()
        } as any)
        return { id: tempId, status: 'offline' }
      }

      this.loading = true
      try {
        const year = new Date().getFullYear()
        let docNumber = ''

        // Tentar obter numeração atómica do PostgreSQL via RPC se disponível
        try {
          const { data: seqData, error: seqErr } = await client.rpc('get_next_document_number', {
            p_tenant_id: tenantStore.currentTenant.id,
            p_document_type: invoiceData.type,
            p_year: year
          })

          if (!seqErr && seqData && seqData.length > 0) {
            docNumber = seqData[0].document_number
          }
        } catch (rpcErr) {
          console.warn('RPC get_next_document_number indisponível, usando fallback de contagem:', rpcErr)
        }

        // Fallback resiliente caso o RPC ainda não esteja registado no Supabase
        if (!docNumber) {
          const { count } = await client
            .from('invoices')
            .select('*', { count: 'exact', head: true })
            .eq('tenant_id', tenantStore.currentTenant.id)
            .eq('type', invoiceData.type)

          const sequence = (count || 0) + 1
          docNumber = `${invoiceData.type} ${year}/${sequence.toString().padStart(3, '0')}`
        }
        
        const { data: { user } } = await client.auth.getUser()
        const payload: any = {
          ...invoiceData,
          tenant_id: tenantStore.currentTenant.id,
          number: docNumber,
          created_by: user?.id
        }

        // 2. Se for uma fatura fiscal (FT ou FR), obter assinatura RSA do servidor
        if (['FT', 'FR'].includes(invoiceData.type)) {
          try {
            const signData = await $fetch('/api/invoices/sign', {
              method: 'POST',
              body: {
                invoiceData: {
                  type: invoiceData.type,
                  number: docNumber,
                  date: invoiceData.date,
                  total_amount: invoiceData.total_amount
                },
                tenantId: tenantStore.currentTenant.id
              }
            }) as any

            if (signData.status === 'success') {
              payload.hash = signData.hash
              payload.signature = signData.signature
              payload.previous_hash = signData.previous_hash
              payload.hash_control = signData.control_number
            }
          } catch (err) {
            console.warn('Falha na assinatura digital, guardando para sync posterior:', err)
            syncStore.addToQueue('invoice', invoiceData)
            return { status: 'offline' }
          }
        }

        const { data, error } = await client
          .from('invoices')
          .insert(payload)
          .select()
          .single()

        if (error) throw error
        
        const newDoc = data as Invoice

        // 3. Registar os itens na tabela invoice_items
        const itemsToInsert = invoiceData.items.map(item => ({
          invoice_id: newDoc.id,
          product_id: item.productId,
          name: item.description,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          cost_price: item.costPrice || 0,
          vat_rate: item.taxRate,
          total: item.total
        }))

        const { error: itemsError } = await client
          .from('invoice_items')
          .insert(itemsToInsert)

        if (itemsError) {
          console.error('Erro ao registar itens da fatura:', itemsError)
          // Opcional: Poderíamos apagar a fatura aqui, mas por agora vamos apenas logar
        }

        // 4. Registar movimentos de stock para cada item (apenas se for FT ou FR)
        if (['FT', 'FR'].includes(invoiceData.type)) {
          const stockStore = useStockStore()
          for (const item of invoiceData.items) {
            // SÓ regista movimento se tiver ID de produto E NÃO for serviço
            if (item.productId && item.type !== 'S') {
              await stockStore.logMovement({
                product_id: item.productId,
                type: 'OUT',
                quantity: item.quantity,
                reason: `Venda: ${docNumber}`,
                reference_id: newDoc.id
              })
            }
          }
        }

        newDoc.items = invoiceData.items // Associar itens localmente para o estado
        this.invoices.unshift(newDoc)
        return newDoc
      } catch (err: any) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async updateInvoiceStatus(id: string, status: InvoiceStatus) {
      const client = useSupabaseClient<any>()
      try {
        const { data, error } = await client
          .from('invoices')
          .update({ status })
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        
        const index = this.invoices.findIndex(i => i.id === id)
        if (index !== -1) {
          this.invoices[index] = data as Invoice
        }
      } catch (err: any) {
        this.error = err.message
        throw err
      }
    },

    async convertQuoteToInvoice(quoteId: string) {
      const client = useSupabaseClient<any>()
      const quote = this.invoices.find(i => i.id === quoteId)
      if (!quote || quote.type !== 'OR') {
        throw new Error('Documento não encontrado ou não é um orçamento.')
      }

      this.loading = true
      try {
        const year = new Date().getFullYear()
        const { count } = await client
          .from('invoices')
          .select('*', { count: 'exact', head: true })
          .eq('tenant_id', quote.tenant_id)
          .eq('type', 'FT')

        const sequence = (count || 0) + 1
        const docNumber = `FT ${year}/${sequence.toString().padStart(3, '0')}`
        
        const { data: { user } } = await client.auth.getUser()
        const newInvoicePayload: any = {
          tenant_id: quote.tenant_id,
          customer_id: quote.customer_id,
          customer_name: quote.customer_name,
          subtotal: quote.subtotal,
          tax_total: quote.tax_total,
          total_amount: quote.total_amount,
          type: 'FT',
          number: docNumber,
          date: new Date().toISOString().split('T')[0],
          due_date: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
          status: 'pending',
          notes: (quote.notes || '') + ` (Convertido de ${quote.number})`,
          created_by: user?.id
        }

        // 1. Obter Assinatura RSA para a nova FT
        try {
          const signData = await $fetch('/api/invoices/sign', {
            method: 'POST',
            body: {
              invoiceData: {
                type: 'FT',
                number: docNumber,
                date: newInvoicePayload.date,
                total_amount: newInvoicePayload.total_amount
              },
              tenantId: quote.tenant_id
            }
          }) as any

          if (signData.status === 'success') {
            newInvoicePayload.hash = signData.hash
            newInvoicePayload.signature = signData.signature
            newInvoicePayload.previous_hash = signData.previous_hash
            newInvoicePayload.hash_control = signData.control_number
          }
        } catch (err) {
          console.error('Falha na assinatura durante conversão:', err)
        }

        const { data: newDoc, error } = await client
          .from('invoices')
          .insert(newInvoicePayload)
          .select()
          .single()

        if (error) throw error

        // 2. Copiar Itens
        const itemsToInsert = quote.items.map(item => ({
          invoice_id: newDoc.id,
          product_id: item.productId,
          name: item.description,
          quantity: item.quantity,
          unit_price: item.unitPrice,
          cost_price: item.costPrice || 0,
          vat_rate: item.taxRate,
          total: item.total
        }))

        await client.from('invoice_items').insert(itemsToInsert)

        // 3. Stock OUT
        const stockStore = useStockStore()
        for (const item of quote.items) {
          if (item.productId) {
            await stockStore.logMovement({
              product_id: item.productId,
              type: 'OUT',
              quantity: item.quantity,
              reason: `Conversão: ${newDoc.number}`,
              reference_id: newDoc.id
            })
          }
        }

        await this.fetchInvoices()
        return newDoc
      } catch (err: any) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async voidInvoice(originalInvoice: Invoice, reason: string) {
      const client = useSupabaseClient()
      const tenantStore = useTenantStore()
      
      try {
        this.loading = true
        
        // 1. Gerar número para a Nota de Crédito (NC)
        const { count } = await client
          .from('invoices')
          .select('*', { count: 'exact', head: true })
          .eq('tenant_id', tenantStore.currentTenant.id)
          .eq('type', 'NC')

        const sequence = (count || 0) + 1
        const year = new Date().getFullYear()
        const ncNumber = `NC ${year}/${sequence.toString().padStart(3, '0')}`

        // 2. Payload da NC
        const payload: any = {
          tenant_id: tenantStore.currentTenant.id,
          type: 'NC',
          number: ncNumber,
          customer_id: originalInvoice.customer_id,
          customer_name: originalInvoice.customer_name,
          date: new Date().toISOString().split('T')[0],
          items: originalInvoice.items,
          subtotal: originalInvoice.subtotal,
          tax_total: originalInvoice.tax_total,
          total_amount: originalInvoice.total_amount,
          status: 'paid',
          referenced_number: originalInvoice.number,
          void_reason: reason,
          notes: `Anulação da fatura ${originalInvoice.number}. Motivo: ${reason}`
        }

        // 3. Assinar Digitalmente a NC
        const signData = await $fetch('/api/invoices/sign', {
          method: 'POST',
          body: {
            invoiceData: {
              type: 'NC',
              number: ncNumber,
              date: payload.date,
              total_amount: payload.total_amount
            },
            tenantId: tenantStore.currentTenant.id
          }
        }) as any

        if (signData.status === 'success') {
          payload.hash = signData.hash
          payload.signature = signData.signature
          payload.previous_hash = signData.previous_hash
          payload.hash_control = signData.control_number
        }

        const { data: ncDoc, error: ncErr } = await client
          .from('invoices')
          .insert(payload)
          .select()
          .single()

        if (ncErr) throw ncErr

        await client
          .from('invoices')
          .update({ status: 'canceled' })
          .eq('id', originalInvoice.id)

        await this.fetchInvoices()
        return ncDoc
      } catch (err: any) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async createReceipt(invoice: Invoice) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (invoice.status === 'paid') throw new Error('Esta fatura já está paga.')
      if (invoice.type !== 'FT') throw new Error('Apenas faturas (FT) podem ser liquidadas com recibo.')

      this.loading = true
      try {
        const year = new Date().getFullYear()
        
        // 1. Gerar número para o Recibo (RE)
        const { count } = await client
          .from('invoices')
          .select('*', { count: 'exact', head: true })
          .eq('tenant_id', tenantStore.currentTenant.id)
          .eq('type', 'RE')

        const sequence = (count || 0) + 1
        const reNumber = `RE ${year}/${sequence.toString().padStart(3, '0')}`
        
        const { data: { user } } = await client.auth.getUser()
        
        // 2. Payload do Recibo
        const payload: any = {
          tenant_id: tenantStore.currentTenant.id,
          type: 'RE',
          number: reNumber,
          customer_id: invoice.customer_id,
          customer_name: invoice.customer_name,
          date: new Date().toISOString().split('T')[0],
          items: invoice.items,
          subtotal: invoice.subtotal,
          tax_total: invoice.tax_total,
          total_amount: invoice.total_amount,
          status: 'paid',
          referenced_number: invoice.number,
          notes: `Liquidação total da fatura ${invoice.number}`,
          created_by: user?.id
        }

        // 3. Assinar Digitalmente o RE (Obrigatório AGT)
        const signData = await $fetch('/api/invoices/sign', {
          method: 'POST',
          body: {
            invoiceData: {
              type: 'RE',
              number: reNumber,
              date: payload.date,
              total_amount: payload.total_amount
            },
            tenantId: tenantStore.currentTenant.id
          }
        }) as any

        if (signData.status === 'success') {
          payload.hash = signData.hash
          payload.signature = signData.signature
          payload.previous_hash = signData.previous_hash
          payload.hash_control = signData.control_number
        }

        // 4. Inserir o Recibo
        const { data: reDoc, error: reErr } = await client
          .from('invoices')
          .insert(payload)
          .select()
          .single()

        if (reErr) throw reErr

        // 5. Atualizar a Fatura original para 'paid'
        await client
          .from('invoices')
          .update({ status: 'paid' })
          .eq('id', invoice.id)

        // Atualizar estado local
        const index = this.invoices.findIndex(i => i.id === invoice.id)
        if (index !== -1) {
          this.invoices[index].status = 'paid'
        }
        
        this.invoices.unshift(reDoc as Invoice)
        return reDoc
      } catch (err: any) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    formatWhatsAppPhone(phone: string) {
      if (!phone) return ''
      let clean = phone.replace(/\s/g, '').replace(/\+/g, '')
      if (clean.startsWith('9') && clean.length === 9) {
        clean = '244' + clean
      }
      return clean
    }
  }
})
