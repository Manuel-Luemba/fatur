<template>
  <div class="px-8 py-10 space-y-10 animate-slide-up">
    <UIHeader 
      title="Inteligência & Relatórios" 
      accent="Smart BI"
      subtitle="Análise Financeira e Exportação Fiscal"
      :icon="LucideBarChart4"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Acompanhe a saúde da sua empresa em tempo real e emita ficheiros SAF-T (AO).
        </p>
      </template>
      <template #actions>
        <div class="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5">
           <button 
             @click="activeTab = 'bi'"
             :class="['px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all', activeTab === 'bi' ? 'bg-indigo-500 shadow-glow text-white' : 'text-slate-500 hover:text-slate-300']"
           >
             Smart BI
           </button>
           <button 
             @click="activeTab = 'saft'"
             :class="['px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all', activeTab === 'saft' ? 'bg-indigo-500 shadow-glow text-white' : 'text-slate-500 hover:text-slate-300']"
           >
             SAF-T (AO)
           </button>
        </div>
      </template>
    </UIHeader>

    <!-- TAB: SMART BI -->
    <div v-if="activeTab === 'bi'" class="space-y-8 animate-scale-in">
       <!-- Metricas de Topo -->
       <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div class="card bg-indigo-500/5 border-indigo-500/20">
             <p class="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Faturação (Mês Atual)</p>
             <h3 class="text-3xl font-black text-white tabular-nums">{{ analyticsStore.revenueThisMonth.toLocaleString() }} <span class="text-xs text-slate-500">AOA</span></h3>
             <div class="mt-4 flex items-center gap-2">
                <UIBadge :variant="analyticsStore.revenueGrowth >= 0 ? 'emerald' : 'danger'" size="xs">
                   {{ analyticsStore.revenueGrowth >= 0 ? '+' : '' }}{{ analyticsStore.revenueGrowth.toFixed(1) }}%
                </UIBadge>
                <span class="text-[10px] text-slate-500 font-bold uppercase">vs Mês Passado</span>
             </div>
          </div>
          
          <div class="card bg-rose-500/5 border-rose-500/20">
             <p class="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-2">Dívida Pendente (Vencida)</p>
             <h3 class="text-3xl font-black text-white tabular-nums">{{ analyticsStore.overdueDebt.toLocaleString() }} <span class="text-xs text-slate-500">AOA</span></h3>
             <div class="mt-4 flex items-center gap-2">
                <span class="text-[10px] text-slate-500 font-bold uppercase">De um total de {{ analyticsStore.pendingDebt.toLocaleString() }} AOA pendentes.</span>
             </div>
          </div>

          <div class="card bg-amber-500/5 border-amber-500/20">
             <p class="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2">Despesas Operacionais</p>
             <h3 class="text-3xl font-black text-white tabular-nums">{{ analyticsStore.expensesThisMonth.toLocaleString() }} <span class="text-xs text-slate-500">AOA</span></h3>
             <div class="mt-4 flex items-center gap-2">
                <span class="text-[10px] text-slate-500 font-bold uppercase">Neste Mês.</span>
             </div>
          </div>
       </div>

       <!-- Inteligência e Previsão -->
       <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div class="lg:col-span-4">
             <SmartInsightsCard />
          </div>
          <div class="lg:col-span-8">
             <PredictiveCashflow />
          </div>
       </div>

       <!-- Top Performers -->
       <TopPerformers />
    </div>

    <!-- TAB: SAF-T -->
    <div v-if="activeTab === 'saft'" class="grid grid-cols-1 lg:grid-cols-3 gap-10 animate-scale-in">
      <section class="lg:col-span-2 space-y-6">
        <UICard padding="xl" class="bg-[var(--bg-deep)]/40 border-white/5 space-y-8">
          <div class="flex items-center gap-4">
            <div class="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400">
              <LucideDownload :size="24" />
            </div>
            <div>
              <h3 class="text-base font-black text-white uppercase tracking-widest">Exportação SAF-T (AO)</h3>
              <p class="text-xs text-slate-500 font-medium">Ficheiro Padrão de Auditoria Tributária para Angola.</p>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-3xl bg-white/[0.02] border border-white/5">
            <div class="space-y-2">
              <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data de Início</label>
              <input v-model="filters.startDate" type="date" class="input-field h-12">
            </div>
            <div class="space-y-2">
              <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Data de Fim</label>
              <input v-model="filters.endDate" type="date" class="input-field h-12">
            </div>
          </div>

          <div class="flex flex-col md:flex-row gap-4">
             <button 
              @click="downloadSaft"
              :disabled="loading"
              class="btn btn-primary h-14 px-10 flex-1 shadow-glow"
             >
                <LucideFileJson v-if="!loading" :size="20" class="mr-2" />
                <span v-else class="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mr-3"></span>
                <span class="text-xs font-black uppercase tracking-[0.2em]">Gerar XML SAF-T (AO)</span>
             </button>
             
             <button class="btn btn-secondary h-14 px-8 text-slate-400 hover:text-white">
                <LucidePrinter :size="18" class="mr-2" />
                <span class="text-xs font-black uppercase tracking-widest">Imprimir Resumo</span>
             </button>
          </div>

          <div class="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 flex items-start gap-4">
            <LucideShieldCheck :size="18" class="text-indigo-400 mt-1 shrink-0" />
            <p class="text-[11px] text-slate-400 leading-relaxed font-medium">
              Este ficheiro contém todos os MasterFiles (Clientes, Produtos) e SourceDocuments (Faturas, Recibos) assinados digitalmente com chaves RSA de 2048 bits, em total conformidade com as normas da AGT.
            </p>
          </div>
        </UICard>

        <div class="space-y-4">
           <h4 class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1">Histórico de Exportações</h4>
           <div class="card bg-white/[0.01] border-white/5 p-8 text-center space-y-4">
              <LucideClock :size="24" class="mx-auto text-slate-800" />
              <p class="text-[11px] text-slate-600 italic">Nenhuma exportação recente registada para este período.</p>
           </div>
        </div>
      </section>

      <aside class="space-y-8">
        <div class="card p-6 bg-gradient-to-br from-emerald-500/[0.05] to-transparent border-emerald-500/10 space-y-6">
           <div class="flex items-center gap-3">
              <div class="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                <LucideShieldCheck :size="18" />
              </div>
              <h3 class="text-xs font-black text-emerald-400 uppercase tracking-widest">Estado de Certificação</h3>
           </div>
           <div class="space-y-4">
              <div class="flex justify-between items-center text-[11px]">
                 <span class="text-slate-500 font-medium">Software:</span>
                 <span class="text-white font-black">Fatur v1.0</span>
              </div>
              <div class="flex justify-between items-center text-[11px]">
                 <span class="text-slate-500 font-medium">Certificado AGT:</span>
                 <span class="text-emerald-400 font-black uppercase">0/AGT/2026</span>
              </div>
              <div class="flex justify-between items-center text-[11px]">
                 <span class="text-slate-500 font-medium">Algoritmo RSA:</span>
                 <span class="text-white font-mono">SHA256withRSA</span>
              </div>
           </div>
        </div>

        <div class="card p-6 bg-[var(--bg-deep)]/40 border-white/5 space-y-6">
           <h3 class="text-xs font-black text-white uppercase tracking-widest">Informações Úteis</h3>
           <p class="text-[11px] text-slate-500 leading-relaxed">
             O SAF-T (AO) deve ser exportado e submetido mensalmente no portal da AGT até ao dia 15 do mês seguinte.
           </p>
           <ul class="space-y-3">
              <li v-for="tip in tips" :key="tip" class="flex items-start gap-2">
                 <div class="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1"></div>
                 <span class="text-[10px] text-slate-400 font-medium">{{ tip }}</span>
              </li>
           </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { 
  LucideBarChart4, 
  LucideDownload, 
  LucideFileJson, 
  LucidePrinter, 
  LucideShieldCheck,
  LucideClock
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import SmartInsightsCard from '~/components/reports/SmartInsightsCard.vue'
import PredictiveCashflow from '~/components/reports/PredictiveCashflow.vue'
import TopPerformers from '~/components/reports/TopPerformers.vue'

import { useAnalyticsStore } from '~/stores/analytics'
import { useInvoiceStore } from '~/stores/invoices'
import { useExpenseStore } from '~/stores/expenses'
import { useTreasuryStore } from '~/stores/treasury'

const activeTab = ref('bi')
const loading = ref(false)
const analyticsStore = useAnalyticsStore()

const invoiceStore = useInvoiceStore()
const expenseStore = useExpenseStore()
const treasuryStore = useTreasuryStore()

onMounted(async () => {
  // Pre-load data for analytics
  await Promise.all([
    invoiceStore.fetchInvoices(),
    expenseStore.fetchExpenses(),
    treasuryStore.fetchTransactions()
  ])
})

const filters = reactive({
  startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0]
})

const tips = [
  'Verifique se todos os NIFs de clientes estão corretos.',
  'Anule documentos com erros antes de exportar.',
  'Mantenha uma cópia do ficheiro por 10 anos.'
]

const downloadSaft = async () => {
  loading.value = true
  try {
    const url = `/api/reports/saft?startDate=${filters.startDate}&endDate=${filters.endDate}`
    window.open(url, '_blank')
  } catch (err: any) {
    alert(`Erro ao gerar SAF-T: ${err.message}`)
  } finally {
    loading.value = false
  }
}

definePageMeta({
  middleware: 'onboarding'
})
</script>
