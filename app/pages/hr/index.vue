<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Recursos Humanos" 
      accent="People"
      subtitle="Gestão de Capital Humano & Salários"
      :icon="LucideUsers"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Gerencie a sua equipa, processe salários e controle ausências.
        </p>
      </template>
      <template #actions>
        <button @click="hrStore.fetchEmployees()" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Atualizar</span>
        </button>
        <button class="btn btn-primary h-10 px-6 shadow-glow">
          <LucidePlus :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Novo Funcionário</span>
        </button>
      </template>
    </UIHeader>

    <!-- Stats summary - Refined -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Colaboradores</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ hrStore.employees.length }}
            <span class="text-[10px] font-bold text-slate-600">ATIVOS</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Folha Salarial (Mês)</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalSalary.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Custo Médio / Colab.</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ (totalSalary / (hrStore.employees.length || 1)).toLocaleString(undefined, { maximumFractionDigits: 0 }) }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group border-indigo-500/10">
          <div class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Departamentos</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ departments.length }}
          </div>
       </UICard>
    </div>

    <!-- Filters & Search -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
       <div class="flex items-center gap-2 p-1 bg-[var(--bg-deep)]/50 rounded-2xl border border-white/5 shadow-premium w-fit">
          <button 
            @click="selectedDept = 'ALL'"
            :class="[
              'px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all',
              selectedDept === 'ALL' ? 'bg-indigo-500 text-white shadow-glow' : 'text-slate-500 hover:text-slate-300'
            ]"
          >
            Todos
          </button>
          <button 
            v-for="dept in departments" 
            :key="dept"
            @click="selectedDept = dept"
            :class="[
              'px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all',
              selectedDept === dept ? 'bg-indigo-500 text-white shadow-glow' : 'text-slate-500 hover:text-slate-300'
            ]"
          >
            {{ dept }}
          </button>
       </div>

       <div class="relative max-w-sm w-full">
          <LucideSearch :size="14" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Procurar funcionário ou NIF..." 
            class="input-field pl-10 py-1.5 h-9 bg-[var(--bg-deep)]/50 border-white/5"
          >
       </div>
    </div>

    <!-- Main Content: Table -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40">
      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Nome / Cargo</th>
              <th class="text-slate-500">Departamento</th>
              <th class="text-slate-500">NIF / Identidade</th>
              <th class="text-right text-slate-500">Salário Base</th>
              <th class="text-center text-slate-500">Estado</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="emp in filteredEmployees" :key="emp.id" class="group/row hover:bg-white/[0.02] transition-colors">
              <td>
                <div class="flex items-center gap-3">
                  <div 
                    class="w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-black text-white/80 border border-white/5 shadow-premium"
                    :style="{ backgroundColor: `hsla(${emp.full_name.length * 40}, 60%, 40%, 0.2)` }"
                  >
                    {{ emp.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() }}
                  </div>
                  <div class="flex flex-col">
                    <span class="font-bold text-white leading-tight">{{ emp.full_name }}</span>
                    <span class="text-[9px] text-indigo-400 font-black uppercase tracking-widest mt-0.5">{{ emp.job_title }}</span>
                  </div>
                </div>
              </td>
              <td>
                <span class="text-slate-400 font-bold text-xs">{{ emp.department }}</span>
              </td>
              <td class="text-slate-500 text-xs font-mono tabular-nums tracking-tighter">{{ emp.nif }}</td>
              <td class="text-right font-mono font-black text-white text-base tabular-nums">
                {{ Number(emp.base_salary).toLocaleString() }} <span class="text-[10px] text-slate-600 font-normal">AOA</span>
              </td>
              <td class="text-center">
                <UIBadge 
                  :variant="emp.status === 'active' ? 'success' : 'warning'" 
                  size="xs"
                  class="!font-black !uppercase"
                >
                  {{ emp.status === 'active' ? 'Ativo' : 'Afastado' }}
                </UIBadge>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                   <button class="p-2 hover:bg-white/5 rounded-md text-slate-500 hover:text-white transition-colors" title="Ficha">
                     <LucideFileUser :size="14" />
                   </button>
                   <NuxtLink to="/hr/payroll" class="p-2 hover:bg-emerald-500/10 rounded-md text-slate-500 hover:text-emerald-400 transition-colors" title="Processar Salário">
                     <LucideBanknote :size="14" />
                   </NuxtLink>
                </div>
              </td>
            </tr>
            <tr v-if="filteredEmployees.length === 0">
              <td colspan="6" class="py-32 text-center">
                <UIEmptyState 
                  title="Equipa não encontrada" 
                  description="Não existem colaboradores que correspondam aos filtros atuais."
                  :icon="LucideUsers"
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
  LucideUsers, 
  LucideRotateCcw, 
  LucidePlus, 
  LucideSearch, 
  LucideFileUser, 
  LucideBanknote 
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const hrStore = useHRStore()
const searchQuery = ref('')
const selectedDept = ref('ALL')

const filteredEmployees = computed(() => {
  let list = hrStore.employees
  
  if (selectedDept.value !== 'ALL') {
    list = list.filter(e => e.department === selectedDept.value)
  }
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(e => e.full_name.toLowerCase().includes(q) || e.nif.includes(q))
  }
  
  return list
})

const totalSalary = computed(() => {
  return hrStore.employees.reduce((acc, e) => acc + Number(e.base_salary), 0)
})

const departments = computed(() => {
  const deps = hrStore.employees.map(e => e.department)
  return [...new Set(deps)].filter(Boolean)
})

onMounted(() => {
  hrStore.fetchEmployees()
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
