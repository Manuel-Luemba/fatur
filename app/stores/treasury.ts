import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'

export interface TreasuryBankAccount {
  id: string
  bank_name: string
  account_number: string
  iban: string
  currency: string
  initial_balance: number
  current_balance: number
  is_active: boolean
}

export interface Transaction {
  id?: string
  bank_account_id?: string
  type: 'IN' | 'OUT'
  method: 'CASH' | 'TRANSFER' | 'TPA' | 'MULTICAIXA' | 'OTHER'
  category: string
  amount: number
  description: string
  reference_id?: string
  supplier_id?: string
  date: string
  created_at?: string
}

export const useTreasuryStore = defineStore('treasury', {
  state: () => ({
    transactions: [] as Transaction[],
    bankAccounts: [] as TreasuryBankAccount[],
    loading: false,
    error: null as string | null,
    
    // UI Persistence
    ui: {
      selectedAccountId: 'all',
      dateRange: 'this-month',
      searchQuery: ''
    }
  }),

  getters: {
    totalInflow: (state) => state.transactions
      .filter(t => t.type === 'IN')
      .reduce((acc, t) => acc + Number(t.amount), 0),
      
    totalOutflow: (state) => state.transactions
      .filter(t => t.type === 'OUT')
      .reduce((acc, t) => acc + Number(t.amount), 0),
      
    netBalance(): number {
      return this.totalInflow - this.totalOutflow
    },

    consolidatedBalance: (state) => state.bankAccounts
      .reduce((acc, b) => acc + Number(b.current_balance), 0)
  },

  actions: {
    async fetchAll() {
      await Promise.all([
        this.fetchBankAccounts(),
        this.fetchTransactions()
      ])
    },

    initPersistence() {
      if (import.meta.client) {
        const saved = localStorage.getItem('fatur_treasury_ui')
        if (saved) this.ui = { ...this.ui, ...JSON.parse(saved) }
      }
    },

    setUI(data: Partial<{ selectedAccountId: string, dateRange: string }>) {
      this.ui = { ...this.ui, ...data }
      if (import.meta.client) {
        localStorage.setItem('fatur_treasury_ui', JSON.stringify(this.ui))
      }
    },

    setupRealtime() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      const notificationStore = useNotificationStore()
      
      if (!tenantStore.currentTenant?.id) return

      console.log('🔌 Ativando WebSocket para Tesouraria...')

      client
        .channel('public:treasury')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'transactions',
          filter: `tenant_id=eq.${tenantStore.currentTenant.id}` 
        }, (payload: any) => {
          this.fetchTransactions()
          this.fetchBankAccounts()
          
          if (payload.eventType === 'INSERT') {
            notificationStore.add({
              title: 'Movimento de Caixa',
              message: `${payload.new.type === 'IN' ? 'Entrada' : 'Saída'} de ${payload.new.amount.toLocaleString()} AOA em ${payload.new.category}`,
              type: payload.new.type === 'IN' ? 'success' : 'info'
            })
          }
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'bank_accounts',
          filter: `tenant_id=eq.${tenantStore.currentTenant.id}`
        }, () => {
          this.fetchBankAccounts()
        })
        .subscribe()
    },

    async fetchBankAccounts() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) return

      try {
        const { data, error } = await client
          .from('bank_accounts')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .eq('is_active', true)

        if (error) throw error
        this.bankAccounts = data
      } catch (err: any) {
        this.error = err.message
      }
    },

    async fetchTransactions() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('transactions')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('date', { ascending: false })

        if (error) throw error
        this.transactions = data
      } catch (err: any) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    },

    async addTransaction(transaction: Omit<Transaction, 'id' | 'tenant_id' | 'created_at'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      this.loading = true
      try {
        let bankId = transaction.bank_account_id

        if (!bankId) {
          if (this.bankAccounts.length === 0) await this.fetchBankAccounts()
          
          if (transaction.method === 'CASH') {
            bankId = this.bankAccounts.find(b => b.bank_name.toLowerCase().includes('caixa'))?.id || this.bankAccounts[0]?.id
          } else {
            bankId = this.bankAccounts.find(b => !b.bank_name.toLowerCase().includes('caixa'))?.id || this.bankAccounts[0]?.id
          }
        }

        if (!bankId) throw new Error('Nenhuma conta bancária configurada para registar a transação.')

        const { error } = await client
          .from('transactions')
          .insert({
            ...transaction,
            bank_account_id: bankId,
            tenant_id: tenantStore.currentTenant.id
          })

        if (error) throw error
        
        await Promise.all([
          this.fetchTransactions(),
          this.fetchBankAccounts()
        ])
      } catch (e: any) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    }
  }
})
