<template>
  <div class="px-8 py-10 max-w-4xl mx-auto animate-slide-up">
    <UIHeader 
      title="Registar Gasto" 
      accent="Novo"
      subtitle="Controlo Financeiro"
      :icon="LucideWallet"
    />

    <UICard padding="xl" class="mt-8 bg-[var(--bg-deep)]/40 border-white/5">
      <form @submit.prevent="handleSubmit" class="space-y-8">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Descrição -->
          <div class="md:col-span-2 space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Descrição da Despesa</label>
            <input 
              v-model="form.description"
              type="text" 
              placeholder="Ex: Aluguer do Escritório - Maio"
              class="input-field h-12 text-lg"
              :class="{ 'border-red-500/50': errors.description }"
            >
            <p v-if="errors.description" class="text-[10px] text-red-400 font-bold uppercase tracking-wider">{{ errors.description }}</p>
          </div>

          <!-- Categoria -->
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Categoria</label>
            <select 
              v-model="form.category" 
              class="input-field h-12"
              :class="{ 'border-red-500/50': errors.category }"
            >
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <p v-if="errors.category" class="text-[10px] text-red-400 font-bold uppercase tracking-wider">{{ errors.category }}</p>
          </div>

          <!-- Montante -->
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Montante (AOA)</label>
            <div class="relative">
              <input 
                v-model="form.amount"
                type="number" 
                step="0.01"
                class="input-field h-12 pl-12 text-xl font-black text-emerald-400"
                :class="{ 'border-red-500/50': errors.amount }"
              >
              <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold text-xs">AOA</div>
            </div>
            <p v-if="errors.amount" class="text-[10px] text-red-400 font-bold uppercase tracking-wider">{{ errors.amount }}</p>
          </div>

          <!-- Fornecedor -->
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Fornecedor</label>
            <input 
              v-model="form.supplier_name"
              type="text" 
              placeholder="Nome da empresa ou pessoa"
              class="input-field h-12"
              :class="{ 'border-red-500/50': errors.supplier_name }"
            >
            <p v-if="errors.supplier_name" class="text-[10px] text-red-400 font-bold uppercase tracking-wider">{{ errors.supplier_name }}</p>
          </div>

          <!-- Data -->
          <div class="space-y-2">
            <label class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Data do Gasto</label>
            <input 
              v-model="form.date"
              type="date" 
              class="input-field h-12"
              :class="{ 'border-red-500/50': errors.date }"
            >
            <p v-if="errors.date" class="text-[10px] text-red-400 font-bold uppercase tracking-wider">{{ errors.date }}</p>
          </div>
        </div>

        <!-- Rodapé do Formulário -->
        <div class="pt-8 border-t border-white/5 flex items-center justify-between">
          <NuxtLink to="/expenses" class="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors">
            Cancelar
          </NuxtLink>
          <button 
            type="submit" 
            :disabled="loading"
            class="btn btn-primary h-12 px-10 shadow-glow"
          >
            <LucideSave v-if="!loading" :size="18" />
            <span v-else class="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-2"></span>
            <span class="text-xs font-black uppercase tracking-[0.2em]">{{ loading ? 'A guardar...' : 'Confirmar Registo' }}</span>
          </button>
        </div>
      </form>
    </UICard>
  </div>
</template>

<script setup lang="ts">
import { LucideWallet, LucideSave } from 'lucide-vue-next'
import { z } from 'zod'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'

const expenseStore = useExpenseStore()
const router = useRouter()
const loading = ref(false)
const errors = ref<Record<string, string>>({})

const categories = [
  'Stock / Mercadoria',
  'Renda / Instalações',
  'Salários / Pessoal',
  'Eletricidade / Água',
  'Marketing / Publicidade',
  'Impostos / Taxas',
  'Equipamento / TI',
  'Logística / Transportes',
  'Diversos'
]

// Esquema de Validação Zod
const expenseSchema = z.object({
  description: z.string().min(3, 'Descrição muito curta (mín. 3 caracteres)'),
  category: z.string().min(1, 'Selecione uma categoria'),
  amount: z.number().positive('O montante deve ser superior a zero'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  supplier_name: z.string().optional(),
  status: z.enum(['paid', 'pending'])
})

const form = reactive({
  description: '',
  category: 'Diversos',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  supplier_name: '',
  status: 'paid' as const
})

const handleSubmit = async () => {
  errors.value = {}
  
  // Validar com Zod
  const validation = expenseSchema.safeParse({
    ...form,
    amount: Number(form.amount)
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
    await expenseStore.addExpense(validation.data)
    router.push('/expenses')
  } catch (e: any) {
    alert(`Erro ao guardar: ${e.message}`)
  } finally {
    loading.value = false
  }
}

definePageMeta({
  middleware: 'onboarding'
})
</script>
