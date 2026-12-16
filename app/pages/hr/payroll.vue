<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Processamento de Salários" 
      accent="Financeiro"
      subtitle="Geração de Folhas de Pagamento & Impostos"
      :icon="LucideBanknote"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Calcule automaticamente IRT, Segurança Social e Salário Líquido.
        </p>
      </template>
      <template #actions>
        <div class="flex items-center bg-[var(--bg-deep)] border border-white/5 rounded-xl p-1">
          <select v-model="selectedMonth" class="bg-transparent text-xs font-bold text-white px-3 py-2 outline-none">
            <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
          </select>
          <select v-model="selectedYear" class="bg-transparent text-xs font-bold text-white px-3 py-2 outline-none border-l border-white/5">
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
        <button 
          @click="handleProcess" 
          class="btn btn-primary h-10 px-6 shadow-glow"
          :disabled="payrollStore.loading || payrollStore.records.length > 0"
        >
          <LucidePlay :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Processar Mês</span>
        </button>
      </template>
    </UIHeader>

    <!-- Stats summary -->
    <div v-if="payrollStore.records.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 animate-slide-up">
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Bruto</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalGross.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group border-red-500/10">
          <div class="text-[10px] font-black text-red-400 uppercase tracking-[0.2em] mb-2">Total IRT (Estado)</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalIRT.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group border-emerald-500/10">
          <div class="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] mb-2">Segurança Social (3%)</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalSS.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group bg-indigo-500/5">
          <div class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Total Líquido a Pagar</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalNet.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
       </UICard>
    </div>

    <!-- Main Content: Table -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40">
      <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30 flex items-center justify-between">
        <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest">
           {{ payrollStore.records.length > 0 ? `Listagem de Salários - ${months[selectedMonth-1]} ${selectedYear}` : 'Nenhum processamento encontrado' }}
        </h3>
        <button 
          v-if="payrollStore.records.length > 0"
          class="text-[10px] font-black text-indigo-400 hover:text-indigo-300 uppercase tracking-widest flex items-center gap-2"
        >
          <LucidePrinter :size="12" />
          Imprimir Folha Coletiva
        </button>
      </div>

      <div v-if="payrollStore.records.length > 0" class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Funcionário</th>
              <th class="text-right text-slate-500">Salário Base</th>
              <th class="text-right text-slate-500">SS (3%)</th>
              <th class="text-right text-slate-500">IRT</th>
              <th class="text-right text-slate-500 font-black">Líquido</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="rec in payrollStore.records" :key="rec.id" class="group/row hover:bg-white/[0.02]">
              <td>
                <div class="flex flex-col">
                  <span class="font-bold text-white">{{ rec.employees?.full_name || 'Funcionário' }}</span>
                  <span class="text-[10px] text-slate-500 font-medium uppercase tracking-widest">{{ rec.employees?.job_title }}</span>
                </div>
              </td>
              <td class="text-right font-mono text-slate-400 text-xs tabular-nums">
                {{ Number(rec.base_salary).toLocaleString() }}
              </td>
              <td class="text-right font-mono text-emerald-400/70 text-xs tabular-nums">
                - {{ Number(rec.social_security).toLocaleString() }}
              </td>
              <td class="text-right font-mono text-red-400/70 text-xs tabular-nums">
                - {{ Number(rec.irt_tax).toLocaleString() }}
              </td>
              <td class="text-right font-mono font-black text-white text-base tabular-nums">
                {{ Number(rec.net_salary).toLocaleString() }} <span class="text-[10px] text-slate-600 font-normal">AOA</span>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                   <button class="p-2 hover:bg-white/5 rounded-md text-slate-500 hover:text-white transition-colors" title="Ver Recibo">
                     <LucideFileText :size="14" />
                   </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-else class="py-24 text-center">
        <UIEmptyState 
          title="Pronto para processar?" 
          description="Selecione o mês e ano acima para gerar a folha salarial."
          :icon="LucideCalendar"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideBanknote, 
  LucidePlay, 
  LucidePrinter, 
  LucideCalendar, 
  LucideFileText 
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const payrollStore = usePayrollStore()

const selectedMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(new Date().getFullYear())

const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const years = [2024, 2025, 2026]

const handleProcess = async () => {
  if (confirm(`Deseja processar os salários de ${months[selectedMonth.value-1]} de ${selectedYear.value}?`)) {
    try {
      await payrollStore.processMonthlyPayroll(selectedMonth.value, selectedYear.value)
    } catch (e: any) {
      alert(`Erro ao processar: ${e.message}`)
    }
  }
}

const totalGross = computed(() => payrollStore.records.reduce((acc, r) => acc + Number(r.base_salary), 0))
const totalIRT = computed(() => payrollStore.records.reduce((acc, r) => acc + Number(r.irt_tax), 0))
const totalSS = computed(() => payrollStore.records.reduce((acc, r) => acc + Number(r.social_security), 0))
const totalNet = computed(() => payrollStore.records.reduce((acc, r) => acc + Number(r.net_salary), 0))

watch([selectedMonth, selectedYear], () => {
  payrollStore.fetchPayrollHistory(selectedMonth.value, selectedYear.value)
}, { immediate: true })

definePageMeta({
  middleware: 'auth'
})
</script>
