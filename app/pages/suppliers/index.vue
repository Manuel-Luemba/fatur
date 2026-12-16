<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Gestão de Fornecedores" 
      accent="Compras"
      subtitle="Base de Dados de Parceiros & Credores"
      :icon="LucideTruck"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Gira a sua carteira de fornecedores e controle as suas obrigações financeiras.
        </p>
      </template>
      <template #actions>
        <button @click="supplierStore.fetchSuppliers()" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Sincronizar</span>
        </button>
        <button class="btn btn-primary h-10 px-6 shadow-glow">
          <LucidePlus :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Novo Fornecedor</span>
        </button>
      </template>
    </UIHeader>

    <!-- Stats summary -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Fornecedores</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ supplierStore.suppliers.length }}
          </div>
       </UICard>
       <UICard padding="sm" class="group bg-rose-500/[0.03] border-rose-500/10">
          <div class="text-[10px] font-black text-rose-500 uppercase tracking-[0.2em] mb-2">Total a Pagar</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalToPay.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase ml-1">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Faturas Pendentes</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ pendingInvoicesCount }}
          </div>
       </UICard>
    </div>

    <!-- Main Content: Table -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40 border-white/5">
      <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30 flex items-center justify-between">
        <div class="relative flex-1 max-w-sm">
          <LucideSearch :size="14" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Procurar fornecedor..." 
            class="input-field pl-10 py-1.5 h-9 bg-[var(--bg-deep)]/50 border-white/5"
          >
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Fornecedor / Categoria</th>
              <th class="text-slate-500">NIF</th>
              <th class="text-slate-500">Contacto</th>
              <th class="text-right text-slate-500">Saldo Corrente</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="s in filteredSuppliers" :key="s.id" class="group/row hover:bg-white/[0.02] transition-colors">
              <td>
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-slate-500">
                    <LucideTruck :size="16" />
                  </div>
                  <div class="flex flex-col">
                    <span class="font-bold text-white leading-tight">{{ s.name }}</span>
                    <span class="text-[9px] text-indigo-400 font-black uppercase tracking-widest mt-0.5">{{ s.category }}</span>
                  </div>
                </div>
              </td>
              <td><span class="text-xs font-mono text-slate-500 tracking-tighter">{{ s.nif }}</span></td>
              <td>
                <div class="flex flex-col">
                  <span class="text-xs text-slate-300 font-mono">{{ s.phone }}</span>
                  <span class="text-[10px] text-slate-600">{{ s.email }}</span>
                </div>
              </td>
              <td class="text-right font-mono font-black text-white text-sm tabular-nums">
                {{ Number(s.balance || 0).toLocaleString() }} <span class="text-[10px] text-slate-600 font-normal">AOA</span>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                  <NuxtLink :to="`/suppliers/${s.id}/statement`" class="p-2 hover:bg-white/5 rounded-md text-slate-500 hover:text-indigo-400" title="Extracto">
                    <LucideFileText :size="14" />
                  </NuxtLink>
                  <button class="p-2 hover:bg-white/5 rounded-md text-slate-500 hover:text-white" title="Editar">
                    <LucideEdit :size="14" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredSuppliers.length === 0">
              <td colspan="5" class="py-32 text-center">
                 <UIEmptyState title="Nenhum fornecedor encontrado" description="Inicie o cadastro dos seus parceiros de negócio." :icon="LucideUsers" />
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
  LucideTruck, 
  LucidePlus, 
  LucideRotateCcw, 
  LucideSearch, 
  LucideFileText, 
  LucideEdit,
  LucideUsers
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const supplierStore = useSupplierStore()
const searchQuery = ref('')

const filteredSuppliers = computed(() => {
  const q = searchQuery.value.toLowerCase()
  return supplierStore.suppliers.filter(s => s.name.toLowerCase().includes(q))
})

const totalToPay = computed(() => supplierStore.suppliers.reduce((acc, s) => acc + Number(s.balance || 0), 0))
const pendingInvoicesCount = computed(() => 5) // Simulated for UI

onMounted(() => {
  supplierStore.fetchSuppliers()
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
