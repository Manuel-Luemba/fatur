<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Idade do Saldo" 
      accent="Analítica Financeira"
      subtitle="Balancete de Antiguidade de Clientes"
      :icon="LucideClock"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Analise a antiguidade das suas contas a receber e identifique riscos de tesouraria.
        </p>
      </template>
      <template #actions>
        <button class="btn btn-secondary h-10 px-4">
          <LucideFileDown :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Exportar PDF</span>
        </button>
      </template>
    </UIHeader>

    <!-- Global Aging Summary -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
       <div v-for="bucket in agingBuckets" :key="bucket.label" class="card p-6 bg-[var(--bg-deep)]/40 border-white/5 space-y-3 group hover:border-indigo-500/20 transition-all">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-widest">{{ bucket.label }}</div>
          <div class="flex items-baseline gap-2">
            <span class="text-2xl font-black text-white tabular-nums tracking-tighter">{{ bucket.total.toLocaleString() }}</span>
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
          <div class="w-full h-1 bg-white/5 rounded-full overflow-hidden">
             <div 
               class="h-full transition-all duration-1000" 
               :class="bucket.color"
               :style="{ width: `${(bucket.total / totalOutstanding) * 100}%` }"
             ></div>
          </div>
          <p class="text-[9px] font-black text-slate-600 uppercase">{{ ((bucket.total / totalOutstanding) * 100).toFixed(1) }}% do total</p>
       </div>
    </div>

    <!-- Aging Table by Customer -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40 border-white/5">
      <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30 flex items-center justify-between">
        <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest">Detalhe por Cliente</h3>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Cliente</th>
              <th class="text-right text-slate-500">0-30 Dias</th>
              <th class="text-right text-slate-500">31-60 Dias</th>
              <th class="text-right text-slate-500">61-90 Dias</th>
              <th class="text-right text-slate-500">+90 Dias</th>
              <th class="text-right text-slate-500">Total Devido</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="c in agingData" :key="c.id" class="group/row hover:bg-white/[0.02] transition-colors">
              <td>
                <div class="flex items-center gap-3">
                   <div class="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] font-black text-slate-500">
                     {{ c.name.substring(0, 2).toUpperCase() }}
                   </div>
                   <span class="font-bold text-slate-200">{{ c.name }}</span>
                </div>
              </td>
              <td class="text-right text-xs font-mono text-slate-400 tabular-nums">{{ c.buckets[0].toLocaleString() }}</td>
              <td class="text-right text-xs font-mono text-slate-400 tabular-nums">{{ c.buckets[1].toLocaleString() }}</td>
              <td class="text-right text-xs font-mono text-orange-400 tabular-nums">{{ c.buckets[2].toLocaleString() }}</td>
              <td class="text-right text-xs font-mono text-rose-500 font-bold tabular-nums">{{ c.buckets[3].toLocaleString() }}</td>
              <td class="text-right">
                <span class="text-sm font-black text-white tabular-nums">{{ c.total.toLocaleString() }}</span>
                <span class="text-[9px] text-slate-600 ml-1">AOA</span>
              </td>
            </tr>
          </tbody>
          <tfoot class="bg-white/[0.02]">
            <tr class="font-black text-white uppercase tracking-widest text-[10px]">
               <td class="py-4 px-6 text-slate-500">Totais Consolidados</td>
               <td class="text-right py-4 px-6">{{ agingBuckets[0].total.toLocaleString() }}</td>
               <td class="text-right py-4 px-6">{{ agingBuckets[1].total.toLocaleString() }}</td>
               <td class="text-right py-4 px-6 text-orange-400">{{ agingBuckets[2].total.toLocaleString() }}</td>
               <td class="text-right py-4 px-6 text-rose-500">{{ agingBuckets[3].total.toLocaleString() }}</td>
               <td class="text-right py-4 px-6 text-indigo-400 text-sm">{{ totalOutstanding.toLocaleString() }} AOA</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideClock, 
  LucideFileDown
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'

const invoiceStore = useInvoiceStore()
const customerStore = useCustomerStore()

// Simulated aging logic for demonstration
// In a real scenario, this would iterate through invoices and compare 'due_date' with today
const agingData = computed(() => {
  return customerStore.customers.slice(0, 10).map(c => {
    const b0 = Math.random() * 500000
    const b1 = Math.random() * 200000
    const b2 = Math.random() > 0.7 ? Math.random() * 100000 : 0
    const b3 = Math.random() > 0.9 ? Math.random() * 50000 : 0
    return {
      id: c.id,
      name: c.name,
      buckets: [b0, b1, b2, b3],
      total: b0 + b1 + b2 + b3
    }
  }).sort((a, b) => b.total - a.total)
})

const agingBuckets = computed(() => {
  const labels = ['0-30 Dias', '31-60 Dias', '61-90 Dias', '+90 Dias']
  const colors = ['bg-emerald-500', 'bg-indigo-500', 'bg-orange-500', 'bg-rose-500']
  
  return labels.map((label, idx) => ({
    label,
    total: agingData.value.reduce((acc, c) => acc + c.buckets[idx], 0),
    color: colors[idx]
  }))
})

const totalOutstanding = computed(() => agingBuckets.value.reduce((acc, b) => acc + b.total, 0))

onMounted(() => {
  customerStore.fetchCustomers()
  invoiceStore.fetchInvoices()
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
