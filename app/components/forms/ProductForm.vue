<script setup lang="ts">
import { ref, watch, computed, reactive } from 'vue'
import { z } from 'zod'
import { useProductStore } from '~/stores/products'
import { 
  LucideTag, 
  LucideHash, 
  LucideCoins, 
  LucideBoxes, 
  LucideShieldCheck, 
  LucideLoader2, 
  LucideCheckCircle2,
  LucideLayers,
  LucideChevronDown,
  LucidePackage,
  LucideWrench
} from 'lucide-vue-next'

const props = defineProps<{
  product?: any
}>()

const emit = defineEmits(['saved', 'cancel'])

const productStore = useProductStore()
const loading = ref(false)
const errors = ref<Record<string, string>>({})

const productSchema = z.object({
  name: z.string().min(2, 'Nome muito curto (mín. 2 caracteres)'),
  sku: z.string().min(2, 'Código (SKU) deve ter pelo menos 2 caracteres'),
  type: z.enum(['P', 'S']),
  price: z.number().min(0, 'O preço não pode ser negativo'),
  unit: z.string().min(1, 'Selecione uma unidade'),
  vat_rate: z.number().min(0).max(100),
  vat_code: z.string().min(1, 'Selecione o código de IVA'),
  track_stock: z.boolean(),
  stock_quantity: z.number().min(0, 'Quantidade não pode ser negativa'),
  min_stock_level: z.number().min(0, 'Nível mínimo não pode ser negativo')
})

const form = reactive({
  name: props.product?.name || '',
  sku: props.product?.sku || '',
  type: props.product?.type || 'P',
  price: props.product?.price || 0,
  unit: props.product?.unit || 'un',
  vat_rate: props.product?.vat_rate || 14,
  vat_code: props.product?.vat_code || 'NOR',
  track_stock: props.product?.track_stock || false,
  stock_quantity: props.product?.stock_quantity || 0,
  min_stock_level: props.product?.min_stock_level || 5
})

watch(() => form.vat_rate, (newRate) => {
  if (newRate === 0) {
    form.vat_code = 'ISE'
  } else if (form.vat_code === 'ISE') {
    form.vat_code = 'NOR'
  }
})

const productUnits = [
  { value: 'un', label: 'Unidade (un)' },
  { value: 'kg', label: 'Quilograma (kg)' },
  { value: 'm', label: 'Metro (m)' },
  { value: 'cx', label: 'Caixa (cx)' },
  { value: 'lt', label: 'Litro (lt)' }
]

const serviceUnits = [
  { value: 'hora', label: 'Hora (h)' },
  { value: 'mês', label: 'Mês' },
  { value: 'dia', label: 'Dia' },
  { value: 'serviço', label: 'Serviço' },
  { value: 'un', label: 'Unidade (un)' },
  { value: 'km', label: 'Quilómetro (km)' }
]

const unitOptions = computed(() => {
  return form.type === 'S' ? serviceUnits : productUnits
})

watch(() => form.type, (newType) => {
  if (newType === 'S') {
    form.track_stock = false
    if (!serviceUnits.find(u => u.value === form.unit)) {
      form.unit = 'hora'
    }
  } else {
    if (!productUnits.find(u => u.value === form.unit)) {
      form.unit = 'un'
    }
  }
})

const handleSubmit = async () => {
  errors.value = {}
  
  const validation = productSchema.safeParse({
    ...form,
    price: Number(form.price),
    vat_rate: Number(form.vat_rate),
    stock_quantity: Number(form.stock_quantity),
    min_stock_level: Number(form.min_stock_level)
  })

  if (!validation.success) {
    validation.error.errors.forEach(err => {
      if (err.path[0]) {
        errors.value[err.path[0] as string] = err.message
      }
    })
    return
  }

  loading.value = true
  try {
    if (props.product?.id) {
       await productStore.updateProduct(props.product.id, validation.data)
    } else {
       await productStore.addProduct(validation.data)
    }
    emit('saved')
  } catch (error: any) {
    console.error('Erro detalhado ao salvar:', error)
    alert('Erro ao salvar: ' + (error.message || 'Verifique os detalhes na consola'))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-6 animate-slide-up">
    <!-- Tipo de Item -->
    <div class="flex gap-4 p-1 bg-slate-900/50 rounded-xl border border-white/5">
      <button 
        type="button"
        @click="form.type = 'P'"
        class="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all"
        :class="form.type === 'P' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'"
      >
        <LucidePackage :size="18" />
        <span class="text-xs font-bold uppercase tracking-widest">Produto</span>
      </button>
      <button 
        type="button"
        @click="form.type = 'S'"
        class="flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all"
        :class="form.type === 'S' ? 'bg-indigo-500 text-white shadow-lg' : 'text-slate-400 hover:text-white'"
      >
        <LucideWrench :size="18" />
        <span class="text-xs font-bold uppercase tracking-widest">Serviço</span>
      </button>
    </div>

    <!-- Nome Section -->
    <div class="space-y-2">
      <label class="label-field">Nome do Produto ou Serviço</label>
      <div class="relative group">
        <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
          <LucideTag :size="18" />
        </div>
        <input 
          v-model="form.name" 
          type="text" 
          class="input-field !pl-12 h-12 bg-slate-900/50" 
          :class="{ '!border-red-500/50': errors.name }"
          placeholder="Ex: Consultoria Técnica" 
        />
      </div>
      <p v-if="errors.name" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.name }}</p>
    </div>

    <!-- SKU & Unit Grid -->
    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-2">
        <label class="label-field">SKU / Código</label>
        <div class="relative group">
          <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
            <LucideHash :size="18" />
          </div>
          <input 
            v-model="form.sku" 
            type="text" 
            class="input-field !pl-12 h-12 bg-slate-900/50" 
            :class="{ '!border-red-500/50': errors.sku }"
            placeholder="SERV-001" 
          />
        </div>
        <p v-if="errors.sku" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.sku }}</p>
      </div>
      <div class="space-y-2">
        <label class="label-field">Unidade</label>
        <div class="relative group">
          <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
            <LucideBoxes :size="18" />
          </div>
          <select v-model="form.unit" class="input-field !pl-12 h-12 bg-slate-900/50 appearance-none">
            <option v-for="opt in unitOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
          <LucideChevronDown :size="16" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
        </div>
      </div>
    </div>

    <!-- Price Section -->
    <div class="space-y-2">
      <label class="label-field">Preço Unitário (AOA)</label>
      <div class="relative group">
        <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors">
          <LucideCoins :size="18" />
        </div>
        <input 
          v-model.number="form.price" 
          type="number" 
          step="0.01" 
          class="input-field !pl-12 h-12 bg-slate-900/50 font-mono text-emerald-400" 
          :class="{ '!border-red-500/50': errors.price }"
          placeholder="0.00" 
        />
      </div>
      <p v-if="errors.price" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.price }}</p>
    </div>

    <!-- Tax Config Area -->
    <div class="p-6 rounded-2xl bg-indigo-500/[0.02] border border-indigo-500/10 space-y-6">
      <h3 class="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
        <LucideShieldCheck :size="14" />
        Configuração Fiscal (AGT)
      </h3>
      
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="label-field !text-slate-600">Taxa IVA (%)</label>
          <div class="relative group">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
              <LucideLayers :size="16" />
            </div>
            <select v-model.number="form.vat_rate" class="input-field !pl-11 h-11 bg-slate-900/50 appearance-none">
              <option :value="14">14% (Geral)</option>
              <option :value="7">7% (Simplificado)</option>
              <option :value="5">5% (Cesta Básica)</option>
              <option :value="0">0% (Isento)</option>
            </select>
            <LucideChevronDown :size="14" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
          </div>
        </div>
        <div class="space-y-2">
          <label class="label-field !text-slate-600">Código Motivo</label>
          <div class="relative group">
            <select v-model="form.vat_code" class="input-field h-11 bg-slate-900/50 appearance-none">
              <option value="NOR">Normal (Liquidado)</option>
              <option value="ISE">Isento (M00)</option>
              <option value="OUT">Outros</option>
            </select>
            <LucideChevronDown :size="14" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
          </div>
        </div>
      </div>
    </div>

    <!-- Stock Management Area -->
    <div v-if="form.type === 'P'" class="p-6 rounded-2xl bg-emerald-500/[0.02] border border-emerald-500/10 space-y-6">
      <div class="flex items-center justify-between">
        <h3 class="text-[10px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
          <LucideBoxes :size="14" />
          Gestão de Inventário
        </h3>
        <label class="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" v-model="form.track_stock" class="sr-only peer">
          <div class="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-white"></div>
          <span class="ms-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ativar Rastreio</span>
        </label>
      </div>
      
      <div v-if="form.track_stock" class="grid grid-cols-2 gap-4 animate-slide-up">
        <div class="space-y-2">
          <label class="label-field !text-slate-600">Qtd. em Stock</label>
          <div class="relative group">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-400 transition-colors">
              <LucideBoxes :size="16" />
            </div>
            <input 
              v-model.number="form.stock_quantity" 
              type="number" 
              class="input-field !pl-11 h-11 bg-slate-900/50" 
              :class="{ '!border-red-500/50': errors.stock_quantity }"
              placeholder="0"
            />
          </div>
          <p v-if="errors.stock_quantity" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.stock_quantity }}</p>
        </div>
        <div class="space-y-2">
          <label class="label-field !text-slate-600">Nível Alerta Mín.</label>
          <div class="relative group">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-red-400 transition-colors">
              <LucideShieldCheck :size="16" />
            </div>
            <input 
              v-model.number="form.min_stock_level" 
              type="number" 
              class="input-field !pl-11 h-11 bg-slate-900/50" 
              :class="{ '!border-red-500/50': errors.min_stock_level }"
              placeholder="5"
            />
          </div>
          <p v-if="errors.min_stock_level" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.min_stock_level }}</p>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="pt-6 flex gap-3">
      <button 
        type="button" 
        @click="$emit('cancel')" 
        class="btn btn-secondary flex-1 h-12 border-white/5"
        :disabled="loading"
      >
        Cancelar
      </button>
      <button 
        type="submit" 
        class="btn btn-primary flex-1 h-12 shadow-xl shadow-indigo-500/20"
        :disabled="loading"
      >
        <LucideLoader2 v-if="loading" :size="18" class="animate-spin" />
        <template v-else>
          <LucideCheckCircle2 :size="18" />
          <span class="text-xs font-black uppercase tracking-widest">
            {{ product?.id ? 'Atualizar' : 'Salvar Item' }}
          </span>
        </template>
      </button>
    </div>
  </form>
</template>
