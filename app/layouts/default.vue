<template>
  <div class="dashboard-layout" :data-theme="isDark ? 'dark' : 'light'">
    <!-- Mobile Backdrop -->
    <div 
      v-if="isMobileMenuOpen" 
      class="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] lg:hidden"
      @click="isMobileMenuOpen = false"
    ></div>

    <!-- Modern Premium Sidebar -->
    <aside 
      class="sidebar h-full bg-[var(--bg-deep)] border-r border-white/5 flex flex-col z-[70] transition-all duration-500 fixed lg:relative"
      :class="[
        isCollapsed ? 'sidebar-collapsed' : 'w-[280px]',
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      ]"
    >
      <div class="p-6 mb-6 flex items-center justify-between">
        <NuxtLink to="/dashboard" class="flex items-center gap-4 overflow-hidden group">
          <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex-shrink-0 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform duration-500">
            <LucideZap :size="20" stroke-width="3" />
          </div>
          <div class="flex flex-col sidebar-logo-text">
            <span class="text-xl font-black tracking-tighter text-white leading-none italic">FATUR</span>
            <span class="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] ml-0.5">SaaS ERP</span>
          </div>
        </NuxtLink>
        
        <button 
          @click="toggleSidebar" 
          class="hidden lg:flex p-2 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all"
        >
          <LucideChevronLeft v-if="!isCollapsed" :size="18" />
          <LucideChevronRight v-else :size="18" />
        </button>
      </div>
      
      <nav class="flex-1 px-4 space-y-1.5 overflow-y-auto scrollbar-hide">
        <div v-for="item in navItems" :key="item.path">
          <NuxtLink 
            :to="item.path" 
            class="nav-link group relative" 
            :class="{ 'active': isPathActive(item.path) }"
            @click="isMobileMenuOpen = false"
          >
            <component 
              :is="item.icon" 
              :size="20" 
              stroke-width="2"
              class="transition-all duration-500"
              :class="isPathActive(item.path) ? 'scale-110' : 'group-hover:scale-110'" 
            />
            <span class="truncate sidebar-logo-text">{{ item.label }}</span>
            
            <div 
              v-if="isPathActive(item.path)" 
              class="absolute left-[-20px] top-1/2 -translate-y-1/2 w-1.5 h-6 bg-white rounded-r-full shadow-[0_0_15px_white]"
            ></div>
          </NuxtLink>
        </div>
      </nav>

      <div class="mt-auto p-4 mx-4 mb-6 rounded-3xl bg-white/[0.02] border border-white/5 relative">
        <!-- Profile Dropdown Menu -->
        <transition name="slide-up">
          <div v-if="isProfileMenuOpen" class="absolute bottom-[90px] left-0 w-full bg-[#12151c] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[100] p-2 backdrop-blur-xl">
            <div class="px-3 py-2 mb-1">
              <p class="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em]">Configurações</p>
            </div>
            <NuxtLink to="/settings" class="flex items-center gap-3 px-3 py-2.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors" @click="isProfileMenuOpen = false">
              <LucideBuilding :size="14" />
              <span>Gestão da Empresa</span>
            </NuxtLink>
            <NuxtLink to="/settings/profile" class="flex items-center gap-3 px-3 py-2.5 text-xs text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-colors" @click="isProfileMenuOpen = false">
              <LucideUser :size="14" />
              <span>Perfil do Utilizador</span>
            </NuxtLink>
            <div class="h-px bg-white/5 my-1 mx-2"></div>
            <button class="flex items-center gap-3 px-3 py-2.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors w-full">
              <LucideLogOut :size="14" />
              <span>Encerrar Sessão</span>
            </button>
          </div>
        </transition>

        <div class="flex items-center gap-3 cursor-pointer group/profile" @click="isProfileMenuOpen = !isProfileMenuOpen">
          <div class="relative flex-shrink-0">
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-black text-white shadow-xl shadow-indigo-500/20 group-hover/profile:scale-105 transition-transform duration-300">
              {{ companyInitials }}
            </div>
            <div class="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-[#0a0c12] rounded-full"></div>
          </div>
          <div class="flex-1 min-w-0 sidebar-logo-text">
            <p class="text-xs font-black text-white truncate group-hover/profile:text-indigo-400 transition-colors">{{ companyName }}</p>
            <p class="text-[9px] text-slate-500 font-black uppercase tracking-wider">Premium Access</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <main class="main-content flex-1 flex flex-col transition-all duration-500">
      <header class="h-[72px] border-b border-white/5 px-6 lg:px-10 flex items-center justify-between sticky top-0 bg-[var(--bg-surface)]/60 backdrop-blur-2xl z-40">
        <div class="flex items-center gap-6">
          <button 
            @click="isMobileMenuOpen = true" 
            class="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors"
          >
            <LucideMenu :size="22" />
          </button>

          <div class="flex items-center gap-3 text-[11px] font-bold text-slate-500">
            <NuxtLink to="/dashboard" class="flex items-center gap-2 hover:text-indigo-400 transition-colors uppercase tracking-widest">
              <LucideLayoutGrid :size="14" />
              <span class="hidden sm:inline">Workspace</span>
            </NuxtLink>
            <LucideChevronRight :size="12" class="opacity-30" />
            <span class="text-white font-black uppercase tracking-widest truncate">{{ pageTitle }}</span>
          </div>
        </div>

        <div class="flex items-center gap-3 lg:gap-6">
          <div class="relative hidden md:block group">
            <LucideSearch :size="16" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Pesquisar transações..." 
              class="bg-white/5 border border-white/5 rounded-2xl pl-11 pr-4 py-2 text-xs text-white focus:outline-none focus:ring-4 focus:ring-indigo-500/10 w-48 lg:w-64 transition-all focus:w-80 placeholder:text-slate-600"
            >
            <div class="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-slate-600 bg-white/5 px-1.5 py-0.5 rounded-lg pointer-events-none group-focus-within:opacity-0 transition-opacity uppercase">
              Ctrl+K
            </div>
          </div>
          
          <div class="flex items-center gap-2">
            <button 
              @click="toggleTheme" 
              class="p-2.5 text-slate-400 hover:text-indigo-400 hover:bg-white/5 rounded-xl transition-all"
            >
              <LucideSun v-if="!isDark" :size="20" />
              <LucideMoon v-else :size="20" />
            </button>

            <NotificationBell />
          </div>
          
          <div class="h-6 w-px bg-white/5 hidden sm:block"></div>
          
          <NuxtLink to="/invoices/new" class="btn btn-primary shadow-glow">
            <LucidePlus :size="16" stroke-width="3" />
            <span>Novo Doc</span>
          </NuxtLink>
        </div>
      </header>

      <div class="flex-1 p-6 lg:p-10">
        <slot />
      </div>
    </main>

    <!-- Sync & Online Status Indicator -->
    <ClientOnly>
      <StatusSync />
    </ClientOnly>

    <!-- Global System Modal -->
    <ClientOnly>
      <UIConfirmModal
        :show="uiStore.modal.show"
        :title="uiStore.modal.title"
        :message="uiStore.modal.message"
        :type="uiStore.modal.type"
        :confirm-text="uiStore.modal.confirmText"
        :cancel-text="uiStore.modal.cancelText"
        :hide-cancel="uiStore.modal.hideCancel"
        @confirm="uiStore.modal.onConfirm"
        @cancel="uiStore.modal.onCancel"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import StatusSync from '~/components/ui/StatusSync.vue'
import { 
  LucideZap, 
  LucideChevronLeft, 
  LucideChevronRight, 
  LucideBuilding, 
  LucideUser, 
  LucideLogOut, 
  LucideMoreVertical, 
  LucideMenu, 
  LucideLayoutGrid, 
  LucideSearch, 
  LucideSun, 
  LucideMoon, 
  LucidePlus,
  LucideLayoutDashboard,
  LucideFileText,
  LucidePackage,
  LucideUsers,
  LucideLandmark,
  LucideBanknote,
  LucideWallet,
  LucideTruck,
  LucideLayers,
  LucideFileBarChart,
  LucideClock,
  LucideBarChart3,
  LucideShieldCheck,
  LucideSettings
} from 'lucide-vue-next'
import NotificationBell from '~/components/ui/NotificationBell.vue'

const route = useRoute()
const tenantStore = useTenantStore()
const uiStore = useUIStore()
const isDark = ref(true)
const isCollapsed = ref(false)
const isProfileMenuOpen = ref(false)
const isMobileMenuOpen = ref(false)

const toggleTheme = () => {
  isDark.value = !isDark.value
  if (process.client) {
    document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
  }
}

const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}

const navItems = computed(() => {
  const items = [
    { label: 'Dashboard', path: '/dashboard', icon: LucideLayoutDashboard, module: 'dashboard' },
    { label: 'Ponto de Venda (POS)', path: '/pos', icon: LucideLayoutGrid, module: 'invoices' },
    { label: 'Faturação', path: '/invoices', icon: LucideFileText, module: 'invoices' },
    { label: 'Stock / Inventário', path: '/inventory', icon: LucidePackage, module: 'inventory' },
    { label: 'Recursos Humanos', path: '/hr', icon: LucideUsers, module: 'hr' },
    { label: 'Tesouraria & Bancos', path: '/treasury', icon: LucideLandmark, module: 'treasury' },
    { label: 'Processar Salários', path: '/hr/payroll', icon: LucideBanknote, module: 'hr' },
    { label: 'Despesas', path: '/expenses', icon: LucideWallet, module: 'expenses' },
    { label: 'Clientes', path: '/customers', icon: LucideUsers, module: 'dashboard' },
    { label: 'Fornecedores', path: '/suppliers', icon: LucideTruck, module: 'inventory' },
    { label: 'Produtos e Serviços', path: '/products', icon: LucideLayers, module: 'invoices' },
    { label: 'Relatórios', path: '/reports', icon: LucideFileBarChart, module: 'reports' },
    { label: 'Idade do Saldo', path: '/reports/aging', icon: LucideClock, module: 'reports' },
    { label: 'Fecho de Mês', path: '/reports/monthly-closing', icon: LucideBarChart3, module: 'reports' },
    { label: 'Conformidade AGT', path: '/reports/agt', icon: LucideShieldCheck, module: 'reports' },
    { label: 'Definições', path: '/settings', icon: LucideSettings, module: 'dashboard' },
  ]

  return items.filter(item => tenantStore.hasModule(item.module))
})

const isPathActive = (path) => {
  if (path === '/dashboard') return route.path === '/dashboard' || route.path === '/dashboard/'
  return route.path.startsWith(path)
}

const pageTitle = computed(() => {
  const item = navItems.value.find(i => isPathActive(i.path))
  return item ? item.label : 'Geral'
})

const companyName = computed(() => tenantStore.currentTenant?.name || 'Carregando...')
const companyInitials = computed(() => {
  const name = tenantStore.currentTenant?.name || 'FL'
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
})

onMounted(async () => {
  if (process.client) {
    document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
    
    // Auto collapse on medium screens
    if (window.innerWidth < 1280 && window.innerWidth >= 1024) {
      isCollapsed.value = true
    }
  }
  await tenantStore.fetchTenant()
})
</script>

<style scoped>
/* Scoped styles kept minimal as most are in main.css */
.sidebar {
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>

