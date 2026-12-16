export default defineNuxtRouteMiddleware(async (to, from) => {
  const tenantStore = useTenantStore()
  const user = useSupabaseUser()


  // Permite acesso livre à Landing Page, Onboarding e Login
  if (to.path === '/' || to.path === '/onboarding' || to.path === '/login') {
    return
  }

  // Se não houver utilizador logado, o Supabase Auth redireciona (configurar no nuxt.config)
  if (!user.value) {
    return navigateTo('/login')
  }

  // Carregar dados da empresa se ainda não existirem
  if (!tenantStore.currentTenant) {
    await tenantStore.fetchTenant()
  }

  // Se a empresa não estiver configurada (onboarding incompleto), redireciona
  if (!tenantStore.isConfigured && to.path !== '/onboarding') {
    return navigateTo('/onboarding')
  }
})
