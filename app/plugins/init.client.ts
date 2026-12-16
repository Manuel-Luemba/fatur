export default defineNuxtPlugin(async (nuxtApp) => {
  // Only run on client-side as indicated by .client suffix
  if (import.meta.client) {
    const tenantStore = useTenantStore()
    const customerStore = useCustomerStore()
    const productStore = useProductStore()
    const invoiceStore = useInvoiceStore()
    const treasuryStore = useTreasuryStore()
    const syncStore = useSyncStore()
    const posStore = usePOSStore()

    try {
      console.log('🚀 Inicializando Ecossistema Fatur...')
      
      syncStore.init()
      syncStore.loadFromLocalStorage()
      
      await tenantStore.fetchTenant()
      
      // Inicializar Persistência Local (Drafts/Filtros)
      invoiceStore.initPersistence()
      treasuryStore.initPersistence()
      posStore.init()
      
      await Promise.all([
        customerStore.fetchCustomers(),
        productStore.fetchProducts(),
        invoiceStore.fetchInvoices(),
        treasuryStore.fetchBankAccounts()
      ])

      // Ativar WebSockets (Realtime)
      productStore.setupRealtime()
      invoiceStore.setupRealtime()
      treasuryStore.setupRealtime()
      
      console.log('✅ Ecossistema Realtime ativado com sucesso.')
    } catch (error) {
      console.error('❌ Falha na inicialização do Realtime:', error)
    }
  }
})
