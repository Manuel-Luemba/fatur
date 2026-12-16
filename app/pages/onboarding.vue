<template>
  <div class="min-h-screen bg-[var(--bg-surface)] flex items-center justify-center p-6 transition-colors duration-300">
    <div class="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.05),transparent)] pointer-events-none"></div>
    
    <div class="max-w-md w-full space-y-10 animate-slide-up relative">
      <!-- Logout / Back Button -->
      <button @click="logout" class="absolute -top-12 left-0 md:-left-12 flex items-center gap-2 text-slate-500 hover:text-red-400 transition-colors text-[10px] font-black uppercase tracking-widest group">
        <LucideLogOut :size="14" class="group-hover:-translate-x-1 transition-transform" />
        Sair / Cancelar
      </button>

      <!-- Logo & Welcome -->
      <div class="text-center space-y-4">
        <div class="mx-auto w-16 h-16 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/30">
          <LucideZap :size="32" />
        </div>
        <div class="space-y-1">
          <h1 class="text-3xl font-black text-[var(--text-main)] italic tracking-tight uppercase">Bem-vindo ao <span class="text-indigo-400">Fatur</span></h1>
          <p class="text-slate-500 font-medium text-sm">Configure a sua empresa para começar a faturar legalmente.</p>
        </div>
      </div>

      <!-- Step Indicator -->
      <div class="flex items-center justify-center gap-2">
        <div v-for="s in 3" :key="s" :class="[
          'h-1 rounded-full transition-all duration-500',
          step === s ? 'w-8 bg-indigo-500 shadow-lg shadow-indigo-500/20' : 'w-4 bg-white/5'
        ]"></div>
      </div>

      <!-- Onboarding Card -->
      <main class="card p-8 bg-[var(--bg-deep)]/60 backdrop-blur-xl border-white/5 shadow-2xl">
        <div v-if="step === 1" class="space-y-6">
          <h2 class="text-xs font-black text-indigo-400 uppercase tracking-widest mb-6">Identidade da Organização</h2>
          
          <div class="space-y-4">
            <!-- Logo Upload -->
            <div class="flex items-center gap-6 p-4 rounded-2xl bg-white/[0.02] border border-white/5 group hover:border-indigo-500/20 transition-all">
              <div class="relative w-20 h-20 rounded-xl bg-[var(--bg-surface)] border-2 border-dashed border-white/10 flex items-center justify-center overflow-hidden shrink-0 group-hover:border-indigo-500/30 transition-all">
                <img v-if="form.logo_url" :src="form.logo_url" class="w-full h-full object-contain">
                <LucideCamera v-else :size="24" class="text-slate-700" />
                <input 
                  type="file" 
                  accept="image/*" 
                  @change="onLogoSelect" 
                  class="absolute inset-0 opacity-0 cursor-pointer"
                >
                <div v-if="uploadingLogo" class="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <LucideLoader2 :size="16" class="animate-spin text-indigo-400" />
                </div>
              </div>
              <div class="space-y-1">
                <p class="text-xs font-bold text-[var(--text-main)]">Logótipo da Empresa</p>
                <p class="text-[10px] text-slate-600 font-medium leading-relaxed">Carregue um ficheiro PNG ou JPG (máx 2MB). Este logo aparecerá em todas as faturas.</p>
              </div>
            </div>

            <div class="space-y-2">
              <label class="label-field text-slate-400">Nome Comercial / Firma</label>
              <div class="relative group">
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <LucideBuilding :size="18" />
                </div>
                <input v-model="form.name" type="text" class="input-field h-12 !pl-12 bg-[var(--bg-deep)]" placeholder="Ex: Manuel Luemba Solutions Lda">
              </div>
            </div>
            
            <div class="space-y-2">
              <label class="label-field text-slate-400">NIF (Contribuinte de Angola)</label>
              <div class="relative group">
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <LucideHash :size="18" />
                </div>
                <input v-model="form.nif" type="text" @blur="validateNIF" class="input-field h-12 !pl-12 bg-[var(--bg-deep)]" placeholder="XXXXXXXXX">
              </div>
              <p v-if="nifError" class="text-[10px] text-red-400 italic">{{ nifError }}</p>
            </div>
          </div>

          <button @click="nextStep" :disabled="!form.name || !form.nif" class="btn btn-primary w-full h-12 mt-4 shadow-xl shadow-indigo-500/10">
            <span class="text-xs font-black uppercase tracking-widest">Próximo Passo</span>
            <LucideArrowRight :size="16" />
          </button>
        </div>

        <div v-else-if="step === 2" class="space-y-6">
          <h2 class="text-xs font-black text-indigo-400 uppercase tracking-widest mb-6">Dados de Localização</h2>
          
          <div class="space-y-4">
            <div class="space-y-2">
              <label class="label-field text-slate-400">Sede Social / Morada</label>
              <div class="relative group">
                <div class="absolute left-4 top-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <LucideMapPin :size="18" />
                </div>
                <textarea v-model="form.address" rows="3" class="input-field !pl-12 py-4 bg-[var(--bg-deep)] resize-none leading-relaxed" placeholder="Rua, Bairro, Província..."></textarea>
              </div>
            </div>
            
            <div class="space-y-2">
              <label class="label-field text-slate-400">Email de Faturação</label>
              <div class="relative group">
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                  <LucideMail :size="18" />
                </div>
                <input v-model="form.email" type="email" class="input-field h-12 !pl-12 bg-[var(--bg-deep)]" placeholder="financeiro@empresa.co.ao">
              </div>
            </div>
          </div>

          <div class="flex gap-3 mt-4">
            <button @click="step = 1" class="btn btn-secondary flex-1 h-12 border-white/5">Voltar</button>
            <button @click="step = 3" :disabled="!form.address || !form.email" class="btn btn-primary flex-1 h-12 shadow-xl shadow-indigo-500/10">
              <span class="text-xs font-black uppercase tracking-widest">Próximo Passo</span>
              <LucideArrowRight :size="16" />
            </button>
          </div>
        </div>

        <div v-else-if="step === 3" class="space-y-6">
          <h2 class="text-xs font-black text-indigo-400 uppercase tracking-widest mb-6">Contas Bancárias (IBAN)</h2>
          
          <div class="space-y-4">
            <div v-for="(acc, idx) in bankAccounts" :key="idx" class="p-4 rounded-2xl bg-white/[0.02] border border-white/5 relative group flex items-center justify-between">
              <div>
                <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">{{ acc.bank_name }}</p>
                <p class="text-xs font-mono text-white mt-1">{{ acc.iban }}</p>
              </div>
              <button @click="removeAccount(idx)" class="p-2 text-slate-700 hover:text-red-400 transition-colors">
                <LucideX :size="14" />
              </button>
            </div>

            <div class="space-y-3 p-4 rounded-2xl border border-dashed border-white/10 bg-white/[0.01]">
              <input v-model="newBank.bank_name" placeholder="Nome do Banco (Ex: BFA, BAI)" class="input-field h-9 text-xs">
              <input v-model="newBank.iban" placeholder="IBAN (AO06...)" class="input-field h-9 text-xs">
              <button @click="addAccount" class="btn btn-secondary w-full h-9 text-[10px] font-black uppercase tracking-widest">Adicionar Conta</button>
            </div>
          </div>

          <div class="flex gap-3 mt-4">
            <button @click="step = 2" class="btn btn-secondary flex-1 h-12 border-white/5">Voltar</button>
            <button @click="completeOnboarding" :disabled="completing" class="btn btn-primary flex-1 h-12 shadow-xl shadow-indigo-500/10">
              <LucideLoader2 v-if="completing" :size="16" class="animate-spin" />
              <span v-else class="text-xs font-black uppercase tracking-widest">Finalizar Setup</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from '#app'
import { useTenantStore } from '~/stores/tenant'
import { 
  LucideZap, 
  LucideArrowRight, 
  LucideLoader2, 
  LucideCamera, 
  LucideBuilding, 
  LucideHash, 
  LucideMapPin, 
  LucideMail,
  LucideX,
  LucideLogOut
} from 'lucide-vue-next'

definePageMeta({
  layout: false
})

const tenantStore = useTenantStore()
const router = useRouter()
const client = useSupabaseClient()

const step = ref(1)
const completing = ref(false)
const nifError = ref('')

const logout = async () => {
  await client.auth.signOut()
  router.push('/')
}

const form = reactive({
  name: '',
  nif: '',
  address: '',
  email: '',
  logo_url: '',
  is_onboarded: true
})

const bankAccounts = ref<any[]>([])
const newBank = reactive({ bank_name: '', iban: '', is_default: false })

const addAccount = () => {
  if (newBank.bank_name && newBank.iban) {
    bankAccounts.value.push({ ...newBank })
    newBank.bank_name = ''
    newBank.iban = ''
  }
}

const removeAccount = (idx: number) => {
  bankAccounts.value.splice(idx, 1)
}

const uploadingLogo = ref(false)

const onLogoSelect = async (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    uploadingLogo.value = true
    try {
      const url = await tenantStore.uploadLogo(target.files[0])
      form.logo_url = url
    } catch (err) {
      console.error('Logo upload failed:', err)
      alert('Falha ao carregar logo.')
    } finally {
      uploadingLogo.value = false
    }
  }
}

const validateNIF = () => {
  if (form.nif && form.nif.length !== 9) {
    nifError.value = 'O NIF em Angola deve ter 9 caracteres.'
  } else {
    nifError.value = ''
  }
}

const nextStep = () => {
  validateNIF()
  if (!nifError.value) step.value = 2
}

const completeOnboarding = async () => {
  completing.value = true
  try {
    const company = await tenantStore.updateTenant(form)
    
    // Guardar contas bancárias
    for (const acc of bankAccounts.value) {
      await tenantStore.addBankAccount(acc)
    }
    
    router.push('/dashboard')
  } catch (error) {
    console.error('Falha no onboarding:', error)
    alert('Ocorreu um erro ao registar a sua empresa.')
  } finally {
    completing.value = false
  }
}
</script>
