<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Gestão de Clientes" 
      accent="Clientes"
      subtitle="CRM / Base de Dados"
      :icon="LucideUsers"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Gira a sua carteira de clientes, contactos e dados fiscais.
        </p>
      </template>
      <template #actions>
        <button @click="customerStore.fetchCustomers()" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-bold uppercase tracking-widest">Sincronizar</span>
        </button>
        <button @click="openAddForm" class="btn btn-primary h-10 px-6 shadow-glow">
          <LucideUserPlus :size="16" />
          <span class="text-xs font-bold uppercase tracking-widest">Novo Cliente</span>
        </button>
      </template>
    </UIHeader>

    <!-- Filter Tabs -->
    <div class="flex items-center gap-1 p-1.5 bg-slate-950/50 rounded-2xl border border-white/5 w-fit shadow-premium">
      <button 
        v-for="tab in tabs" 
        :key="tab.id"
        @click="activeTab = tab.id"
        :class="[
          'px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all',
          activeTab === tab.id ? 'bg-indigo-500 text-white shadow-glow' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
        ]"
      >
        {{ tab.label }}
        <span v-if="tab.count > 0" class="ml-2 opacity-50">{{ tab.count }}</span>
      </button>
    </div>

    <!-- Main Content: Table -->
    <div class="card overflow-hidden shadow-2xl bg-[var(--bg-deep)]/40">
      <div class="p-4 border-b border-white/5 bg-[var(--bg-surface)]/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="relative flex-1 max-w-sm">
          <LucideSearch :size="14" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Procurar por nome, NIF ou email..." 
            class="input-field input-with-icon h-9 bg-[var(--bg-deep)]/50"
          >
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-[var(--text-secondary)]">Cliente / Entidade</th>
              <th class="text-[var(--text-secondary)]">NIF</th>
              <th class="text-[var(--text-secondary)]">Contacto / Email</th>
              <th class="text-right text-[var(--text-secondary)]">Saldo Pendente</th>
              <th class="text-right text-[var(--text-secondary)]">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-if="filteredCustomers.length === 0 && !customerStore.loading">
              <td colspan="5">
                <UIEmptyState 
                  title="Nenhum cliente encontrado" 
                  description="Tente ajustar os filtros ou adicione um novo cliente à sua base de dados."
                  :icon="LucideUserSearch"
                >
                  <template #actions>
                    <button @click="openAddForm" class="btn btn-primary h-10 px-8">
                      Cadastrar Primeiro Cliente
                    </button>
                  </template>
                </UIEmptyState>
              </td>
            </tr>
            <tr v-for="customer in filteredCustomers" :key="customer.id" class="group/row hover:bg-white/[0.02] transition-colors">
              <td>
                <div class="flex items-center gap-3">
                  <div 
                    class="w-10 h-10 rounded-xl flex items-center justify-center font-black text-xs uppercase tracking-widest border border-white/5"
                    :style="{ backgroundColor: `hsla(${customer.name.length * 30}, 40%, 30%, 0.2)`, color: `hsla(${customer.name.length * 30}, 60%, 70%, 1)` }"
                  >
                    {{ customer.name.substring(0, 2) }}
                  </div>
                  <div class="flex flex-col">
                    <NuxtLink :to="`/customers/${customer.id}`" class="font-bold text-white hover:text-indigo-400 transition-colors cursor-pointer">
                      {{ customer.name }}
                    </NuxtLink>
                    <span class="text-[9px] text-slate-600 font-mono tracking-tighter uppercase tabular-nums">ID: {{ customer.id.substring(0, 8) }}</span>
                  </div>
                </div>
              </td>
              <td>
                <UIBadge :variant="customer.nif ? 'slate' : 'warning'" size="xs" class="font-mono !tracking-widest">
                   {{ customer.nif || 'CONSUMIDOR FINAL' }}
                </UIBadge>
              </td>
              <td>
                <div class="flex flex-col gap-0.5">
                   <div class="flex items-center gap-2">
                      <span class="text-slate-200 text-xs font-mono">{{ customer.phone || '---' }}</span>
                      <button 
                        v-if="customer.phone" 
                        @click="openWhatsApp(customer.phone)"
                        class="p-1 hover:bg-emerald-500/10 rounded-md text-emerald-500/50 hover:text-emerald-500 transition-colors"
                      >
                        <LucideMessageCircle :size="12" />
                      </button>
                   </div>
                   <span class="text-slate-600 text-[10px]">{{ customer.email || 'sem email' }}</span>
                </div>
              </td>
              <td class="text-right">
                 <div class="flex flex-col items-end gap-1">
                    <span 
                      class="font-mono font-black text-sm tabular-nums"
                      :class="Number(customer.balance || 0) > (customer.credit_limit || 0) ? 'text-rose-500' : Number(customer.balance || 0) > 0 ? 'text-amber-400' : 'text-emerald-400'"
                    >
                       {{ Number(customer.balance || 0).toLocaleString() }} <span class="text-[9px] text-slate-600 font-normal">AOA</span>
                    </span>
                    
                    <!-- Credit Indicators -->
                    <div class="flex flex-col items-end gap-1">
                       <UIBadge v-if="customer.credit_limit && Number(customer.balance || 0) > customer.credit_limit" variant="error" size="xs" class="!px-1 !py-0.5 !text-[8px] !font-black !uppercase">Limite Excedido</UIBadge>
                       <UIBadge v-if="customer.block_on_overdue && Number(customer.balance || 0) > 0" variant="warning" size="xs" class="!px-1 !py-0.5 !text-[8px] !font-black !uppercase">Bloqueio Ativo</UIBadge>
                       <span v-if="customer.credit_limit" class="text-[8px] text-slate-600 font-bold uppercase">Teto: {{ Number(customer.credit_limit).toLocaleString() }}</span>
                    </div>
                 </div>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                  <NuxtLink 
                    :to="`/customers/${customer.id}/statement`"
                    class="p-2 hover:bg-indigo-500/10 rounded-md text-slate-500 hover:text-indigo-400 transition-colors"
                    title="Ver Extrato de Conta Corrente"
                  >
                    <LucideFileText :size="14" />
                  </NuxtLink>
                  <button 
                    @click="openEditForm(customer)"
                    class="p-2 hover:bg-white/5 rounded-md text-slate-500 hover:text-white transition-colors"
                    title="Editar"
                  >
                    <LucideEdit :size="14" />
                  </button>
                  <button 
                    @click="handleDelete(customer.id)"
                    class="p-2 hover:bg-red-500/10 rounded-md text-slate-500 hover:text-red-400 transition-colors"
                    title="Eliminar"
                  >
                    <LucideTrash2 :size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="p-4 border-t border-white/5 bg-[var(--bg-surface)]/10 flex items-center justify-between text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] px-8">
        <span>A mostrar {{ filteredCustomers.length }} clientes</span>
      </div>
    </div>

    <!-- SlideOver for Form -->
    <AppSlideOver 
      :show="showForm" 
      :title="selectedCustomer ? 'Editar Cliente' : 'Novo Cliente'"
      :subtitle="selectedCustomer ? 'Atualize os dados cadastrais do cliente.' : 'Registe um novo cliente na sua base de dados.'"
      @close="showForm = false"
    >
      <CustomerForm 
        :customer="selectedCustomer" 
        @saved="onSaved" 
        @cancel="showForm = false" 
      />
    </AppSlideOver>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCustomerStore } from '~/stores/customers'
import { useInvoiceStore } from '~/stores/invoices'
import { 
  LucideUsers, 
  LucideUserPlus, 
  LucideEdit, 
  LucideTrash2, 
  LucideSearch, 
  LucideLoader2,
  LucideRotateCcw,
  LucideMessageCircle,
  LucideUserSearch,
  LucideFileText
} from 'lucide-vue-next'
import AppSlideOver from '~/components/AppSlideOver.vue'
import CustomerForm from '~/components/forms/CustomerForm.vue'
import UIHeader from '~/components/ui/UIHeader.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const customerStore = useCustomerStore()
const invoiceStore = useInvoiceStore()
const showForm = ref(false)
const selectedCustomer = ref<any>(null)
const searchQuery = ref('')
const activeTab = ref('ALL')

const tabs = computed(() => [
  { id: 'ALL', label: 'Todos', count: customerStore.customers?.length || 0 },
  { id: 'RISK', label: 'Risco de Crédito', count: (customerStore.customers || []).filter(c => c.credit_limit && Number(c.balance || 0) > c.credit_limit).length },
  { id: 'MISSING', label: 'Dados Incompletos', count: (customerStore.customers || []).filter(c => !c.phone || !c.nif || !c.email).length },
  { id: 'RECENT', label: 'Recentes', count: (customerStore.customers || []).filter(c => {
    const createdDate = new Date(c.created_at)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
    return createdDate > thirtyDaysAgo
  }).length }
])

const filteredCustomers = computed(() => {
  let items = customerStore.customers || []
  
  if (activeTab.value === 'RISK') {
    items = items.filter(c => c.credit_limit && Number(c.balance || 0) > c.credit_limit)
  } else if (activeTab.value === 'MISSING') {
    items = items.filter(c => !c.phone || !c.nif || !c.email)
  } else if (activeTab.value === 'RECENT') {
    items = items.filter(c => {
      const createdDate = new Date(c.created_at)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      return createdDate > thirtyDaysAgo
    })
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    items = items.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.nif.toLowerCase().includes(q) ||
      (c.email && c.email.toLowerCase().includes(q))
    )
  }
  return items
})

onMounted(async () => {
  await customerStore.fetchCustomers()
})

const openAddForm = () => {
  selectedCustomer.value = null
  showForm.value = true
}

const openEditForm = (customer: any) => {
  selectedCustomer.value = customer
  showForm.value = true
}

const openWhatsApp = (phone: string) => {
  const formatted = invoiceStore.formatWhatsAppPhone(phone)
  window.open(`https://api.whatsapp.com/send?phone=${formatted}`, '_blank')
}

const handleDelete = async (id: string) => {
  if (confirm('Tem certeza que deseja excluir este cliente? Esta operação não pode ser desfeita.')) {
    await customerStore.deleteCustomer(id)
  }
}

const onSaved = () => {
  showForm.value = false
  selectedCustomer.value = null
}

definePageMeta({
  middleware: 'onboarding'
})
</script>
