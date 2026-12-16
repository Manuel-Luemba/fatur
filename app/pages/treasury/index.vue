<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Tesouraria & Bancos" 
      accent="Financeiro"
      subtitle="Gestão de Fluxo de Caixa & Disponibilidades"
      :icon="LucideLandmark"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Monitorize as suas entradas e saídas de capital em tempo real.
        </p>
      </template>
    <template #actions>
        <button @click="treasuryStore.fetchAll()" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Sincronizar</span>
        </button>
        <button @click="showAdjustModal = true" class="btn btn-secondary h-10 px-4 border-indigo-500/20 text-indigo-400">
          <LucideWallet :size="14" />
          <span class="text-xs font-black uppercase tracking-widest">Ajustar Saldo</span>
        </button>
        <button class="btn btn-primary h-10 px-6 shadow-glow">
          <LucidePlus :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Nova Transação</span>
        </button>
      </template>
    </UIHeader>

    <!-- Modal: Ajuste de Saldo -->
    <div v-if="showAdjustModal" class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
       <UICard padding="lg" class="w-full max-w-lg bg-[var(--bg-surface)] border-white/5 shadow-2xl animate-scale-in">
          <div class="flex items-center justify-between mb-8">
             <div>
                <h3 class="text-lg font-black text-white uppercase tracking-widest">Ajustar Saldo</h3>
                <p class="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Retificação de Tesouraria & Saldos Iniciais</p>
             </div>
             <button @click="showAdjustModal = false" class="text-slate-600 hover:text-white transition-colors">
                <LucideX :size="20" />
             </button>
          </div>
          
          <BalanceAdjustmentForm 
            @close="showAdjustModal = false" 
            @success="treasuryStore.fetchAll()"
          />
       </UICard>
    </div>

    <!-- Financial KPIs - Refined -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
       <UICard padding="sm" class="group relative overflow-hidden bg-emerald-500/[0.03] border-emerald-500/10 hover:border-emerald-500/30 transition-all">
          <div class="absolute bottom-0 left-0 h-1 bg-emerald-500/20 transition-all duration-700" :style="{ width: '100%' }"></div>
          <div class="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <LucideArrowUpRight :size="12" /> Entradas Totais
          </div>
          <div class="text-2xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ treasuryStore.totalInflow.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>

       <UICard padding="sm" class="group relative overflow-hidden bg-rose-500/[0.03] border-rose-500/10 hover:border-rose-500/30 transition-all">
          <div class="absolute bottom-0 left-0 h-1 bg-rose-500/20 transition-all duration-700" :style="{ width: (treasuryStore.totalOutflow / (treasuryStore.totalInflow || 1) * 100) + '%' }"></div>
          <div class="text-[10px] font-black text-rose-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <LucideArrowDownLeft :size="12" /> Saídas Totais
          </div>
          <div class="text-2xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ treasuryStore.totalOutflow.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       
       <UICard padding="sm" class="group bg-indigo-500/[0.03] border-indigo-500/10">
          <div class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <LucideCreditCard :size="12" /> Disponível em TPA
          </div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalTPA.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>

       <UICard padding="sm" class="group bg-amber-500/[0.03] border-amber-500/10">
          <div class="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
            <LucideBanknote :size="12" /> Disponível em Caixa
          </div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalCash.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
    </div>

    <!-- Main Content: Bank Accounts & Transactions -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Bank Accounts List - Refined -->
      <div class="space-y-6">
        <div class="flex items-center justify-between px-1">
          <h3 class="text-xs font-black text-slate-500 uppercase tracking-widest">Contas Bancárias</h3>
          <span class="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">{{ treasuryStore.bankAccounts.length }} Ativas</span>
        </div>
        <div v-for="bank in treasuryStore.bankAccounts" :key="bank.id" class="animate-slide-up">
           <UICard padding="none" class="relative overflow-hidden group hover:border-indigo-500/40 transition-all bg-gradient-to-br from-[var(--bg-deep)] to-[var(--bg-surface)] border-white/5 shadow-xl">
              <div class="p-6 space-y-6">
                <div class="flex justify-between items-start">
                   <div class="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
                     <LucideLandmark :size="20" />
                   </div>
                   <button class="text-slate-600 hover:text-white transition-colors">
                      <LucideMoreHorizontal :size="16" />
                   </button>
                </div>
                
                <div class="space-y-1">
                  <p class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{{ bank.bank_name }}</p>
                  <p class="text-white font-black text-lg tracking-widest font-mono">**** **** {{ bank.account_number.slice(-4) }}</p>
                </div>

                <div class="pt-4 border-t border-white/5 flex justify-between items-end">
                   <div>
                      <p class="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Saldo Consolidado</p>
                      <p class="text-lg font-black text-emerald-400 tabular-nums">{{ Number(bank.current_balance).toLocaleString() }} <span class="text-[10px] text-slate-600">AOA</span></p>
                   </div>
                   <UIBadge v-if="bank.is_active" variant="success" size="xs" class="!px-2 !py-0.5 !rounded-full">LIVE</UIBadge>
                </div>
              </div>
              
              <!-- Subtle Background Pattern -->
              <div class="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none translate-x-1/4 translate-y-1/4">
                 <LucideLandmark :size="120" />
              </div>
           </UICard>
        </div>
        <button class="w-full py-4 border-2 border-dashed border-white/5 rounded-3xl text-[10px] font-black text-slate-500 uppercase tracking-widest hover:border-indigo-500/20 hover:text-indigo-400 hover:bg-indigo-500/[0.02] transition-all flex items-center justify-center gap-2 group">
          <LucidePlus :size="12" class="group-hover:scale-125 transition-transform" />
          Configurar Nova Conta
        </button>
      </div>

      <!-- Recent Transactions - Refined -->
      <div class="lg:col-span-2 space-y-6">
        <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40 border-white/5">
          <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30 flex items-center justify-between">
            <h3 class="text-xs font-black text-slate-400 uppercase tracking-widest">Histórico de Movimentos</h3>
            <div class="relative">
              <LucideSearch :size="12" class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Pesquisar movimentos..." 
                class="bg-black/20 border border-white/5 rounded-lg pl-8 pr-3 py-1 text-[10px] text-white outline-none w-48 focus:w-64 focus:border-indigo-500/30 transition-all"
              >
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="modern-table">
              <thead>
                <tr>
                  <th class="text-slate-500 w-24">Data</th>
                  <th class="text-slate-500">Descrição / Categoria</th>
                  <th class="text-right text-slate-500">Valor</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5">
                <tr v-for="t in filteredTransactions" :key="t.id" class="group/row hover:bg-white/[0.01] transition-colors">
                  <td class="text-slate-500 text-[10px] font-mono tabular-nums italic">{{ t.date }}</td>
                  <td>
                    <div class="flex items-center gap-3">
                       <div 
                         class="w-7 h-7 rounded-lg flex items-center justify-center border transition-colors"
                         :class="t.type === 'IN' ? 'bg-emerald-500/5 border-emerald-500/10 text-emerald-400' : 'bg-rose-500/5 border-rose-500/10 text-rose-400'"
                       >
                         <component :is="t.type === 'IN' ? LucideArrowUpRight : LucideArrowDownLeft" :size="12" />
                       </div>
                       <div class="flex flex-col">
                         <span class="text-slate-200 font-bold text-xs">{{ t.description }}</span>
                         <div class="flex items-center gap-2 mt-0.5">
                            <span class="text-[9px] font-black uppercase tracking-widest" :class="getCategoryColor(t.category)">
                              {{ t.category }}
                            </span>
                            <span class="text-[8px] text-slate-600 font-bold uppercase tracking-widest px-1 bg-white/5 rounded">
                              {{ t.method }}
                            </span>
                         </div>
                       </div>
                    </div>
                  </td>
                  <td class="text-right font-mono font-black text-sm tabular-nums" :class="t.type === 'IN' ? 'text-emerald-400' : 'text-rose-400'">
                    {{ t.type === 'IN' ? '+' : '-' }} {{ Number(t.amount).toLocaleString() }}
                  </td>
                </tr>
                <tr v-if="filteredTransactions.length === 0">
                  <td colspan="3" class="py-32 text-center">
                    <UIEmptyState 
                      title="Sem transações" 
                      description="Nenhum movimento financeiro registado para os critérios atuais."
                      :icon="LucideLandmark"
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideLandmark, 
  LucideArrowUpRight, 
  LucideArrowDownLeft,
  LucideRotateCcw,
  LucideWallet,
  LucidePlus,
  LucideX,
  LucideMoreHorizontal,
  LucideCreditCard,
  LucideBanknote,
  LucideSearch
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'
import BalanceAdjustmentForm from '~/components/forms/BalanceAdjustmentForm.vue'

const treasuryStore = useTreasuryStore()
const searchQuery = computed({
  get: () => treasuryStore.ui.searchQuery || '',
  set: (val) => treasuryStore.setUI({ searchQuery: val })
})
const showAdjustModal = ref(false)

const totalTPA = computed(() => {
  return treasuryStore.transactions
    .filter(t => t.method === 'TPA' || t.method === 'MULTICAIXA')
    .reduce((acc, t) => acc + (t.type === 'IN' ? Number(t.amount) : -Number(t.amount)), 0)
})

const totalCash = computed(() => {
  return treasuryStore.transactions
    .filter(t => t.method === 'CASH')
    .reduce((acc, t) => acc + (t.type === 'IN' ? Number(t.amount) : -Number(t.amount)), 0)
})

const filteredTransactions = computed(() => {
  let list = treasuryStore.transactions
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(t => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q))
  }
  return list
})

const getCategoryColor = (cat: string) => {
  const c = cat.toLowerCase()
  if (c.includes('venda')) return 'text-emerald-500'
  if (c.includes('compra')) return 'text-rose-500'
  if (c.includes('salário')) return 'text-indigo-400'
  if (c.includes('imposto')) return 'text-orange-400'
  return 'text-slate-500'
}

onMounted(() => {
  treasuryStore.fetchAll()
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
