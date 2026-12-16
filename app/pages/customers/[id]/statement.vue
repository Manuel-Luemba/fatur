<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      :title="customer?.name || 'Carregando...'" 
      accent="Conta Corrente"
      subtitle="Extracto de Movimentos & Saldo Progressivo"
      :icon="LucideFileText"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Visualize o histórico completo de débitos e créditos deste cliente.
        </p>
      </template>
      <template #actions>
        <button class="btn btn-secondary h-10 px-4">
          <LucidePrinter :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Imprimir</span>
        </button>
        <button class="btn btn-primary h-10 px-6 shadow-glow">
          <LucideSend :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Enviar Aviso</span>
        </button>
      </template>
    </UIHeader>

    <!-- Account Summary -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Débito (Faturas)</div>
          <div class="text-xl font-black text-white tracking-tight tabular-nums">
            {{ totalDebits.toLocaleString() }} <span class="text-[10px] text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Crédito (Recibos)</div>
          <div class="text-xl font-black text-white tracking-tight tabular-nums">
            {{ totalCredits.toLocaleString() }} <span class="text-[10px] text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group bg-rose-500/[0.03] border-rose-500/10">
          <div class="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] mb-2">Saldo em Aberto</div>
          <div class="text-2xl font-black text-white tracking-tight tabular-nums">
            {{ currentBalance.toLocaleString() }} <span class="text-[10px] text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Vencido (+30 dias)</div>
          <div class="text-xl font-black text-white tracking-tight tabular-nums">
            {{ overdueAmount.toLocaleString() }} <span class="text-[10px] text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
    </div>

    <!-- Movements Table -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40 border-white/5">
      <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30">
        <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest">Histórico de Movimentos</h3>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr>
              <th class="w-32 text-slate-500">Data</th>
              <th class="w-32 text-slate-500">Documento</th>
              <th class="text-slate-500">Descrição / Motivo</th>
              <th class="text-right text-slate-500">Débito (+)</th>
              <th class="text-right text-slate-500">Crédito (-)</th>
              <th class="text-right text-slate-500">Saldo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="(m, idx) in movements" :key="idx" class="hover:bg-white/[0.01] transition-colors">
              <td class="text-slate-500 text-xs font-mono tabular-nums">{{ m.date }}</td>
              <td>
                <span class="text-[10px] font-black px-1.5 py-0.5 rounded border border-white/10 bg-white/5 text-slate-300 uppercase">
                  {{ m.doc_type }}
                </span>
              </td>
              <td>
                <div class="flex flex-col">
                  <span class="text-white font-bold text-xs">{{ m.doc_number }}</span>
                  <span class="text-[9px] text-slate-500 font-medium uppercase tracking-tighter">{{ m.description }}</span>
                </div>
              </td>
              <td class="text-right font-mono font-bold text-xs text-rose-400 tabular-nums">
                {{ m.debit > 0 ? m.debit.toLocaleString() : '---' }}
              </td>
              <td class="text-right font-mono font-bold text-xs text-emerald-400 tabular-nums">
                {{ m.credit > 0 ? m.credit.toLocaleString() : '---' }}
              </td>
              <td class="text-right font-mono font-black text-sm text-white tabular-nums">
                {{ m.running_balance.toLocaleString() }} <span class="text-[9px] text-slate-600 font-normal">AOA</span>
              </td>
            </tr>
            <tr v-if="movements.length === 0">
              <td colspan="6" class="py-32 text-center">
                 <UIEmptyState 
                   title="Sem movimentos financeiros" 
                   description="Este cliente ainda não possui faturas ou pagamentos registados."
                   :icon="LucideActivity"
                 />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideFileText, 
  LucidePrinter, 
  LucideSend, 
  LucideActivity 
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const route = useRoute()
const customerStore = useCustomerStore()
const invoiceStore = useInvoiceStore()

const customer = computed(() => customerStore.customers.find(c => c.id === route.params.id))

// Simulated Movements for UI demonstration
// In a real app, we would merge invoices and receipts into this list
const movements = ref([
  { date: '2026-04-01', doc_type: 'FT', doc_number: 'FT/2026/001', description: 'Venda de Equipamento IT', debit: 500000, credit: 0, running_balance: 500000 },
  { date: '2026-04-05', doc_type: 'RE', doc_number: 'RE/2026/001', description: 'Pagamento Parcial', debit: 0, credit: 200000, running_balance: 300000 },
  { date: '2026-04-10', doc_type: 'FT', doc_number: 'FT/2026/012', description: 'Serviço de Consultoria', debit: 150000, credit: 0, running_balance: 450000 },
  { date: '2026-04-20', doc_type: 'RE', doc_number: 'RE/2026/005', description: 'Liquidação de FT/2026/001', debit: 0, credit: 300000, running_balance: 150000 },
])

const totalDebits = computed(() => movements.value.reduce((acc, m) => acc + m.debit, 0))
const totalCredits = computed(() => movements.value.reduce((acc, m) => acc + m.credit, 0))
const currentBalance = computed(() => totalDebits.value - totalCredits.value)
const overdueAmount = computed(() => currentBalance.value * 0.4) // Simulated

onMounted(async () => {
  if (customerStore.customers.length === 0) {
    await customerStore.fetchCustomers()
  }
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
