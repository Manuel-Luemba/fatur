import { defineStore } from 'pinia'

export interface AppNotification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'error' | 'success'
  read: boolean
  timestamp: string
  link?: string
}

export const useNotificationStore = defineStore('notifications', {
  state: () => ({
    notifications: [] as AppNotification[],
  }),

  getters: {
    unreadCount: (state) => state.notifications.filter(n => !n.read).length,
    recent: (state) => [...state.notifications].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    ).slice(0, 5)
  },

  actions: {
    add(notification: Omit<AppNotification, 'id' | 'read' | 'timestamp'>) {
      this.notifications.unshift({
        ...notification,
        id: Math.random().toString(36).substring(7),
        read: false,
        timestamp: new Date().toISOString()
      })
    },

    markAsRead(id: string) {
      const n = this.notifications.find(n => n.id === id)
      if (n) n.read = true
    },

    markAllAsRead() {
      this.notifications.forEach(n => n.read = true)
    },

    clear() {
      this.notifications = []
    }
  }
})
