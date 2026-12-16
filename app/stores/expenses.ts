import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'

export interface Expense {
  id: string
  tenant_id: string
  description: string
  category: string
  amount: number
  date: string
  supplier_name?: string
  reference?: string
  status: 'paid' | 'pending'
  attachment_url?: string
  created_at: string
}

export const useExpenseStore = defineStore('expenses', {
  state: () => ({
    expenses: [] as Expense[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    totalExpenses: (state) => {
      return state.expenses
        .filter(e => e.status === 'paid')
        .reduce((acc, exp) => acc + Number(exp.amount), 0)
    },

    expensesByCategory: (state) => {
      const grouped: Record<string, number> = {}
      state.expenses.forEach(exp => {
        grouped[exp.category] = (grouped[exp.category] || 0) + Number(exp.amount)
      })
      return Object.entries(grouped)
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount)
    }
  },

  actions: {
    async fetchExpenses() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('expenses')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('date', { ascending: false })

        if (error) throw error
        this.expenses = data as Expense[]
      } catch (err: any) {
        this.error = err.message
        console.error('Erro ao carregar despesas:', err)
      } finally {
        this.loading = false
      }
    },

    async addExpense(expense: Omit<Expense, 'id' | 'tenant_id' | 'created_at'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      this.loading = true
      try {
        const payload = {
          ...expense,
          tenant_id: tenantStore.currentTenant.id
        }

        const { data, error } = await client
          .from('expenses')
          .insert(payload)
          .select()
          .single()

        if (error) throw error
        
        const newDoc = data as Expense
        this.expenses.unshift(newDoc)
        return newDoc
      } catch (err: any) {
        this.error = err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    async deleteExpense(id: string) {
      const client = useSupabaseClient<any>()
      try {
        const { error } = await client
          .from('expenses')
          .delete()
          .eq('id', id)

        if (error) throw error
        this.expenses = this.expenses.filter(e => e.id !== id)
      } catch (err: any) {
        this.error = err.message
        throw err
      }
    }
  }
})
