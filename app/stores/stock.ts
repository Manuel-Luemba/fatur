import { defineStore } from 'pinia'
import { useTenantStore } from './tenant'
import { useNotificationStore } from './notifications'

export interface StockMovement {
  id?: string
  tenant_id: string
  product_id: string
  type: 'IN' | 'OUT' | 'ADJUST'
  quantity: number
  reason: string
  reference_id?: string
  created_at?: string
}

export const useStockStore = defineStore('stock', {
  state: () => ({
    movements: [] as StockMovement[],
    loading: false,
    error: null as string | null
  }),

  actions: {
    async logMovement(movement: Omit<StockMovement, 'tenant_id'>) {
      const client = useSupabaseClient<any>()
      const tenantStore = useTenantStore()
      if (!tenantStore.currentTenant?.id) throw new Error('Empresa não configurada')

      try {
        const payload = {
          ...movement,
          tenant_id: tenantStore.currentTenant.id
        }

        const { data, error } = await client
          .from('stock_movements')
          .insert(payload)
          .select()
          .single()

        if (error) throw error
        
        // Atualizar o stock real no produto
        await this.updateProductStock(movement.product_id, movement.type === 'IN' ? movement.quantity : -movement.quantity)
        
        return data
      } catch (err: any) {
        console.error('Falha ao registar movimento de stock:', err)
        throw err
      }
    },

    async updateProductStock(productId: string, delta: number) {
      const client = useSupabaseClient<any>()
      const notificationStore = useNotificationStore()
      
      try {
        // Primeiro obter o stock atual
        const { data: product, error: fetchErr } = await client
          .from('products')
          .select('name, stock_quantity, track_stock, min_stock_level, unit')
          .eq('id', productId)
          .single()

        if (fetchErr) throw fetchErr
        if (!product.track_stock) return // Não rastreia stock

        const newQuantity = Number(product.stock_quantity || 0) + delta

        // Alerta de Stock Baixo
        if (newQuantity <= (product.min_stock_level || 5)) {
          notificationStore.add({
            title: 'Stock Crítico',
            message: `O item "${product.name}" está quase a esgotar (${newQuantity} ${product.unit || 'un'}).`,
            type: 'warning'
          })
        }

        const { error: updateErr } = await client
          .from('products')
          .update({ stock_quantity: newQuantity })
          .eq('id', productId)

        if (updateErr) throw updateErr
      } catch (err: any) {
        console.error('Falha ao atualizar stock do produto:', err)
      }
    },

    async fetchMovements(productId: string) {
      const client = useSupabaseClient<any>()
      this.loading = true
      try {
        const { data, error } = await client
          .from('stock_movements')
          .select('*')
          .eq('product_id', productId)
          .order('created_at', { ascending: false })

        if (error) throw error
        this.movements = data
      } catch (err: any) {
        this.error = err.message
      } finally {
        this.loading = false
      }
    }
  }
})
