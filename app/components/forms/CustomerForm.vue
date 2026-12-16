<script setup lang="ts">
import { ref, watch, reactive } from 'vue'
import { z } from 'zod'
import { useCustomerStore } from '~/stores/customers'
import { 
  LucideUser, 
  LucideHash, 
  LucidePhone, 
  LucideMail, 
  LucideMapPin, 
  LucideLoader2,
  LucideCheckCircle2,
  LucideAlertTriangle,
  LucideCheck,
  LucideShieldCheck
} from 'lucide-vue-next'

const props = defineProps<{
  customer?: any
}>()

const emit = defineEmits(['saved', 'cancel'])

const customerStore = useCustomerStore()
const loading = ref(false)
const nifStatus = ref<'idle' | 'validating' | 'valid' | 'exists' | 'invalid'>('idle')
const existingCustomer = ref<any>(null)
const errors = ref<Record<string, string>>({})

const customerSchema = z.object({
  name: z.string().min(3, 'Nome muito curto (mín. 3 caracteres)'),
  nif: z.string().regex(/^\d{9,10}$/, 'NIF deve ter 9 ou 10 dígitos'),
  address: z.string().min(5, 'Endereço deve ser mais detalhado'),
  email: z.string().email('E-mail inválido').or(z.literal('')),
  phone: z.string().optional(),
  credit_limit: z.number().min(0, 'O limite de crédito não pode ser negativo'),
  block_on_overdue: z.boolean()
})

const form = reactive({
  name: props.customer?.name || '',
  nif: props.customer?.nif || '999999999',
  address: props.customer?.address || '',
  email: props.customer?.email || '',
  phone: props.customer?.phone || '',
  credit_limit: props.customer?.credit_limit || 0,
  block_on_overdue: props.customer?.block_on_overdue || false
})

const validateNIF = async () => {
  const nif = form.nif.trim()
  if (!nif || nif === '999999999') {
    nifStatus.value = 'idle'
    return
  }
  
  if (!/^\d{9,10}$/.test(nif)) {
    nifStatus.value = 'invalid'
    return
  }

  nifStatus.value = 'validating'
  await new Promise(r => setTimeout(r, 600))
  
  const match = customerStore.customers.find(c => c.nif === nif)
  if (match && match.id !== props.customer?.id) {
    nifStatus.value = 'exists'
    existingCustomer.value = match
  } else {
    nifStatus.value = 'valid'
  }
}

watch(() => form.nif, () => {
  if (nifStatus.value !== 'idle') nifStatus.value = 'idle'
})

const handleSubmit = async () => {
  errors.value = {}
  
  const validation = customerSchema.safeParse({
    ...form,
    credit_limit: Number(form.credit_limit)
  })

  if (!validation.success) {
    validation.error.errors.forEach(err => {
      if (err.path[0]) {
        errors.value[err.path[0] as string] = err.message
      }
    })
    return
  }

  if (nifStatus.value === 'invalid' || nifStatus.value === 'exists') return
  
  loading.value = true
  try {
    if (props.customer?.id) {
       await customerStore.updateCustomer(props.customer.id, validation.data)
    } else {
       await customerStore.addCustomer(validation.data)
    }
    emit('saved')
  } catch (error) {
    console.error('Erro ao salvar cliente:', error)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-6 animate-slide-up">
    <!-- Nome Section -->
    <div class="space-y-2">
      <label class="label-field">Nome Completo / Denominação Social</label>
      <div class="relative group">
        <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
          <LucideUser :size="18" />
        </div>
        <input 
          v-model="form.name" 
          type="text" 
          class="input-field !pl-12 h-12 bg-slate-900/50" 
          :class="{ '!border-red-500/50': errors.name }"
          placeholder="Ex: Empresa de Exemplo Lda" 
        />
      </div>
      <p v-if="errors.name" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.name }}</p>
    </div>

    <!-- NIF & Telefone Grid -->
    <div class="grid grid-cols-2 gap-4">
      <div class="space-y-2">
        <label class="label-field">NIF (Contribuinte)</label>
        <div class="relative group">
          <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
            <LucideHash :size="18" />
          </div>
          <input 
            v-model="form.nif" 
            type="text" 
            @blur="validateNIF"
            class="input-field !pl-12 !pr-10 h-12 bg-slate-900/50" 
            :class="{ '!border-red-500/50': errors.nif || nifStatus === 'invalid' || nifStatus === 'exists' }"
            placeholder="5401234567" 
          />
          <div class="absolute right-3 top-1/2 -translate-y-1/2">
            <LucideLoader2 v-if="nifStatus === 'validating'" :size="14" class="animate-spin text-slate-600" />
            <LucideCheck v-if="nifStatus === 'valid'" :size="14" class="text-emerald-500" />
            <LucideAlertTriangle v-if="nifStatus === 'invalid' || nifStatus === 'exists'" :size="14" class="text-amber-500" />
          </div>
        </div>
        <p v-if="errors.nif || nifStatus === 'invalid'" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.nif || 'NIF Inválido (9-10 dígitos)' }}</p>
        <p v-if="nifStatus === 'exists'" class="text-[9px] text-amber-500 font-bold uppercase tracking-wider">
          Já existe um cliente com este NIF: {{ existingCustomer?.name }}
        </p>
      </div>
      <div class="space-y-2">
        <label class="label-field">Telefone</label>
        <div class="relative group">
          <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
            <LucidePhone :size="18" />
          </div>
          <input 
            v-model="form.phone" 
            type="tel" 
            class="input-field !pl-12 h-12 bg-slate-900/50" 
            :class="{ '!border-red-500/50': errors.phone }"
            placeholder="+244..." 
          />
        </div>
        <p v-if="errors.phone" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.phone }}</p>
      </div>
    </div>

    <!-- Email Section -->
    <div class="space-y-2">
      <label class="label-field">E-mail de Facturação</label>
      <div class="relative group">
        <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
          <LucideMail :size="18" />
        </div>
        <input 
          v-model="form.email" 
          type="email" 
          class="input-field !pl-12 h-12 bg-slate-900/50" 
          :class="{ '!border-red-500/50': errors.email }"
          placeholder="cliente@exemplo.com" 
        />
      </div>
      <p v-if="errors.email" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.email }}</p>
    </div>

    <!-- Address Section -->
    <div class="space-y-2">
      <label class="label-field">Endereço Fiscal</label>
      <div class="relative group">
        <div class="absolute left-4 top-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
          <LucideMapPin :size="18" />
        </div>
        <textarea 
          v-model="form.address" 
          class="input-field !pl-12 py-4 min-h-[80px] bg-slate-900/50 resize-none leading-relaxed" 
          :class="{ '!border-red-500/50': errors.address }"
          placeholder="Rua, Bairro, Província..."
        ></textarea>
      </div>
      <p v-if="errors.address" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.address }}</p>
    </div>

    <!-- Risk Management Section -->
    <div class="p-5 bg-indigo-500/[0.03] border border-indigo-500/10 rounded-2xl space-y-4">
       <div class="flex items-center gap-2 mb-2">
          <LucideShieldCheck :size="16" class="text-indigo-400" />
          <h3 class="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Gestão de Risco & Crédito</h3>
       </div>
       
       <div class="grid grid-cols-2 gap-4">
          <div class="space-y-2">
             <label class="label-field">Limite de Crédito (AOA)</label>
             <input 
               v-model="form.credit_limit" 
               type="number" 
               class="input-field h-11 bg-slate-900/50 text-xs font-bold tabular-nums" 
               :class="{ '!border-red-500/50': errors.credit_limit }"
               placeholder="0,00"
             />
             <p v-if="errors.credit_limit" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.credit_limit }}</p>
          </div>
          <div class="flex items-center gap-3 pt-6">
             <input 
               v-model="form.block_on_overdue" 
               type="checkbox" 
               id="block_overdue"
               class="w-5 h-5 rounded border-white/10 bg-slate-900 text-indigo-500 focus:ring-indigo-500/30 transition-all"
             />
             <label for="block_overdue" class="text-[10px] font-bold text-slate-400 uppercase cursor-pointer select-none">
                Bloqueio Automático
             </label>
          </div>
       </div>
       <p class="text-[9px] text-slate-500 italic leading-tight">
          O bloqueio automático impede a emissão de faturas se o cliente tiver pagamentos em atraso ou exceder o limite.
       </p>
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
        :disabled="loading || nifStatus === 'invalid' || nifStatus === 'exists'"
      >
        <LucideLoader2 v-if="loading" :size="18" class="animate-spin" />
        <template v-else>
          <LucideCheckCircle2 :size="18" />
          <span class="text-xs font-black uppercase tracking-widest">
            {{ customer?.id ? 'Atualizar' : 'Salvar Cliente' }}
          </span>
        </template>
      </button>
    </div>
  </form>
</template>
