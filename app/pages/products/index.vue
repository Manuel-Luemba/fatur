<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Produtos e Serviços" 
      accent="Serviços"
      subtitle="Catálogo & Inventário"
      :icon="LucidePackage"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Gira o seu catálogo de itens e monitorize o stock em tempo real.
        </p>
      </template>
      <template #actions>
        <button @click="productStore.fetchProducts()" class="btn btn-secondary h-10 px-4">
          <LucideRotateCcw :size="14" class="text-slate-400" />
          <span class="text-xs font-bold uppercase tracking-widest">Sincronizar</span>
        </button>
        <button @click="openAddForm" class="btn btn-primary h-10 px-6 shadow-glow">
          <LucidePlusCircle :size="16" />
          <span class="text-xs font-bold uppercase tracking-widest">Novo Item</span>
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
          activeTab === tab.id ? 'bg-indigo-500 text-white shadow-glow' : 'text-slate-400 hover:text-slate-300 hover:bg-white/5'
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
          <LucideSearch :size="14" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            v-model="searchQuery"
            type="text" 
            placeholder="Procurar por nome ou SKU..." 
            class="input-field input-with-icon h-9 bg-[var(--bg-deep)]/50"
          >
        </div>
        <div class="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
           <div class="flex items-center gap-1.5">
             <div class="w-2 h-2 rounded-full bg-emerald-500"></div>
             Disponível
           </div>
           <div class="flex items-center gap-1.5">
             <div class="w-2 h-2 rounded-full bg-amber-500"></div>
             Crítico
           </div>
           <div class="flex items-center gap-1.5">
             <div class="w-2 h-2 rounded-full bg-red-500"></div>
             Sem Stock
           </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="modern-table">
          <thead>
            <tr class="bg-[var(--bg-surface)]/50">
              <th class="text-[var(--text-secondary)]">Item</th>
              <th class="text-[var(--text-secondary)]">SKU</th>
              <th class="text-right text-[var(--text-secondary)]">Preço</th>
              <th class="text-center text-[var(--text-secondary)]">Stock</th>
              <th class="text-center text-[var(--text-secondary)]">Unid.</th>
              <th class="text-center text-[var(--text-secondary)]">IVA</th>
              <th class="text-right text-[var(--text-secondary)]">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5">
            <tr v-if="filteredProducts.length === 0 && !productStore.loading">
              <td colspan="7">
                <UIEmptyState 
                  title="Nenhum item encontrado" 
                  description="Tente ajustar os seus filtros ou adicionar um novo item ao seu catálogo de vendas."
                  :icon="LucideSearch"
                >
                  <template #actions>
                    <button @click="openAddForm" class="btn btn-primary h-10 px-8">
                      Adicionar Primeiro Item
                    </button>
                  </template>
                </UIEmptyState>
              </td>
            </tr>
            <tr v-for="product in filteredProducts" :key="product.id" class="group/row hover:bg-white/[0.02]">
              <td>
                <div class="flex flex-col">
                  <span class="font-bold text-[var(--text-main)]">{{ product.name }}</span>
                  <span class="text-[9px] text-slate-400 uppercase tracking-widest font-black">
                    {{ product.type === 'S' ? 'Serviço' : 'Produto' }}
                  </span>
                </div>
              </td>
              <td class="font-mono text-[10px] text-slate-400 uppercase tracking-tighter tabular-nums">{{ product.sku || '---' }}</td>
              <td class="text-right font-mono font-black text-[var(--text-main)] text-base tabular-nums">
                {{ formatCurrency(product.price) }} <span class="text-[10px] text-slate-500 font-normal">AOA</span>
              </td>
              <td class="text-center">
                <div v-if="product.type === 'P'" class="flex flex-col items-center gap-1">
                   <UIBadge 
                    :variant="product.stock_quantity <= 0 ? 'error' : (product.stock_quantity <= product.min_stock_level ? 'warning' : 'success')" 
                    size="xs"
                    class="font-mono"
                   >
                     {{ product.stock_quantity }}
                   </UIBadge>
                   <span v-if="product.stock_quantity <= product.min_stock_level" class="text-[8px] font-black uppercase text-red-400 animate-pulse">
                     {{ product.stock_quantity <= 0 ? 'Repor!' : 'Baixo' }}
                   </span>
                </div>
                <span v-else class="text-slate-500 text-[11px] font-medium">—</span>
              </td>
              <td class="text-center text-slate-400 text-[10px] font-black uppercase tracking-tighter">{{ product.unit }}</td>
              <td class="text-center">
                <UIBadge variant="indigo" size="xs">
                   {{ product.vat_rate || 14 }}%
                </UIBadge>
              </td>
              <td class="text-right">
                <div class="flex gap-1 justify-end opacity-0 group-hover/row:opacity-100 transition-opacity">
                  <button 
                    @click="openEditForm(product)"
                    class="p-2 hover:bg-[var(--bg-surface)] rounded-md text-slate-400 hover:text-indigo-400 transition-colors"
                  >
                    <LucideEdit :size="14" />
                  </button>
                  <button 
                    @click="handleDelete(product.id)"
                    class="p-2 hover:bg-[var(--bg-surface)] rounded-md text-slate-400 hover:text-red-400 transition-colors"
                  >
                    <LucideTrash2 :size="14" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="p-4 border-t border-white/5 bg-[var(--bg-surface)]/10 flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-8">
        <span>A mostrar {{ filteredProducts.length }} itens no catálogo</span>
      </div>
    </div>

    <!-- SlideOver for Form -->
    <AppSlideOver 
      :show="showForm" 
      :title="selectedProduct ? 'Editar Item' : 'Novo Item'"
      :subtitle="selectedProduct ? 'Atualize as especificações e preços do item.' : 'Cadastre um novo item ou serviço ao seu catálogo de vendas.'"
      @close="showForm = false"
    >
      <ProductForm 
        :product="selectedProduct" 
        @saved="onSaved" 
        @cancel="showForm = false" 
      />
    </AppSlideOver>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useProductStore } from '~/stores/products'
import { 
  LucidePlusCircle, 
  LucideEdit, 
  LucideTrash2, 
  LucideSearch, 
  LucideLoader2, 
  LucidePackage,
  LucideRotateCcw
} from 'lucide-vue-next'
import AppSlideOver from '~/components/AppSlideOver.vue'
import ProductForm from '~/components/forms/ProductForm.vue'
import UIHeader from '~/components/ui/UIHeader.vue'
import UIBadge from '~/components/ui/UIBadge.vue'
import UIEmptyState from '~/components/ui/UIEmptyState.vue'

const productStore = useProductStore()
const showForm = ref(false)
const selectedProduct = ref<any>(null)
const searchQuery = ref('')
const activeTab = ref('ALL')

const tabs = computed(() => [
  { id: 'ALL', label: 'Todos', count: productStore.products?.length || 0 },
  { id: 'LOW', label: 'Stock Baixo', count: (productStore.products || []).filter(p => p.type === 'P' && p.track_stock && p.stock_quantity <= p.min_stock_level).length },
  { id: 'SERVICE', label: 'Serviços', count: (productStore.products || []).filter(p => p.type === 'S').length }
])

const filteredProducts = computed(() => {
  let items = productStore.products
  
  if (activeTab.value === 'LOW') {
    items = items.filter(p => p.type === 'P' && p.track_stock && p.stock_quantity <= p.min_stock_level)
  } else if (activeTab.value === 'SERVICE') {
    items = items.filter(p => p.type === 'S')
  }

  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    items = items.filter(p => 
      p.name.toLowerCase().includes(q) || 
      (p.sku && p.sku.toLowerCase().includes(q))
    )
  }
  return items
})

onMounted(async () => {
  await productStore.fetchProducts()
})

const openAddForm = () => {
  selectedProduct.value = null
  showForm.value = true
}

const openEditForm = (product: any) => {
  selectedProduct.value = product
  showForm.value = true
}

const handleDelete = async (id: string) => {
  if (confirm('Tem certeza que deseja excluir este item? Esta operação não pode ser desfeita.')) {
    await productStore.deleteProduct(id)
  }
}

const onSaved = () => {
  showForm.value = false
  selectedProduct.value = null
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-AO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value)
}

definePageMeta({
  middleware: 'onboarding'
})
</script>
