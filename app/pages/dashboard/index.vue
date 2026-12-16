<template>
  <div class="space-y-10 animate-slide-up min-h-screen">
    <UIHeader 
      title="Dashboard Elite" 
      accent="Elite"
      subtitle="Centro de Comando"
      :icon="LucideLayoutDashboard"
    >
      <template #description>
        <p class="text-slate-400 text-sm font-medium">
          {{ welcomeMessage }}
        </p>
      </template>
      <template #actions>
        <div class="flex items-center gap-3">
          <NuxtLink to="/invoices/new" class="btn btn-primary">
            <LucidePlus :size="16" stroke-width="3" />
            <span>Nova Operação</span>
          </NuxtLink>
        </div>
      </template>
    </UIHeader>

    <!-- Executive Metric Grid -->
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-4 gap-6">
       <div v-for="i in 4" :key="i" class="h-40 rounded-[32px] bg-white/[0.02] animate-pulse border border-white/5"></div>
    </div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div v-for="(stat, idx) in executiveKpis" :key="idx" class="card group">
        <div class="relative z-10">
          <div class="flex items-center justify-between mb-4">
            <div :class="[
              'p-3 rounded-2xl border transition-all duration-500 group-hover:scale-110',
              stat.variant === 'emerald' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
              stat.variant === 'amber' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
              stat.variant === 'rose' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
              'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
            ]">
              <component :is="stat.icon" :size="20" stroke-width="2.5" />
            </div>
            <span class="flex items-center gap-1 text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-2 py-1 rounded-lg">
              <LucideArrowUpRight :size="10" />
              12%
            </span>
          </div>
          <p class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{{ stat.label }}</p>
          <div class="flex items-baseline gap-2">
            <h3 class="text-3xl font-black text-white tracking-tighter tabular-nums">{{ stat.value }}</h3>
            <span class="text-[10px] font-black text-slate-500 uppercase tracking-widest">{{ stat.unit }}</span>
          </div>
        </div>
        <!-- Background Accent Glow -->
        <div class="absolute -right-10 -top-10 w-32 h-32 blur-[80px] opacity-0 group-hover:opacity-20 transition-opacity duration-700"
             :class="stat.variant === 'emerald' ? 'bg-emerald-500' : 'bg-indigo-500'">
        </div>
      </div>
    </div>

    <!-- Analytics & Intelligence -->
    <div v-if="!loading" class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <!-- Main Intelligence Hub -->
      <div class="lg:col-span-8 space-y-8">
        <div class="card p-0 overflow-hidden border-indigo-500/10">
          <div class="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
            <div>
              <h3 class="text-sm font-black text-white uppercase tracking-widest">Performance Financeira</h3>
              <p class="text-[10px] text-slate-400 font-medium">Fluxo de caixa nos últimos 30 dias</p>
            </div>
            <div class="flex gap-2">
               <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase">Receita</div>
               <div class="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/50 border border-white/5 text-slate-400 text-[10px] font-black uppercase">Projeção</div>
            </div>
          </div>
          <div class="p-6">
            <PerformanceChart 
              v-if="invoiceStore.monthlyRevenueChart && invoiceStore.monthlyRevenueChart.length > 0"
              :data="invoiceStore.monthlyRevenueChart" 
            />
          </div>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="card bg-white/[0.01]">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6">Distribuição de Status</h3>
            <StatusDonut v-if="invoiceStore.statusStats" :stats="invoiceStore.statusStats" />
          </div>
          
          <div class="card bg-indigo-500/[0.02] border-indigo-500/10">
            <div class="flex items-center justify-between mb-8">
              <h3 class="text-xs font-black text-indigo-400 uppercase tracking-widest">Liquidez de Bancos</h3>
              <div class="flex -space-x-2">
                <div v-for="i in 3" :key="i" class="w-6 h-6 rounded-full border-2 border-[#12151c] bg-slate-800 flex items-center justify-center text-[8px] font-bold text-white">
                  {{ i }}
                </div>
              </div>
            </div>
            <div class="space-y-4">
              <div v-for="bank in treasuryStore.bankAccounts.slice(0, 3)" :key="bank.id" class="flex items-center justify-between group/bank">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover/bank:text-indigo-400 transition-colors">
                    <LucideLandmark :size="14" />
                  </div>
                  <span class="text-xs font-bold text-slate-300">{{ bank.bank_name }}</span>
                </div>
                <span class="text-xs font-mono font-bold text-white">{{ Number(bank.current_balance).toLocaleString() }}</span>
              </div>
              <div class="pt-6 mt-6 border-t border-white/5">
                <div class="flex justify-between items-end">
                  <p class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Disponível</p>
                  <p class="text-2xl font-black text-white tabular-nums tracking-tighter">{{ (treasuryStore.netBalance || 0).toLocaleString() }} <span class="text-[10px] text-slate-500">AOA</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Command Sidebar -->
      <aside class="lg:col-span-4 space-y-8">
        <!-- AGT Compliance Radar -->
        <div class="card bg-emerald-500/[0.03] border-emerald-500/10">
           <div class="flex items-center gap-3 mb-6">
              <div class="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                <LucideShieldCheck :size="18" />
              </div>
              <h3 class="text-xs font-black text-white uppercase tracking-widest">Conformidade AGT</h3>
           </div>
           <div class="space-y-4">
              <div class="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                <div class="flex justify-between items-center">
                  <span class="text-[10px] text-slate-400 font-bold uppercase">Estado do Software</span>
                  <span class="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase">Certificado</span>
                </div>
                <div class="flex justify-between items-center">
                  <span class="text-[10px] text-slate-400 font-bold uppercase">SAF-T Período</span>
                  <span class="text-[10px] text-white font-black">2024-04</span>
                </div>
              </div>
              <NuxtLink to="/reports/agt" class="btn btn-secondary w-full py-2.5">
                <span>Relatórios Fiscais</span>
              </NuxtLink>
           </div>
        </div>

        <!-- Risk Radar -->
        <div v-if="overdueInvoices.length > 0" class="card bg-rose-500/[0.03] border-rose-500/10">
          <div class="flex items-center gap-3 mb-6">
            <div class="p-2 rounded-xl bg-rose-500/10 text-rose-500 animate-pulse">
              <LucideAlertTriangle :size="18" />
            </div>
            <h3 class="text-xs font-black text-white uppercase tracking-widest">Controlo de Risco</h3>
          </div>
          <div class="space-y-4">
             <div class="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10">
                <p class="text-[9px] font-black text-rose-400/60 uppercase mb-1">Dívida Vencida</p>
                <p class="text-2xl font-black text-white tabular-nums tracking-tighter">{{ totalOverdueAmount.toLocaleString() }} <span class="text-[10px] text-slate-500">AOA</span></p>
             </div>
             <div class="space-y-3">
                <div v-for="inv in overdueInvoices.slice(0, 3)" :key="inv.id" class="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 group/item">
                   <div class="flex flex-col">
                      <span class="text-xs text-white font-bold truncate max-w-[120px]">{{ inv.customer_name }}</span>
                      <span class="text-[9px] text-slate-400 font-black uppercase tracking-tighter">{{ inv.number }}</span>
                   </div>
                   <span class="text-xs font-black text-rose-400 tabular-nums">{{ Number(inv.total_amount).toLocaleString() }}</span>
                </div>
             </div>
             <NuxtLink to="/invoices" class="btn bg-rose-500 text-white w-full hover:bg-rose-600 transition-colors">
               <span>Cobrança Ativa</span>
             </NuxtLink>
          </div>
        </div>

        <!-- Inventory Pulse -->
        <div v-if="stockAlerts.length > 0" class="card bg-orange-500/[0.03] border-orange-500/10">
          <div class="flex items-center gap-3 mb-6">
            <div class="p-2 rounded-xl bg-orange-500/10 text-orange-500">
              <LucideBoxes :size="18" />
            </div>
            <h3 class="text-xs font-black text-white uppercase tracking-widest">Alerta de Stock</h3>
          </div>
          <div class="space-y-3">
             <div v-for="item in stockAlerts.slice(0, 3)" :key="item.id" class="flex justify-between items-center p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span class="text-xs font-bold text-slate-300 truncate max-w-[150px]">{{ item.name }}</span>
                <span class="text-xs font-black text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded-lg">{{ item.stock_quantity }}</span>
             </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideLayoutDashboard, 
  LucidePlus, 
  LucideLandmark, 
  LucideShieldCheck, 
  LucideUsers, 
  LucideAlertTriangle, 
  LucideBoxes, 
  LucideDollarSign, 
  LucideWallet, 
  LucideArrowUpRight,
  LucideMenu,
  LucideLayoutGrid,
  LucideChevronRight,
  LucideSearch,
  LucideSun,
  LucideMoon
} from 'lucide-vue-next'
import PerformanceChart from '~/components/dashboard/PerformanceChart.vue'
import StatusDonut from '~/components/dashboard/StatusDonut.vue'

const invoiceStore = useInvoiceStore()
const productStore = useProductStore()
const expenseStore = useExpenseStore()
const tenantStore = useTenantStore()
const treasuryStore = useTreasuryStore()
const hrStore = useHRStore()
const user = useSupabaseUser()

const loading = ref(true)

const executiveKpis = computed(() => [
  { 
    label: 'Total Faturado', 
    value: Number(invoiceStore.totalBilled).toLocaleString(), 
    unit: 'AOA', 
    icon: LucideDollarSign,
    variant: 'indigo'
  },
  { 
    label: 'Caixa Disponível', 
    value: Number(treasuryStore.netBalance).toLocaleString(), 
    unit: 'AOA', 
    icon: LucideWallet,
    variant: 'emerald'
  },
  { 
    label: 'Custos Operacionais', 
    value: (hrStore.employees.reduce((acc, e) => acc + Number(e.base_salary), 0)).toLocaleString(), 
    unit: 'AOA', 
    icon: LucideUsers,
    variant: 'amber'
  },
  { 
    label: 'IVA Pendente', 
    value: (Number(invoiceStore.totalVAT)).toLocaleString(), 
    unit: 'AOA', 
    icon: LucideShieldCheck,
    variant: 'rose'
  }
])

const stockAlerts = computed(() => {
  return productStore.products.filter(p => p.track_stock && p.stock_quantity <= (p.min_stock_level || 5))
})

const overdueInvoices = computed(() => {
  return invoiceStore.invoices.filter(i => i.status === 'pending' && i.type === 'FT')
})

const totalOverdueAmount = computed(() => {
  return overdueInvoices.value.reduce((acc, i) => acc + Number(i.total_amount), 0)
})

const welcomeMessage = computed(() => {
  const name = user.value?.email?.split('@')[0] || 'Gestor'
  return `Bem-vindo de volta, ${name.charAt(0).toUpperCase() + name.slice(1)}. Aqui está a saúde do seu ecossistema financeiro.`
})

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      tenantStore.fetchTenant(),
      invoiceStore.fetchInvoices(),
      productStore.fetchProducts(),
      expenseStore.fetchExpenses(),
      treasuryStore.fetchTransactions(),
      hrStore.fetchEmployees()
    ])
  } catch (err) {
    console.error('Erro ao carregar Dashboard:', err)
  } finally {
    loading.value = false
  }
})

definePageMeta({
  middleware: 'onboarding'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>

