import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'

export interface Supplier {
  id: string
  tenant_id: string
  name: string
  nif: string
  address: string
  email: string
  phone: string
  category: string
  balance?: number
  created_at: string
}

export const useSupplierStore = defineStore('suppliers', {
  state: () => ({
    suppliers: [] as Supplier[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetchSuppliers() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('suppliers')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('name', { ascending: true })

        if (error) throw error
        this.suppliers = data as Supplier[]
      } catch (e: any) {
        this.error = e.message
        console.error('Failed to fetch suppliers:', e)
      } finally {
        this.loading = false
      }
    },

    async addSupplier(supplier: Omit<Supplier, 'id' | 'tenant_id' | 'created_at'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      this.loading = true
      try {
        const payload = { ...supplier, tenant_id: tenantStore.currentTenant.id }
        const { data, error } = await client
          .from('suppliers')
          .insert(payload)
          .select()
          .single()

        if (error) throw error
        this.suppliers.unshift(data as Supplier)
        return data as Supplier
      } catch (e: any) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    }
  }
})
