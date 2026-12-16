<template>
  <div class="px-8 py-10 space-y-10 animate-slide-up">
    <UIHeader 
      title="Equipa & Acessos" 
      accent="Gestão"
      subtitle="Colaboradores da Empresa"
      :icon="LucideUsers"
    >
      <template #actions>
        <button class="btn btn-primary h-10 px-6 shadow-glow">
          <LucideUserPlus :size="16" />
          <span class="text-[10px] font-black uppercase tracking-widest">Convidar Membro</span>
        </button>
      </template>
    </UIHeader>

    <div class="grid grid-cols-1 gap-8">
      <UICard padding="none" class="overflow-hidden bg-[var(--bg-deep)]/40 border-white/5">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-slate-500">Membro</th>
              <th class="text-slate-500">Email</th>
              <th class="text-slate-500">Cargo / Role</th>
              <th class="text-center text-slate-500">Estado</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="member in team" :key="member.id" class="group/row hover:bg-white/[0.01]">
              <td>
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold text-xs">
                    {{ member.name.charAt(0) }}
                  </div>
                  <span class="font-bold text-white text-sm">{{ member.name }}</span>
                </div>
              </td>
              <td class="text-slate-400 font-medium text-xs">{{ member.email }}</td>
              <td>
                <span :class="[
                  'text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-widest border',
                  member.role === 'admin' ? 'text-indigo-400 border-indigo-500/30 bg-indigo-500/5' : 
                  'text-emerald-400 border-emerald-500/30 bg-emerald-500/5'
                ]">
                  {{ member.role }}
                </span>
              </td>
              <td class="text-center">
                <div class="flex items-center justify-center gap-2">
                  <div class="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span class="text-[10px] font-bold text-slate-500 uppercase">Ativo</span>
                </div>
              </td>
              <td class="text-right">
                <button class="p-2 text-slate-600 hover:text-white transition-colors opacity-0 group-hover/row:opacity-100">
                  <LucideMoreHorizontal :size="16" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </UICard>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div v-for="role in roleDefinitions" :key="role.title" class="card p-6 bg-white/[0.02] border-white/5 space-y-4">
          <div class="flex items-center gap-3">
            <component :is="role.icon" :size="18" class="text-indigo-400" />
            <h4 class="text-xs font-black text-white uppercase tracking-widest">{{ role.title }}</h4>
          </div>
          <p class="text-[11px] text-slate-500 leading-relaxed">{{ role.desc }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideUsers, 
  LucideUserPlus, 
  LucideMoreHorizontal, 
  LucideShield, 
  LucideEye, 
  LucidePenTool 
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'

const user = useSupabaseUser()

const team = ref([
  { id: '1', name: 'Administrador', email: user.value?.email || 'admin@empresa.com', role: 'admin' },
  { id: '2', name: 'Operador de Caixa', email: 'vendas@empresa.com', role: 'operator' }
])

const roleDefinitions = [
  { 
    title: 'Administrador', 
    icon: LucideShield, 
    desc: 'Controlo total sobre a empresa, finanças, definições e gestão de equipa.' 
  },
  { 
    title: 'Manager', 
    icon: LucidePenTool, 
    desc: 'Pode gerir produtos, clientes e faturas, mas não tem acesso às definições fiscais.' 
  },
  { 
    title: 'Operador', 
    icon: LucideEye, 
    desc: 'Apenas emissão de documentos e consulta de stock. Não vê margens de lucro.' 
  }
]

definePageMeta({
  middleware: 'onboarding'
})
</script>
