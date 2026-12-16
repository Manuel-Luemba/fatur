<template>
  <div class="px-8 py-10 space-y-10 animate-slide-up">
    <!-- Header with Breadcrumbs -->
    <div class="space-y-4">
      <div class="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
        <NuxtLink to="/customers" class="hover:text-white transition-colors">Clientes</NuxtLink>
        <LucideChevronRight :size="12" />
        <span class="text-indigo-400">Extrato de Conta</span>
      </div>
      
      <UIHeader 
        v-if="customer"
        :title="customer.name" 
        accent="Extrato"
        :subtitle="`NIF: ${customer.nif || 'Consumidor Final'}`"
        :icon="LucideFileText"
      >
        <template #actions>
          <button @click="exportStatement" class="btn btn-secondary h-10 px-4">
            <LucidePrinter :size="14" class="text-slate-400" />
            <span class="text-xs font-black uppercase tracking-widest">Imprimir Extrato</span>
          </button>
          <NuxtLink :to="`/invoices/new?customer=${customer.id}`" class="btn btn-primary h-10 px-6 shadow-glow">
            <LucidePlus :size="16" />
            <span class="text-xs font-black uppercase tracking-widest">Nova Fatura</span>
          </NuxtLink>
        </template>
      </UIHeader>
    </div>

    <!-- Financial KPIs -->
    <div v-if="!loading" class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <UICard padding="lg" class="bg-indigo-500/[0.03] border-indigo-500/10">
        <div class="flex justify-between items-start mb-4">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Faturado</p>
          <LucideTrendingUp :size="16" class="text-indigo-400" />
        </div>
        <h3 class="text-2xl font-black text-white tabular-nums">{{ stats.totalBilled.toLocaleString() }} <span class="text-xs text-slate-600">AOA</span></h3>
        <p class="text-[10px] text-slate-500 mt-2 font-medium">Acumulado histórico de documentos.</p>
      </UICard>

      <UICard padding="lg" class="bg-emerald-500/[0.03] border-emerald-500/10">
        <div class="flex justify-between items-start mb-4">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Liquidado</p>
          <LucideCheckCircle :size="16" class="text-emerald-400" />
        </div>
        <h3 class="text-2xl font-black text-white tabular-nums">{{ stats.totalPaid.toLocaleString() }} <span class="text-xs text-slate-600">AOA</span></h3>
        <p class="text-[10px] text-slate-500 mt-2 font-medium">Faturas pagas e faturas-recibo.</p>
      </UICard>

      <UICard padding="lg" :class="stats.balance > 0 ? 'bg-amber-500/[0.05] border-amber-500/20' : 'bg-slate-800/40 border-white/5'">
        <div class="flex justify-between items-start mb-4">
          <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Saldo Devedor</p>
          <LucideAlertCircle v-if="stats.balance > 0" :size="16" class="text-amber-400" />
          <LucideCheck v-else :size="16" class="text-emerald-400" />
        </div>
        <h3 :class="['text-2xl font-black tabular-nums', stats.balance > 0 ? 'text-amber-400' : 'text-white']">
          {{ stats.balance.toLocaleString() }} <span class="text-xs text-slate-600">AOA</span>
        </h3>
        <p class="text-[10px] text-slate-500 mt-2 font-medium">{{ stats.balance > 0 ? 'Valor pendente de liquidação.' : 'Conta regularizada.' }}</p>
      </UICard>
    </div>

    <!-- Transaction History -->
    <div class="space-y-4">
      <div class="flex items-center justify-between px-1">
        <h3 class="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
          <LucideHistory :size="14" class="text-indigo-400" />
          Histórico de Transações
        </h3>
      </div>

      <div class="card overflow-hidden bg-[var(--bg-deep)]/40 border-white/5 shadow-2xl">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Documento</th>
              <th class="text-slate-500 text-center">Data</th>
              <th class="text-slate-500">Estado</th>
              <th class="text-right text-slate-500">Débito (FT)</th>
              <th class="text-right text-slate-500">Crédito (RE/FR)</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="doc in transactions" :key="doc.id" class="group/row hover:bg-white/[0.02]">
              <td>
                <div class="flex flex-col">
                  <div class="flex items-center gap-2">
                    <span :class="[
                      'text-[8px] font-black px-1.5 py-0.5 rounded border uppercase',
                      doc.type === 'FT' ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/5' : 
                      doc.type === 'RE' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' : 
                      'text-amber-400 border-amber-500/20 bg-amber-500/5'
                    ]">
                      {{ doc.type }}
                    </span>
                    <span class="font-mono text-xs font-black text-white">{{ doc.number }}</span>
                  </div>
                  <span v-if="doc.referenced_number" class="text-[9px] text-slate-600 mt-0.5 italic">Ref: {{ doc.referenced_number }}</span>
                </div>
              </td>
              <td class="text-center text-xs font-medium text-slate-500 tabular-nums italic">{{ doc.date }}</td>
              <td class="text-center">
                <UIBadge :variant="doc.status === 'paid' ? 'success' : (doc.status === 'canceled' ? 'slate' : 'warning')" size="xs">
                  {{ doc.status === 'paid' ? 'Liquidado' : (doc.status === 'canceled' ? 'Anulado' : 'Pendente') }}
                </UIBadge>
              </td>
              <td class="text-right font-mono text-sm font-bold text-slate-300">
                {{ doc.type === 'FT' ? Number(doc.total_amount).toLocaleString() : '---' }}
              </td>
              <td class="text-right font-mono text-sm font-bold text-emerald-400">
                {{ (doc.type === 'RE' || doc.type === 'FR') ? Number(doc.total_amount).toLocaleString() : '---' }}
              </td>
              <td class="text-right">
                <button class="btn-icon-sm group-hover/row:bg-white/5">
                  <LucideEye :size="14" class="text-slate-500 group-hover/row:text-indigo-400" />
                </button>
              </td>
            </tr>
            <tr v-if="transactions.length === 0">
              <td colspan="6" class="py-20 text-center text-slate-600 italic text-sm">Nenhuma transação registada para este cliente.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideChevronRight, 
  LucideFileText, 
  LucidePrinter, 
  LucidePlus,
  LucideTrendingUp,
  LucideCheckCircle,
  LucideAlertCircle,
  LucideCheck,
  LucideHistory,
  LucideEye
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'

const route = useRoute()
const customerStore = useCustomerStore()
const invoiceStore = useInvoiceStore()
const loading = ref(true)

const customerId = route.params.id as string
const customer = computed(() => customerStore.customers.find(c => c.id === customerId))

const transactions = computed(() => {
  return invoiceStore.invoices
    .filter(i => i.customer_id === customerId && i.status !== 'canceled')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
})

const stats = computed(() => {
  const docs = transactions.value
  const billed = docs.filter(d => d.type === 'FT' || d.type === 'FR').reduce((acc, d) => acc + Number(d.total_amount), 0)
  const paid = docs.filter(d => (d.type === 'FT' && d.status === 'paid') || d.type === 'FR' || d.type === 'RE').reduce((acc, d) => {
    // If it's a receipt, it counts as payment. If it's FR, it counts. If it's FT paid, we must be careful not to double count if RE is also there.
    // Actually, in our current RE logic, RE settles FT. 
    // Simplified: Total Paid = Sum of Receipts + Sum of FRs.
    if (d.type === 'RE' || d.type === 'FR') return acc + Number(d.total_amount)
    return acc
  }, 0)

  return {
    totalBilled: billed,
    totalPaid: paid,
    balance: Math.max(0, billed - paid)
  }
})

const exportStatement = () => {
  alert('Funcionalidade de Exportação de Extrato (PDF) será implementada a seguir.')
}

onMounted(async () => {
  loading.value = true
  await Promise.all([
    customerStore.fetchCustomers(),
    invoiceStore.fetchInvoices()
  ])
  loading.value = false
})

definePageMeta({
  middleware: 'onboarding'
})
</script>
