export default defineNuxtRouteMiddleware(async (to, from) => {
  const user = useSupabaseUser()
  const authStore = useAuthStore()

  if (!user.value) {
    return navigateTo('/login')
  }

  // Carregar perfil se ainda não estiver na store
  if (!authStore.profile) {
    await authStore.fetchProfile()
  }

  if (!authStore.profile) {
    return navigateTo('/login')
  }

  // Apenas Administradores e Gerentes podem aceder
  const allowedRoles = ['admin', 'manager']
  if (!allowedRoles.includes(authStore.profile.role)) {
    return navigateTo('/dashboard')
  }
})
