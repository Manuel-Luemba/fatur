<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Despesas" 
      accent="Financeiro"
      subtitle="Gestão de Custos & Gastos"
      :icon="LucideWallet"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Controle os custos fixos e variáveis da sua empresa.
        </p>
      </template>
      <template #actions>
        <button @click="expenseStore.fetchExpenses()" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Sincronizar</span>
        </button>
        <NuxtLink to="/expenses/new" class="btn btn-primary h-10 px-6 shadow-glow">
          <LucidePlus :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Registar Gasto</span>
        </NuxtLink>
      </template>
    </UIHeader>

    <!-- Stats summary -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
       <UICard padding="sm" class="group hover:border-red-500/20">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Despesas (Mês)</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ expenseStore.totalExpenses.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
       </UICard>
       <UICard v-for="(cat, index) in expenseStore.expensesByCategory.slice(0, 2)" :key="index" padding="sm" class="group hover:border-indigo-500/20">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Principal Categoria: {{ cat.category }}</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ cat.amount.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600">AOA</span>
          </div>
       </UICard>
    </div>

    <!-- Main Content: Table -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40">
      <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="relative flex-1 max-w-sm">
          <LucideSearch :size="14" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Procurar fornecedor ou descrição..." 
            class="input-field pl-10 py-1.5 h-9 bg-[var(--bg-deep)]/50"
          >
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="w-32 text-slate-500">Data</th>
              <th class="text-slate-500">Descrição / Categoria</th>
              <th class="text-slate-500">Fornecedor</th>
              <th class="text-right text-slate-500">Montante</th>
              <th class="text-center text-slate-500">Estado</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="exp in filteredExpenses" :key="exp.id" class="group/row hover:bg-white/[0.02]">
              <td class="text-slate-500 text-xs font-medium italic tabular-nums">{{ exp.date }}</td>
              <td>
                <div class="flex flex-col">
                  <span class="font-bold text-white">{{ exp.description }}</span>
                  <span class="text-[10px] text-indigo-400 font-black uppercase tracking-widest">{{ exp.category }}</span>
                </div>
              </td>
              <td>
                <span class="text-slate-400 font-medium">{{ exp.supplier_name || '---' }}</span>
              </td>
              <td class="text-right font-mono font-black text-white text-base tabular-nums">
                {{ Number(exp.amount).toLocaleString() }} <span class="text-[10px] text-slate-600 font-normal">AOA</span>
              </td>
              <td class="text-center">
                <UIBadge 
                  :variant="exp.status === 'paid' ? 'success' : 'warning'" 
                  size="xs"
                >
                  {{ exp.status === 'paid' ? 'Paga' : 'Pendente' }}
                </UIBadge>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                   <button @click="handleDelete(exp.id)" class="p-2 hover:bg-red-500/10 rounded-md text-slate-500 hover:text-red-400 transition-colors" title="Apagar">
                     <LucideTrash2 :size="14" />
                   </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredExpenses.length === 0">
              <td colspan="6" class="py-20">
                <UIEmptyState 
                  title="Nenhuma despesa registada" 
                  description="Comece a controlar os seus custos agora."
                  :icon="LucideWallet"
                >
                  <template #actions>
                    <NuxtLink to="/expenses/new" class="btn btn-primary h-10 px-8">
                      Registar Primeira Despesa
                    </NuxtLink>
                  </template>
                </UIEmptyState>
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
  LucideWallet, 
  LucidePlus, 
  LucideRotateCcw, 
  LucideSearch, 
  LucideTrash2
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const expenseStore = useExpenseStore()
const searchQuery = ref('')

const filteredExpenses = computed(() => {
  let docs = expenseStore.expenses
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    docs = docs.filter(e => 
      e.description.toLowerCase().includes(q) || 
      (e.supplier_name?.toLowerCase().includes(q))
    )
  }
  return docs
})

const handleDelete = async (id: string) => {
  if (confirm('Tem certeza que deseja apagar este registo de despesa?')) {
    try {
      await expenseStore.deleteExpense(id)
    } catch (e: any) {
      alert(`Erro ao apagar: ${e.message}`)
    }
  }
}

onMounted(() => {
  expenseStore.fetchExpenses()
})

definePageMeta({
  middleware: 'onboarding'
})
</script>
