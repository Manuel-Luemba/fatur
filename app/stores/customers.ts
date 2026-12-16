import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'

export interface Customer {
  id: string
  tenant_id: string
  name: string
  nif: string
  address: string
  email: string
  phone: string
  balance?: number
  credit_limit?: number
  block_on_overdue?: boolean
  created_at: string
}

export const useCustomerStore = defineStore('customers', {
  state: () => ({
    customers: [] as Customer[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetchCustomers() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('customers')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('name', { ascending: true })

        if (error) throw error
        this.customers = data as Customer[]
      } catch (e: any) {
        this.error = e.message
        console.error('Failed to fetch customers:', e)
      } finally {
        this.loading = false
      }
    },

    async addCustomer(customer: Omit<Customer, 'id' | 'tenant_id' | 'created_at'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      const syncStore = useSyncStore()
      
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      if (!syncStore.isOnline) {
        syncStore.addToQueue('customer', customer)
        const tempId = 'offline-' + Math.random().toString(36).substring(7)
        this.customers.unshift({
          ...customer,
          id: tempId,
          tenant_id: tenantStore.currentTenant.id,
          created_at: new Date().toISOString()
        } as any)
        return { id: tempId, status: 'offline' }
      }

      this.loading = true
      try {
        const payload = {
          ...customer,
          tenant_id: tenantStore.currentTenant.id
        }

        const { data, error } = await client
          .from('customers')
          .insert(payload)
          .select()
          .single()

        if (error) throw error
        
        const newCustomer = data as Customer
        this.customers.unshift(newCustomer)
        return newCustomer
      } catch (e: any) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async updateCustomer(id: string, updates: Partial<Customer>) {
      const client = useSupabaseClient<any>()
      this.loading = true
      try {
        const { data, error } = await client
          .from('customers')
          .update(updates)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        
        const index = this.customers.findIndex(c => c.id === id)
        if (index !== -1) {
          this.customers[index] = data as Customer
        }
      } catch (e: any) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async deleteCustomer(id: string) {
      const client = useSupabaseClient<any>()
      try {
        const { error } = await client
          .from('customers')
          .delete()
          .eq('id', id)

        if (error) throw error
        this.customers = this.customers.filter(c => c.id !== id)
      } catch (e: any) {
        this.error = e.message
        throw e
      }
    }
  }
})
