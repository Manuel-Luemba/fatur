<template>
  <div class="space-y-6 p-1">
    <div class="space-y-4">
      <div class="space-y-2">
        <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Selecionar Conta</label>
        <select 
          v-model="form.bank_account_id" 
          class="input-field h-12 bg-[var(--bg-surface)] border-white/5 text-sm"
          :class="{ 'border-red-500/50': errors.bank_account_id }"
        >
          <option value="" disabled>Selecione uma conta...</option>
          <option v-for="bank in treasuryStore.bankAccounts" :key="bank.id" :value="bank.id">
            {{ bank.bank_name }} - {{ bank.account_number }}
          </option>
        </select>
        <p v-if="errors.bank_account_id" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.bank_account_id }}</p>
      </div>

      <div class="space-y-2">
        <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Novo Saldo (AOA)</label>
        <div class="relative">
          <LucideWallet class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" :size="16" />
          <input 
            v-model="form.amount"
            type="number" 
            placeholder="0,00"
            class="input-field pl-12 h-14 text-lg font-black tabular-nums border-indigo-500/20"
            :class="{ 'border-red-500/50': errors.amount }"
          >
        </div>
        <p v-if="errors.amount" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.amount }}</p>
        <p v-else class="text-[9px] text-slate-500 italic">O saldo atual da conta será substituído por este valor.</p>
      </div>

      <div class="space-y-2">
        <label class="text-[10px] font-black text-slate-500 uppercase tracking-widest">Motivo do Ajuste</label>
        <textarea 
          v-model="form.description"
          placeholder="Ex: Lançamento de saldo inicial, Correção de erro, etc."
          class="input-field min-h-[100px] py-3 text-sm"
          :class="{ 'border-red-500/50': errors.description }"
        ></textarea>
        <p v-if="errors.description" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.description }}</p>
      </div>
    </div>

    <div class="flex gap-3 pt-4">
      <button 
        @click="$emit('close')" 
        class="btn btn-secondary flex-1 h-12 !rounded-xl"
      >
        <span class="text-xs font-black uppercase tracking-widest">Cancelar</span>
      </button>
      <button 
        @click="handleAdjust" 
        :disabled="loading"
        class="btn btn-primary flex-[2] h-12 shadow-glow !rounded-xl"
      >
        <LucideCheck v-if="!loading" :size="16" />
        <LucideLoader2 v-else :size="16" class="animate-spin" />
        <span class="text-xs font-black uppercase tracking-widest">Confirmar Ajuste</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LucideWallet, LucideCheck, LucideLoader2 } from 'lucide-vue-next'
import { z } from 'zod'

const props = defineProps<{
  initialAccountId?: string
}>()

const emit = defineEmits(['close', 'success'])
const treasuryStore = useTreasuryStore()
const uiStore = useUIStore()
const loading = ref(false)
const errors = ref<Record<string, string>>({})

const adjustmentSchema = z.object({
  bank_account_id: z.string().min(1, 'Selecione uma conta bancária'),
  amount: z.number().min(0, 'O saldo não pode ser negativo'),
  description: z.string().min(5, 'O motivo deve ter pelo menos 5 caracteres')
})

const form = reactive({
  bank_account_id: props.initialAccountId || '',
  amount: 0,
  description: 'Ajuste de saldo inicial'
})

const handleAdjust = async () => {
  errors.value = {}
  
  const validation = adjustmentSchema.safeParse({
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
    const client = useSupabaseClient()
    
    const { error: bankError } = await client
      .from('bank_accounts')
      .update({ current_balance: validation.data.amount })
      .eq('id', validation.data.bank_account_id)
      
    if (bankError) throw bankError

    await treasuryStore.addTransaction({
      bank_account_id: validation.data.bank_account_id,
      type: 'IN',
      method: 'OTHER',
      category: 'Ajuste de Saldo',
      amount: validation.data.amount,
      description: validation.data.description,
      date: new Date().toISOString().split('T')[0]
    })

    emit('success')
    emit('close')
  } catch (err: any) {
    uiStore.showAlert('Erro de Ajuste', err.message, 'danger')
  } finally {
    loading.value = false
  }
}
</script>
