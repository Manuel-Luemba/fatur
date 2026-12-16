import { defineStore } from 'pinia'

export const usePOSStore = defineStore('pos', {
  state: () => ({
    isSessionOpen: false,
    sessionNumber: '',
    openingBalance: 0,
    startTime: null as string | null,
    operator: 'Manuel Luemba'
  }),

  actions: {
    init() {
      if (import.meta.client) {
        const saved = localStorage.getItem('fatur_pos_session')
        if (saved) {
          try {
            const data = JSON.parse(saved)
            this.isSessionOpen = data.isSessionOpen
            this.sessionNumber = data.sessionNumber
            this.openingBalance = data.openingBalance
            this.startTime = data.startTime
          } catch (e) {
            console.error('Falha ao restaurar sessão do POS:', e)
          }
        }
      }
    },

    openSession(balance: number) {
      this.isSessionOpen = true
      this.openingBalance = balance
      this.sessionNumber = new Date().getTime().toString().substring(7)
      this.startTime = new Date().toISOString()
      this.save()
    },

    closeSession() {
      this.isSessionOpen = false
      this.sessionNumber = ''
      this.openingBalance = 0
      this.startTime = null
      if (import.meta.client) {
        localStorage.removeItem('fatur_pos_session')
      }
    },

    save() {
      if (import.meta.client) {
        localStorage.setItem('fatur_pos_session', JSON.stringify({
          isSessionOpen: this.isSessionOpen,
          sessionNumber: this.sessionNumber,
          openingBalance: this.openingBalance,
          startTime: this.startTime
        }))
      }
    }
  }
})
