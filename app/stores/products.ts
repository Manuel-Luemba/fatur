import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'

export interface Product {
  id: string
  tenant_id: string
  name: string
  sku: string
  type: 'P' | 'S'
  price: number
  cost_price: number
  unit: string
  vat_rate: number
  vat_code: string
  stock_quantity: number
  track_stock: boolean
  min_stock_level: number
  created_at: string
}

export const useProductStore = defineStore('products', {
  state: () => ({
    products: [] as Product[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async fetchProducts() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('products')
          .select('*')
          .eq('tenant_id', tenantStore.currentTenant.id)
          .order('name', { ascending: true })

        if (error) throw error
        this.products = data as Product[]
      } finally {
        this.loading = false
      }
    },

    setupRealtime() {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      const notificationStore = useNotificationStore()
      
      if (!tenantStore.currentTenant?.id) return

      console.log('🔌 Ativando WebSocket para Stock...')

      client
        .channel('public:products')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'products',
          filter: `tenant_id=eq.${tenantStore.currentTenant.id}` 
        }, (payload: any) => {
          this.fetchProducts()
          
          if (payload.new && payload.new.track_stock && payload.new.stock_quantity <= (payload.new.min_stock_level || 5)) {
             notificationStore.add({
                title: 'Alerta de Stock',
                message: `O produto ${payload.new.name} atingiu o nível crítico (${payload.new.stock_quantity}).`,
                type: 'error'
             })
          }
        })
        .subscribe()
    },

    async addProduct(product: Omit<Product, 'id' | 'tenant_id' | 'created_at'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      this.loading = true
      try {
        const payload = {
          ...product,
          tenant_id: tenantStore.currentTenant.id
        }

        const { data, error } = await client
          .from('products')
          .insert(payload)
          .select()
          .single()

        if (error) throw error
        
        const newDoc = data as Product
        this.products.unshift(newDoc)
        return newDoc
      } catch (e: any) {
        this.error = e.message || 'Erro desconhecido'
        if (e.details) console.error('Detalhes:', e.details)
        if (e.hint) console.error('Sugestão:', e.hint)
        throw e
      } finally {
        this.loading = false
      }
    },

    async updateProduct(id: string, updates: Partial<Product>) {
      const client = useSupabaseClient<any>()
      this.loading = true
      try {
        const { data, error } = await client
          .from('products')
          .update(updates)
          .eq('id', id)
          .select()
          .single()

        if (error) throw error
        
        const index = this.products.findIndex(p => p.id === id)
        if (index !== -1) {
          this.products[index] = data as Product
        }
      } catch (e: any) {
        this.error = e.message
        throw e
      } finally {
        this.loading = false
      }
    },

    async deleteProduct(id: string) {
      const client = useSupabaseClient<any>()
      try {
        const { error } = await client
          .from('products')
          .delete()
          .eq('id', id)

        if (error) throw error
        this.products = this.products.filter(p => p.id !== id)
      } catch (e: any) {
        this.error = e.message
        throw e
      }
    },

    async deductStock(productId: string, quantity: number, referenceId?: string) {
      const client = useSupabaseClient<any>()
      const product = this.products.find(p => p.id === productId)
      if (!product || !product.track_stock) return

      try {
        const newQuantity = Number(product.stock_quantity) - quantity
        
        // 1. Update Product Stock
        const { error: updateError } = await client
          .from('products')
          .update({ stock_quantity: newQuantity })
          .eq('id', productId)

        if (updateError) throw updateError
        product.stock_quantity = newQuantity

        // 2. Record Movement
        await client.from('stock_movements').insert({
          tenant_id: product.tenant_id,
          product_id: productId,
          type: 'OUT',
          quantity: quantity,
          reason: 'Venda POS',
          reference_id: referenceId
        })
      } catch (e: any) {
        console.error('Erro ao dar baixa de stock:', e.message)
      }
    }
  }
})
