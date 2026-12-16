import { defineStore } from 'pinia'

interface Profile {
  id: string
  tenant_id: string | null
  full_name: string | null
  role: 'admin' | 'manager' | 'operator'
  updated_at: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    profile: null as Profile | null,
    loading: false,
    error: null as string | null
  }),

  getters: {
    isAdmin: (state) => state.profile?.role === 'admin',
    isManager: (state) => state.profile?.role === 'manager',
    isOperator: (state) => state.profile?.role === 'operator',
    hasAccess: (state) => (allowedRoles: string[]) => {
      return state.profile && allowedRoles.includes(state.profile.role)
    }
  },

  actions: {
    async fetchProfile() {
      const user = useSupabaseUser()
      const client = useSupabaseClient()

      if (!user.value) {
        this.profile = null
        return
      }

      if (this.profile && this.profile.id === user.value.id) return

      this.loading = true
      try {
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .eq('id', user.value.id)
          .single()

        if (error) throw error
        this.profile = data as Profile
      } catch (err: any) {
        this.error = err.message
        console.error('Erro ao carregar perfil:', err)
      } finally {
        this.loading = false
      }
    },

    clearProfile() {
      this.profile = null
    }
  }
})
