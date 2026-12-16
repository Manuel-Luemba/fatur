<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up">
    <UIHeader 
      title="Fecho de Período" 
      accent="Compliance"
      subtitle="Resumo Executivo & Consolidação Financeira"
      :icon="LucideBarChart3"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Consolidação de vendas, despesas e impostos para o período selecionado.
        </p>
      </template>
      <template #actions>
        <div class="flex items-center gap-3">
           <div class="flex items-center bg-black/20 rounded-xl px-4 h-10 border border-white/5 gap-4">
              <input v-model="filters.month" type="month" class="bg-transparent text-xs font-black text-white outline-none border-none">
           </div>
           <button @click="exportPDF" class="btn btn-primary h-10 px-6 shadow-glow">
             <LucideFileDown :size="16" />
             <span class="text-xs font-black uppercase tracking-widest">Exportar PDF</span>
           </button>
        </div>
      </template>
    </UIHeader>

    <div v-if="loading" class="h-64 flex flex-col items-center justify-center space-y-4">
       <LucideLoader2 :size="32" class="text-indigo-500 animate-spin" />
       <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest">A processar dados...</p>
    </div>

    <div v-else class="space-y-8">
      <!-- High Level KPIs -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
         <UICard padding="lg" class="bg-emerald-500/[0.03] border-emerald-500/10">
            <p class="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2">Total de Faturação (Bruto)</p>
            <h2 class="text-3xl font-black text-white tabular-nums tracking-tighter">{{ stats.totalSales.toLocaleString() }} <span class="text-sm font-bold text-slate-600">AOA</span></h2>
         </UICard>
         <UICard padding="lg" class="bg-rose-500/[0.03] border-rose-500/10">
            <p class="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-2">Total de Despesas (Operacionais)</p>
            <h2 class="text-3xl font-black text-white tabular-nums tracking-tighter">{{ stats.totalExpenses.toLocaleString() }} <span class="text-sm font-bold text-slate-600">AOA</span></h2>
         </UICard>
         <UICard padding="lg" class="bg-indigo-500/[0.03] border-indigo-500/10 shadow-lg shadow-indigo-500/5">
            <p class="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Resultado Líquido</p>
            <h2 class="text-3xl font-black text-white tabular-nums tracking-tighter">{{ (stats.totalSales - stats.totalExpenses).toLocaleString() }} <span class="text-sm font-bold text-slate-600">AOA</span></h2>
         </UICard>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Tax Summary -->
        <UICard padding="xl" class="space-y-6">
           <h3 class="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
             <LucideShieldAlert :size="16" class="text-amber-500" /> Estimativa de Impostos (IVA)
           </h3>
           <div class="space-y-4">
              <div class="flex justify-between py-3 border-b border-white/5">
                 <span class="text-xs text-slate-500">IVA Liquidado (Vendas)</span>
                 <span class="text-sm font-black text-white tabular-nums">{{ stats.vatCollected.toLocaleString() }} AOA</span>
              </div>
              <div class="flex justify-between py-3 border-b border-white/5">
                 <span class="text-xs text-slate-500">IVA Dedutível (Compras)</span>
                 <span class="text-sm font-black text-rose-400 tabular-nums">- {{ stats.vatPaid.toLocaleString() }} AOA</span>
              </div>
              <div class="flex justify-between py-4 bg-white/5 px-4 rounded-xl">
                 <span class="text-xs font-black text-white uppercase">IVA a Entregar à AGT</span>
                 <span class="text-base font-black text-amber-500 tabular-nums">{{ (stats.vatCollected - stats.vatPaid).toLocaleString() }} AOA</span>
              </div>
           </div>
        </UICard>

        <!-- Treasury Status -->
        <UICard padding="xl" class="space-y-6">
           <h3 class="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
             <LucideLandmark :size="16" class="text-indigo-400" /> Disponibilidades (Final)
           </h3>
           <div class="space-y-4">
              <div v-for="bank in treasuryStore.bankAccounts" :key="bank.id" class="flex justify-between py-3 border-b border-white/5 group">
                 <span class="text-xs text-slate-400 group-hover:text-white transition-colors">{{ bank.bank_name }}</span>
                 <span class="text-xs font-bold text-white tabular-nums">{{ Number(bank.current_balance).toLocaleString() }} AOA</span>
              </div>
           </div>
        </UICard>

        <!-- Category Distribution (Refined) -->
        <UICard padding="xl" class="space-y-6 lg:col-span-2">
           <div class="flex items-center justify-between">
              <h3 class="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                <LucidePieChart :size="16" class="text-purple-400" /> Distribuição de Gastos por Categoria
              </h3>
              <span class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Top Categorias</span>
           </div>
           
           <div class="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
              <div v-for="cat in categoryDistribution" :key="cat.name" class="space-y-2">
                 <div class="flex justify-between items-end">
                    <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">{{ cat.name }}</span>
                    <span class="text-xs font-black text-white tabular-nums">{{ cat.amount.toLocaleString() }} AOA</span>
                 </div>
                 <div class="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <div 
                      class="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000"
                      :style="{ width: cat.percentage + '%' }"
                    ></div>
                 </div>
              </div>
              <div v-if="categoryDistribution.length === 0" class="md:col-span-2 py-10 text-center border-2 border-dashed border-white/5 rounded-3xl">
                 <p class="text-[10px] font-black text-slate-600 uppercase tracking-widest">Nenhuma despesa registada neste período</p>
              </div>
           </div>
        </UICard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'

const treasuryStore = useTreasuryStore()
const invoiceStore = useInvoiceStore()
const loading = ref(false)

const filters = reactive({
  month: new Date().toISOString().substring(0, 7)
})

const stats = reactive({
  totalSales: 0,
  totalExpenses: 0,
  vatCollected: 0,
  vatPaid: 0
})

const categoryDistribution = computed(() => {
  const expenses = treasuryStore.transactions.filter(t => t.date.startsWith(filters.month) && t.type === 'OUT')
  const groups: Record<string, number> = {}
  
  expenses.forEach(t => {
    groups[t.category] = (groups[t.category] || 0) + Number(t.amount)
  })

  const total = Object.values(groups).reduce((acc, val) => acc + val, 0)
  
  return Object.entries(groups)
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0
    }))
    .sort((a, b) => b.amount - a.amount)
})

const calculateStats = async () => {
  loading.value = true
  try {
    // 1. Fetch Invoices for the period
    const sales = invoiceStore.invoices.filter(i => i.date.startsWith(filters.month) && i.status !== 'canceled')
    stats.totalSales = sales.reduce((acc, i) => acc + Number(i.total_amount), 0)
    stats.vatCollected = sales.reduce((acc, i) => acc + Number(i.tax_total), 0)

    // 2. Fetch Expenses/Transactions
    const expenses = treasuryStore.transactions.filter(t => t.date.startsWith(filters.month) && t.type === 'OUT')
    stats.totalExpenses = expenses.reduce((acc, t) => acc + Number(t.amount), 0)
    
    // Simulating deductible VAT (usually 14% on purchases)
    stats.vatPaid = stats.totalExpenses * 0.14 

  } finally {
    loading.value = false
  }
}

const exportPDF = () => {
  alert('A gerar PDF de Fecho de Mês...')
}

watch(() => filters.month, calculateStats)

onMounted(async () => {
  await Promise.all([
    treasuryStore.fetchAll(),
    invoiceStore.fetchInvoices()
  ])
  calculateStats()
})

definePageMeta({
  middleware: 'auth'
})
</script>
