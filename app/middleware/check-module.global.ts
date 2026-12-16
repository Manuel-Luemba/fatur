export default defineNuxtRouteMiddleware((to, from) => {
  const tenantStore = useTenantStore()
  
  // Mapeamento de rotas para módulos
  const routeModuleMap: Record<string, string> = {
    '/inventory': 'inventory',
    '/expenses': 'expenses',
    '/invoices': 'invoices',
    '/hr': 'hr',
    '/reports': 'reports'
  }

  // Verificar se a rota atual (ou pai) está no mapa
  const requiredModule = Object.keys(routeModuleMap).find(route => to.path.startsWith(route))
  
  if (requiredModule) {
    const moduleName = routeModuleMap[requiredModule]
    
    // Se a empresa não tiver o módulo, redirecionar para o dashboard
    if (!tenantStore.hasModule(moduleName)) {
      console.warn(`Acesso negado: O pacote atual não inclui o módulo [${requiredModule}]`)
      return navigateTo('/dashboard')
    }
  }
})
