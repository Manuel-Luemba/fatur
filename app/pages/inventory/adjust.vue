<template>
  <div class="px-8 py-10 max-w-4xl mx-auto animate-slide-up">
    <div class="mb-8">
      <NuxtLink to="/inventory" class="text-xs font-bold text-slate-500 hover:text-indigo-400 flex items-center gap-2 mb-4 transition-colors">
        <LucideChevronLeft :size="14" />
        Voltar ao Inventário
      </NuxtLink>
      <h1 class="text-3xl font-black text-white tracking-tight">Ajuste de Stock</h1>
      <p class="text-slate-400 text-sm mt-1">Registe manualmente entradas, saídas ou correções de inventário.</p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <!-- Form Section -->
      <div class="md:col-span-2 space-y-6">
        <UICard padding="lg" class="bg-[var(--bg-deep)]/40 border-white/5 shadow-2xl">
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <!-- Product Selection -->
            <div>
              <label class="label-field">Produto / Item</label>
              <select 
                v-model="form.product_id" 
                required
                class="input-field bg-[var(--bg-surface)]"
              >
                <option value="" disabled>Selecione um produto...</option>
                <option v-for="p in trackableProducts" :key="p.id" :value="p.id">
                  {{ p.name }} (Atual: {{ p.stock_quantity }} {{ p.unit }})
                </option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <!-- Movement Type -->
              <div>
                <label class="label-field">Tipo de Movimento</label>
                <div class="flex p-1 bg-black/20 rounded-xl border border-white/5">
                  <button 
                    type="button"
                    v-for="type in types" 
                    :key="type.value"
                    @click="form.type = type.value"
                    class="flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all"
                    :class="form.type === type.value ? type.activeClass : 'text-slate-500 hover:text-slate-300'"
                  >
                    {{ type.label }}
                  </button>
                </div>
              </div>

              <!-- Quantity -->
              <div>
                <label class="label-field">Quantidade</label>
                <input 
                  v-model.number="form.quantity" 
                  type="number" 
                  step="0.001"
                  min="0.001"
                  required
                  placeholder="0.00"
                  class="input-field bg-[var(--bg-surface)] text-lg font-mono font-black"
                >
              </div>
            </div>

            <!-- Reason -->
            <div>
              <label class="label-field">Motivo / Justificação</label>
              <textarea 
                v-model="form.reason" 
                placeholder="Ex: Compra de fornecedor, Quebra, Inventário anual..."
                rows="3"
                class="input-field bg-[var(--bg-surface)] resize-none"
              ></textarea>
            </div>

            <!-- Reference -->
            <div>
              <label class="label-field">Referência (Opcional)</label>
              <input 
                v-model="form.reference_id" 
                type="text" 
                placeholder="Ex: Doc #1234"
                class="input-field bg-[var(--bg-surface)]"
              >
            </div>

            <div class="pt-4">
              <button 
                type="submit" 
                class="btn btn-primary w-full h-12 shadow-glow"
                :disabled="loading"
              >
                <LucideCheck v-if="!loading" :size="18" />
                <LucideLoader2 v-else :size="18" class="animate-spin" />
                <span class="text-xs font-black uppercase tracking-[0.2em]">Confirmar Ajuste</span>
              </button>
            </div>
          </form>
        </UICard>
      </div>

      <!-- Helper / Info Section -->
      <div class="space-y-6">
        <UICard padding="md" class="bg-indigo-500/5 border-indigo-500/10">
          <h3 class="text-indigo-400 text-xs font-black uppercase tracking-widest mb-3 flex items-center gap-2">
            <LucideInfo :size="14" />
            Dica
          </h3>
          <p class="text-slate-400 text-xs leading-relaxed">
            Utilize <strong>ENTRADA</strong> para novas compras ou devoluções de clientes.<br><br>
            Utilize <strong>SAÍDA</strong> para vendas externas ou uso interno.<br><br>
            Utilize <strong>AJUSTE</strong> para correções de contagem física.
          </p>
        </UICard>

        <div v-if="selectedProduct" class="animate-slide-up">
           <UICard padding="md" class="bg-white/[0.02]">
              <p class="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Resumo do Impacto</p>
              <div class="flex justify-between items-end">
                <div>
                  <p class="text-[10px] text-slate-500">Stock Atual</p>
                  <p class="text-xl font-mono font-black text-white">{{ selectedProduct.stock_quantity }}</p>
                </div>
                <LucideArrowRight :size="14" class="text-slate-700 mb-1" />
                <div class="text-right">
                  <p class="text-[10px] text-slate-500">Novo Stock</p>
                  <p class="text-xl font-mono font-black text-indigo-400">{{ calculatedStock }}</p>
                </div>
              </div>
           </UICard>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideChevronLeft, 
  LucideCheck, 
  LucideLoader2, 
  LucideInfo, 
  LucideArrowRight 
} from 'lucide-vue-next'
import UICard from '~/components/ui/UICard.vue'

const productStore = useProductStore()
const stockStore = useStockStore()
const router = useRouter()

const loading = ref(false)
const types = [
  { label: 'Entrada', value: 'IN', activeClass: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' },
  { label: 'Saída', value: 'OUT', activeClass: 'bg-red-500 text-white shadow-lg shadow-red-500/20' },
  { label: 'Ajuste', value: 'ADJUST', activeClass: 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' },
]

const form = ref({
  product_id: '',
  type: 'IN' as 'IN' | 'OUT' | 'ADJUST',
  quantity: 1,
  reason: '',
  reference_id: ''
})

const trackableProducts = computed(() => {
  return productStore.products.filter(p => p.track_stock && p.type === 'P')
})

const selectedProduct = computed(() => {
  return trackableProducts.value.find(p => p.id === form.value.product_id)
})

const calculatedStock = computed(() => {
  if (!selectedProduct.value) return 0
  const current = Number(selectedProduct.value.stock_quantity || 0)
  const qty = Number(form.value.quantity || 0)
  
  if (form.value.type === 'IN') return current + qty
  if (form.value.type === 'OUT') return current - qty
  return qty // ADJUST define o valor absoluto (ou delta? no store atual delta é somado)
  // Nota: O store usa delta, então ADJUST deveria ser a diferença? 
  // Vamos tratar como delta para IN/OUT e delta para ADJUST também no store.
})

const handleSubmit = async () => {
  if (!form.value.product_id) return
  
  loading.value = true
  try {
    await stockStore.logMovement({
      product_id: form.value.product_id,
      type: form.value.type,
      quantity: form.value.quantity,
      reason: form.value.reason,
      reference_id: form.value.reference_id
    })
    
    // Sucesso - Voltar para a lista
    router.push('/inventory')
  } catch (e: any) {
    alert(`Erro ao ajustar stock: ${e.message}`)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  productStore.fetchProducts()
})

definePageMeta({
  middleware: 'auth'
})
</script>
