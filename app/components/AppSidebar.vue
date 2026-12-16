<script setup lang="ts">
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Package, 
  Settings,
  Zap,
  ChevronRight,
  LogOut,
  BarChart3
} from 'lucide-vue-next'

const menuItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Faturas', path: '/invoices', icon: FileText },
  { name: 'Relatórios', path: '/reports', icon: BarChart3 },
  { name: 'Clientes', path: '/customers', icon: Users },
  { name: 'Produtos', path: '/products', icon: Package },
  { name: 'Configurações', path: '/settings', icon: Settings },
]
</script>

<template>
  <aside class="w-64 h-screen flex flex-col bg-slate-950/50 backdrop-blur-xl border-r border-white/5 fixed left-0 top-0 z-50">
    <!-- Header -->
    <div class="p-8 flex items-center gap-4">
      <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center shadow-glow transform hover:rotate-6 transition-transform cursor-pointer">
        <Zap class="text-white" :size="24" fill="currentColor" />
      </div>
      <div>
        <h1 class="text-2xl font-black tracking-tighter text-white italic">Fatur</h1>
        <p class="text-[9px] text-indigo-400 font-black uppercase tracking-[0.2em] leading-none opacity-80">Intelligence</p>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
      <NuxtLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        class="nav-link relative group"
        :class="{ 'active': $route.path === item.path }"
      >
        <div v-if="$route.path === item.path" class="absolute left-[-1.25rem] w-1.5 h-8 bg-indigo-500 rounded-r-full shadow-glow"></div>
        <component :is="item.icon" :size="18" class="group-hover:scale-110 transition-transform" />
        <span class="text-sm">{{ item.name }}</span>
        <ChevronRight v-if="$route.path === item.path" :size="14" class="ml-auto opacity-50" />
      </NuxtLink>
    </nav>

    <div class="mt-auto p-6 border-t border-white/5 bg-slate-950/40">
      <button class="w-full flex items-center gap-4 p-2.5 rounded-2xl hover:bg-white/5 transition-all group overflow-hidden relative text-left">
        <div class="relative flex-shrink-0">
          <div class="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center overflow-hidden shadow-premium">
            <span class="text-sm font-black text-indigo-400 uppercase tracking-tighter">ML</span>
          </div>
          <div class="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full shadow-glow"></div>
        </div>
        
        <div class="flex-1 min-w-0">
          <p class="text-xs font-black text-white truncate uppercase tracking-widest">Manuel Luemba</p>
          <p class="text-[9px] text-slate-500 truncate uppercase font-bold tracking-tighter opacity-60">Admin Master</p>
        </div>
        
        <LogOut :size="16" class="text-slate-600 group-hover:text-red-400 transition-colors flex-shrink-0" />
      </button>
    </div>
  </aside>
</template>

<style scoped>
/* No specific styles needed as we're using Utility classes primarily now */
</style>
