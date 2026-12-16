<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Stock & Inventário" 
      accent="Logística"
      subtitle="Controlo de Mercadorias & Fluxo de Armazém"
      :icon="LucidePackage"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Acompanhe os níveis de stock, registe entradas/saídas e evite ruturas.
        </p>
      </template>
      <template #actions>
        <button @click="refreshData" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-black uppercase tracking-widest">Atualizar</span>
        </button>
        <button @click="filterStatus = 'low'" class="btn btn-secondary h-10 px-4 group">
          <LucideClipboardList :size="14" class="text-orange-400 group-hover:scale-110 transition-transform" />
          <span class="text-xs font-black uppercase tracking-widest">Lista de Reposição</span>
          <UIBadge v-if="criticalItems.length > 0" variant="error" size="xs" class="ml-2">{{ criticalItems.length }}</UIBadge>
        </button>
        <NuxtLink to="/inventory/adjust" class="btn btn-primary h-10 px-6 shadow-glow">
          <LucideArrowUpDown :size="16" />
          <span class="text-xs font-black uppercase tracking-widest">Ajuste de Stock</span>
        </NuxtLink>
      </template>
    </UIHeader>

    <!-- Stats summary - Refined with Dynamic Urgency -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
       <UICard padding="sm" class="group relative overflow-hidden">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Total Itens em Stock</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
            {{ totalStockItems }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">Unid.</span>
          </div>
       </UICard>
       <UICard 
         padding="sm" 
         class="group transition-all"
         :class="criticalItems.length > 0 ? 'bg-orange-500/5 border-orange-500/20 shadow-lg shadow-orange-500/5' : 'border-white/5'"
       >
          <div class="text-[10px] font-black uppercase tracking-[0.2em] mb-2" :class="criticalItems.length > 0 ? 'text-orange-500' : 'text-slate-500'">
            Stock Crítico
          </div>
          <div class="text-xl font-black tracking-tight flex items-baseline gap-1 tabular-nums" :class="criticalItems.length > 0 ? 'text-white' : 'text-slate-400'">
            {{ criticalItems.length }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">Produtos</span>
          </div>
          <div v-if="criticalItems.length > 0" class="mt-2 flex items-center gap-1">
             <div class="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></div>
             <span class="text-[9px] font-black text-orange-500/70 uppercase">Reposição Necessária</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group">
          <div class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Valor Total (Custo)</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
             {{ totalStockValue.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
          </div>
       </UICard>
       <UICard padding="sm" class="group bg-indigo-500/[0.02]">
          <div class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-2">Potencial Venda</div>
          <div class="text-xl font-black text-white tracking-tight flex items-baseline gap-1 tabular-nums">
             {{ potentialSalesValue.toLocaleString() }}
            <span class="text-[10px] font-bold text-slate-600 uppercase">AOA</span>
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
            placeholder="Procurar produto ou SKU..." 
            class="input-field input-with-icon h-9 bg-[var(--bg-deep)]/50 border-white/5"
          >
        </div>
        <div class="flex items-center gap-2">
          <select v-model="filterStatus" class="bg-[var(--bg-deep)]/50 border border-white/5 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white focus:outline-none cursor-pointer hover:bg-white/5 transition-colors">
            <option value="all">Todos os Itens</option>
            <option value="low">Stock Baixo</option>
            <option value="out">Esgotado</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="w-32 text-slate-500">Referência / SKU</th>
              <th class="text-slate-500">Produto</th>
              <th class="text-right text-slate-500">Stock Atual</th>
              <th class="text-right text-slate-500">Nível Mínimo</th>
              <th class="text-center text-slate-500">Estado</th>
              <th class="text-right text-slate-500">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-for="product in filteredProducts" :key="product.id" class="group/row hover:bg-white/[0.02] transition-colors">
              <td class="text-slate-500 text-xs font-mono tabular-nums tracking-tighter">{{ product.sku || '---' }}</td>
              <td>
                <div class="flex items-center gap-3">
                   <div class="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-600">
                     <LucideBox :size="14" />
                   </div>
                   <div class="flex flex-col">
                     <span class="font-bold text-white leading-tight">{{ product.name }}</span>
                     <span class="text-[9px] text-slate-500 font-black uppercase tracking-widest mt-0.5">{{ product.unit || 'unidade' }}</span>
                   </div>
                </div>
              </td>
              <td class="text-right font-mono font-black text-white text-base tabular-nums" :class="{ 'text-red-400': product.stock_quantity <= (product.min_stock_level || 0) }">
                {{ Number(product.stock_quantity || 0).toLocaleString() }}
              </td>
              <td class="text-right text-slate-500 font-mono text-[10px] tabular-nums">
                {{ Number(product.min_stock_level || 0).toLocaleString() }}
              </td>
              <td class="text-center">
                <UIBadge 
                  v-if="product.stock_quantity <= 0" 
                  variant="danger" 
                  size="xs"
                  class="!font-black !uppercase"
                >
                  Esgotado
                </UIBadge>
                <UIBadge 
                  v-else-if="product.stock_quantity <= (product.min_stock_level || 0)" 
                  variant="warning" 
                  size="xs"
                  class="!font-black !uppercase"
                >
                  Crítico
                </UIBadge>
                <UIBadge 
                  v-else 
                  variant="success" 
                  size="xs"
                  class="!font-black !uppercase"
                >
                  Estável
                </UIBadge>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end">
                   <!-- Ajuste Rápido -->
                   <NuxtLink 
                     :to="`/inventory/adjust?product=${product.id}`" 
                     class="p-2 hover:bg-emerald-500/10 rounded-md text-slate-500 hover:text-emerald-400 transition-all opacity-0 group-hover/row:opacity-100" 
                     title="Ajuste Rápido"
                   >
                     <LucideArrowUpDown :size="14" />
                   </NuxtLink>
                   
                   <NuxtLink :to="`/products?edit=${product.id}`" class="p-2 hover:bg-white/5 rounded-md text-slate-500 hover:text-white transition-colors" title="Editar">
                     <LucideEdit :size="14" />
                   </NuxtLink>
                   <button @click="openHistory(product.id)" class="p-2 hover:bg-indigo-500/10 rounded-md text-slate-500 hover:text-indigo-400 transition-colors" title="Histórico">
                     <LucideHistory :size="14" />
                   </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredProducts.length === 0">
              <td colspan="6" class="py-32 text-center">
                <UIEmptyState 
                  title="Sem itens para mostrar" 
                  description="Não encontramos nenhum produto com stock ativo para os filtros atuais."
                  :icon="LucideBoxes"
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
  LucidePackage, 
  LucideRotateCcw, 
  LucideArrowUpDown, 
  LucideSearch, 
  LucideEdit, 
  LucideHistory,
  LucideBox,
  LucideBoxes,
  LucideChevronDown,
  LucideClipboardList
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const productStore = useProductStore()

const searchQuery = ref('')
const filterStatus = ref('all')

const refreshData = async () => {
  await productStore.fetchProducts()
}

const trackableProducts = computed(() => {
  return productStore.products.filter(p => p.track_stock && p.type === 'P')
})

const filteredProducts = computed(() => {
  let items = trackableProducts.value
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    items = items.filter(p => p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))
  }
  
  if (filterStatus.value === 'low') {
    items = items.filter(p => p.stock_quantity > 0 && p.stock_quantity <= (p.min_stock_level || 0))
  } else if (filterStatus.value === 'out') {
    items = items.filter(p => p.stock_quantity <= 0)
  }
  
  return items
})

const totalStockItems = computed(() => {
  return trackableProducts.value.reduce((acc, p) => acc + (p.stock_quantity || 0), 0)
})

const criticalItems = computed(() => {
  return trackableProducts.value.filter(p => p.stock_quantity <= (p.min_stock_level || 0))
})

const totalStockValue = computed(() => {
  return trackableProducts.value.reduce((acc, p) => acc + ((p.stock_quantity || 0) * (p.cost_price || 0)), 0)
})

const potentialSalesValue = computed(() => {
  return trackableProducts.value.reduce((acc, p) => acc + ((p.stock_quantity || 0) * (p.price || 0)), 0)
})

const openHistory = (id: string) => {
  console.log('Open history for', id)
}

onMounted(() => {
  productStore.fetchProducts()
})

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
