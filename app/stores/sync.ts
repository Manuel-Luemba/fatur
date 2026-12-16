import { defineStore } from 'pinia'

export interface SyncItem {
  id: string
  type: 'invoice' | 'expense' | 'customer' | 'product'
  data: any
  status: 'pending' | 'syncing' | 'error'
  lastError?: string
  createdAt: string
}

export const useSyncStore = defineStore('sync', {
  state: () => ({
    queue: [] as SyncItem[],
    isOnline: true
  }),

  getters: {
    pendingCount: (state) => state.queue.filter(i => i.status === 'pending').length,
    hasPending: (state) => state.queue.some(i => i.status === 'pending'),
    pendingInvoices: (state) => state.queue.filter(i => i.type === 'invoice')
  },

  actions: {
    init() {
      if (process.client) {
        this.isOnline = window.navigator.onLine
        window.addEventListener('online', () => {
          this.isOnline = true
          this.processQueue()
        })
        window.addEventListener('offline', () => {
          this.isOnline = false
        })
      }
    },

    addToQueue(type: SyncItem['type'], data: any) {
      const item: SyncItem = {
        id: Math.random().toString(36).substring(7),
        type,
        data,
        status: 'pending',
        createdAt: new Date().toISOString()
      }
      this.queue.push(item)
      this.saveToLocalStorage()
      
      if (this.isOnline) {
        this.processQueue()
      }
    },

    async processQueue() {
      if (!this.isOnline || this.queue.length === 0) return

      const pending = this.queue.filter(i => i.status === 'pending')
      
      for (const item of pending) {
        item.status = 'syncing'
        try {
          await this.syncItem(item)
          this.queue = this.queue.filter(i => i.id !== item.id)
        } catch (err: any) {
          item.status = 'error'
          item.lastError = err.message
          console.error(`Falha ao sincronizar item ${item.id}:`, err)
        }
      }
      this.saveToLocalStorage()
    },

    async syncItem(item: SyncItem) {
      // Aqui chamamos as stores originais para efetivar a gravação
      if (item.type === 'invoice') {
        const invoiceStore = useInvoiceStore()
        await invoiceStore.createInvoice(item.data)
      } else if (item.type === 'customer') {
        const customerStore = useCustomerStore()
        await customerStore.addCustomer(item.data)
      } else if (item.type === 'product') {
        const productStore = useProductStore()
        await productStore.addProduct(item.data)
      }
    },

    saveToLocalStorage() {
      if (process.client) {
        localStorage.setItem('fatur_sync_queue', JSON.stringify(this.queue))
      }
    },

    loadFromLocalStorage() {
      if (process.client) {
        const saved = localStorage.getItem('fatur_sync_queue')
        if (saved) {
          this.queue = JSON.parse(saved)
        }
      }
    }
  }
})
