<script setup lang="ts">
import { 
  LucideBell, 
  LucideCheckCheck, 
  LucideInfo, 
  LucideAlertTriangle,
  LucideBoxes,
  LucideFileWarning
} from 'lucide-vue-next'

const notificationStore = useNotificationStore()
const productStore = useProductStore()
const invoiceStore = useInvoiceStore()
const isOpen = ref(false)

const toggle = () => isOpen.value = !isOpen.value
const close = () => isOpen.value = false

// Dynamic System Alerts
const systemAlerts = computed(() => {
  const alerts: any[] = []
  
  // Stock Alerts
  const lowStock = productStore.products.filter(p => p.track_stock && p.stock_quantity <= (p.min_stock_level || 5))
  if (lowStock.length > 0) {
    alerts.push({
      id: 'system-stock',
      title: 'Rutura de Stock',
      message: `Existem ${lowStock.length} produtos com stock crítico ou esgotado.`,
      type: 'error',
      icon: LucideBoxes,
      timestamp: new Date().toISOString(),
      read: false,
      isSystem: true
    })
  }

  // Overdue Invoice Alerts
  const overdueCount = invoiceStore.invoices.filter(i => i.status === 'pending' && i.type === 'FT').length
  if (overdueCount > 0) {
    alerts.push({
      id: 'system-overdue',
      title: 'Cobrança Pendente',
      message: `Existem ${overdueCount} faturas vencidas a aguardar liquidação.`,
      type: 'warning',
      icon: LucideFileWarning,
      timestamp: new Date().toISOString(),
      read: false,
      isSystem: true
    })
  }

  return alerts
})

const combinedNotifications = computed(() => {
  return [...systemAlerts.value, ...notificationStore.notifications]
})

const totalUnreadCount = computed(() => {
  return notificationStore.unreadCount + systemAlerts.value.length
})

// Close when clicking outside
if (process.client) {
  window.addEventListener('click', (e) => {
    if (!(e.target as HTMLElement).closest('.notification-container')) {
      close()
    }
  })
}
</script>

<template>
  <div class="relative notification-container">
    <button 
      @click="toggle"
      class="p-2 text-slate-500 hover:text-indigo-400 transition-colors relative"
    >
      <LucideBell :size="18" />
      <span v-if="totalUnreadCount > 0" class="absolute top-2 right-2 w-4 h-4 bg-red-500 text-white text-[9px] font-black flex items-center justify-center rounded-full border-2 border-[var(--bg-surface)]">
        {{ totalUnreadCount }}
      </span>
    </button>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-1 opacity-0 scale-95"
      enter-to-class="translate-y-0 opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100 scale-100"
      leave-to-class="translate-y-1 opacity-0 scale-95"
    >
      <div v-if="isOpen" class="absolute right-0 mt-3 w-80 bg-[var(--bg-surface)] border border-white/5 rounded-3xl shadow-2xl z-[100] overflow-hidden">
        <div class="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
          <div class="flex items-center gap-2">
            <h4 class="text-[10px] font-black text-white uppercase tracking-widest">Centro de Alertas</h4>
            <UIBadge v-if="systemAlerts.length > 0" variant="error" size="xs">{{ systemAlerts.length }} CRÍTICO</UIBadge>
          </div>
          <button @click="notificationStore.markAllAsRead" class="text-[9px] font-black text-indigo-400 uppercase hover:text-indigo-300">
            Limpar Todos
          </button>
        </div>

        <div class="max-h-[350px] overflow-y-auto">
          <!-- Dynamic & Static Notifications -->
          <div v-for="n in combinedNotifications" :key="n.id" 
            class="p-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors cursor-pointer relative group"
            @click="n.isSystem ? close() : notificationStore.markAsRead(n.id)"
          >
            <div v-if="!n.read" class="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>
            <div v-if="n.isSystem" class="absolute left-0 top-0 bottom-0 w-1 bg-rose-500"></div>

            <div class="flex gap-3">
              <div :class="[
                'p-2.5 rounded-xl shrink-0 border',
                n.isSystem ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' :
                n.type === 'warning' ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 
                n.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 
                'bg-indigo-500/10 border-indigo-500/20 text-indigo-500'
              ]">
                <component :is="n.isSystem ? n.icon : (n.type === 'warning' ? LucideAlertTriangle : LucideInfo)" :size="14" />
              </div>
              <div class="space-y-1 min-w-0">
                <p class="text-[11px] font-black text-white leading-tight flex items-center gap-2">
                  {{ n.title }}
                  <span v-if="n.isSystem" class="text-[7px] bg-rose-500 text-white px-1 rounded uppercase">Sistema</span>
                </p>
                <p class="text-[10px] text-slate-500 font-medium leading-relaxed">{{ n.message }}</p>
                <p class="text-[8px] font-mono text-slate-600 uppercase">{{ n.isSystem ? 'Agora' : new Date(n.timestamp).toLocaleTimeString() }}</p>
              </div>
            </div>
          </div>

          <div v-if="combinedNotifications.length === 0" class="py-12 text-center space-y-3">
             <LucideCheckCheck :size="24" class="mx-auto text-slate-800" />
             <p class="text-[10px] text-slate-600 italic font-medium">Sem notificações ou alertas pendentes.</p>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
