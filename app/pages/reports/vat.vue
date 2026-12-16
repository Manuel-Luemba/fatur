<template>
  <div class="px-8 py-10 space-y-10 animate-slide-up">
    <UIHeader 
      title="Mapa de IVA" 
      accent="Relatórios"
      subtitle="Resumo de Impostos Liquidados"
      :icon="LucideBarChart3"
    />

    <!-- Date Range Filter -->
    <UICard padding="md" class="bg-[var(--bg-deep)]/40 border-white/5 flex flex-wrap items-center gap-6">
      <div class="space-y-1">
        <label class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Início</label>
        <input v-model="filters.start" type="date" class="input-field h-9 text-xs">
      </div>
      <div class="space-y-1">
        <label class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Fim</label>
        <input v-model="filters.end" type="date" class="input-field h-9 text-xs">
      </div>
      <div class="mt-4 md:mt-0">
        <button @click="refreshData" class="btn btn-secondary h-9 px-6 text-[10px] font-black uppercase tracking-widest">
          Filtrar Período
        </button>
      </div>
    </UICard>

    <!-- VAT Summary Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <UICard v-for="tax in vatSummary" :key="tax.code" padding="lg" class="group hover:border-indigo-500/20 transition-all">
        <div class="flex justify-between items-start mb-6">
          <div>
            <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest">{{ tax.label }}</p>
            <h4 class="text-xs font-bold text-indigo-400 mt-1">{{ tax.description }}</h4>
          </div>
          <div class="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
            <LucidePercent :size="16" />
          </div>
        </div>
        
        <div class="space-y-4">
          <div class="flex justify-between items-end">
            <span class="text-[10px] font-bold text-slate-500 uppercase">Base Tributável:</span>
            <span class="text-sm font-mono font-bold text-white">{{ tax.base.toLocaleString() }}</span>
          </div>
          <div class="flex justify-between items-end pt-4 border-t border-white/5">
            <span class="text-[10px] font-bold text-slate-500 uppercase">IVA Liquidado:</span>
            <span class="text-xl font-mono font-black text-emerald-400">{{ tax.vat.toLocaleString() }} <span class="text-[10px] text-slate-600">AOA</span></span>
          </div>
        </div>
      </UICard>
    </div>

    <!-- Details Table -->
    <div class="space-y-4">
      <h3 class="text-xs font-black text-white uppercase tracking-[0.2em] px-1">Documentos do Período</h3>
      <div class="card overflow-hidden bg-[var(--bg-deep)]/40 border-white/5">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Documento</th>
              <th class="text-slate-500">Cliente</th>
              <th class="text-right text-slate-500">Valor Base</th>
              <th class="text-right text-slate-500">IVA (14%)</th>
              <th class="text-right text-slate-500">Total</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="inv in filteredInvoices" :key="inv.id" class="group/row hover:bg-white/[0.02]">
              <td>
                <span class="font-mono text-xs font-black text-white">{{ inv.number }}</span>
              </td>
              <td>
                <span class="text-xs text-slate-400 font-medium">{{ inv.customer_name }}</span>
              </td>
              <td class="text-right font-mono text-xs text-slate-500">{{ Number(inv.subtotal).toLocaleString() }}</td>
              <td class="text-right font-mono text-xs text-emerald-500 font-bold">{{ Number(inv.tax_total).toLocaleString() }}</td>
              <td class="text-right font-mono text-sm font-black text-white">{{ Number(inv.total_amount).toLocaleString() }}</td>
            </tr>
            <tr v-if="filteredInvoices.length === 0" class="py-10 text-center">
              <td colspan="5" class="py-10 text-slate-600 italic text-xs">Sem faturas liquidadas neste período.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LucideBarChart3, LucidePercent } from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'

const invoiceStore = useInvoiceStore()
const filters = reactive({
  start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
  end: new Date().toISOString().split('T')[0]
})

const refreshData = async () => {
  await invoiceStore.fetchInvoices()
}

const filteredInvoices = computed(() => {
  return invoiceStore.invoices.filter(i => {
    const d = i.date
    return d >= filters.start && d <= filters.end && i.status !== 'canceled'
  })
})

const vatSummary = computed(() => {
  const docs = filteredInvoices.value
  
  // Agrupar por taxas (simplificado para 14% e Isento)
  const stats = {
    iva14: { label: 'Taxa Geral 14%', description: 'Regime Geral de IVA', base: 0, vat: 0, code: 'IVA14' },
    isento: { label: 'Isento', description: 'Transmissões Isentas (ISE)', base: 0, vat: 0, code: 'ISE' }
  }

  docs.forEach(inv => {
    const tax = Number(inv.tax_total)
    const base = Number(inv.subtotal)
    
    if (tax > 0) {
      stats.iva14.base += base
      stats.iva14.vat += tax
    } else {
      stats.isento.base += base
    }
  })

  return Object.values(stats)
})

onMounted(() => {
  invoiceStore.fetchInvoices()
})

definePageMeta({
  middleware: 'onboarding'
})
</script>
