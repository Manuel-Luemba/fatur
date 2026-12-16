<template>
  <div class="px-8 py-10 max-w-[1100px] mx-auto space-y-10 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Definições do Sistema" 
      accent="Workspace"
      subtitle="Configurações Globais & Identidade"
      :icon="LucideSettings"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Gira o perfil da sua organização, dados fiscais, contas bancárias e módulos ativos.
        </p>
      </template>
      <template #actions>
        <button @click="saveSettings" :disabled="saving" class="btn btn-primary h-10 px-8 shadow-glow">
          <LucideSave :size="16" v-if="!saving" />
          <LucideLoader2 :size="16" class="animate-spin" v-else />
          <span class="text-xs uppercase font-black">Guardar Tudo</span>
        </button>
      </template>
    </UIHeader>

    <div class="grid grid-cols-1 md:grid-cols-4 gap-10">
      <!-- Sidebar Navigation for Settings -->
      <aside class="space-y-2">
        <button 
          v-for="tab in settingsTabs" 
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border',
            activeTab === tab.id 
              ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-glow' 
              : 'text-slate-500 border-transparent hover:bg-white/5'
          ]"
        >
          <component :is="tab.icon" :size="14" />
          {{ tab.label }}
        </button>

        <div class="pt-6 mt-6 border-t border-white/5">
           <NuxtLink to="/settings/team" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-white/5 border border-transparent">
              <LucideUsers :size="14" />
              Equipa & Acessos
           </NuxtLink>
           <NuxtLink to="/settings/import" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-white/5 border border-transparent">
              <LucideDatabase :size="14" />
              Importar Dados
           </NuxtLink>
        </div>
      </aside>

      <!-- Main Form Area -->
      <div class="md:col-span-3 space-y-8 pb-32">
        <!-- Section: Profile -->
        <section v-if="activeTab === 'profile'" class="space-y-8">
          <UICard padding="lg" class="space-y-8">
            <div class="flex items-center gap-6 pb-8 border-b border-white/5">
              <div class="relative w-28 h-28 rounded-2xl bg-slate-950/50 border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-slate-600 hover:border-indigo-500/50 hover:text-indigo-400 cursor-pointer transition-all overflow-hidden group shadow-premium">
                <img v-if="form.logo_url" :src="form.logo_url" class="w-full h-full object-contain p-2">
                <LucideUpload v-else :size="24" />
                <span v-if="!form.logo_url" class="text-[9px] font-black uppercase mt-2">Logo</span>
                
                <input 
                  type="file" 
                  accept="image/*" 
                  @change="onLogoSelect" 
                  class="absolute inset-0 opacity-0 cursor-pointer"
                >
                
                <div v-if="uploadingLogo" class="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                  <LucideLoader2 :size="16" class="animate-spin text-indigo-400" />
                </div>
              </div>
              <div class="space-y-1">
                <h4 class="text-sm font-black text-[var(--text-main)] uppercase tracking-widest">Logótipo Oficial</h4>
                <p class="text-xs text-slate-500 italic max-w-[200px]">Formatos aceites: PNG, JPG. Recomenda-se fundo transparente.</p>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-8 pt-4">
              <div class="space-y-2">
                <label class="label-field">Nome Oficial / Firma</label>
                <div class="relative group">
                  <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                    <LucideBuilding :size="18" />
                  </div>
                  <input v-model="form.name" type="text" class="input-field !pl-12" placeholder="Ex: TecnoSoluções Angola Lda">
                </div>
              </div>
              <div class="grid grid-cols-2 gap-6">
                <div class="space-y-2">
                  <label class="label-field">NIF (Identificação Fiscal)</label>
                  <div class="relative group">
                    <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <LucideHash :size="18" />
                    </div>
                    <input v-model="form.nif" type="text" class="input-field !pl-12" placeholder="5401XXXXXX">
                  </div>
                </div>
                <div class="space-y-2">
                  <label class="label-field">Telefone de Contacto</label>
                  <div class="relative group">
                    <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                      <LucidePhone :size="18" />
                    </div>
                    <input v-model="form.phone" type="text" class="input-field !pl-12" placeholder="+244 ...">
                  </div>
                </div>
              </div>
              <div class="space-y-2">
                <label class="label-field">Endereço Comercial</label>
                <div class="relative group">
                  <div class="absolute left-4 top-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors">
                    <LucideMapPin :size="18" />
                  </div>
                  <textarea v-model="form.address" rows="3" class="input-field !pl-12 py-4 resize-none leading-relaxed" placeholder="Rua, Bairro, Província..."></textarea>
                </div>
              </div>
            </div>
          </UICard>
        </section>

        <!-- Section: Fiscal -->
        <section v-if="activeTab === 'fiscal'" class="space-y-6">
          <UICard padding="lg" class="space-y-6">
            <div class="space-y-1">
               <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em] flex items-center gap-2">
                <LucideShieldCheck :size="14" class="text-emerald-400" />
                Configurações AGT
              </h3>
              <p class="text-[10px] text-slate-500">Dados de conformidade legal para o mercado angolano.</p>
            </div>
            
            <div class="space-y-6 pt-4">
               <div class="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex gap-4 shadow-glow">
                  <LucideInfo :size="18" class="text-emerald-400 shrink-0" />
                  <p class="text-xs text-slate-500 leading-relaxed italic">
                    Este software está em fase de certificação. O número provisório é usado apenas para fins de teste.
                  </p>
               </div>
               <div class="grid grid-cols-2 gap-6">
                 <div class="space-y-2">
                    <label class="label-field">Nº de Certificação</label>
                    <input :value="form.agt_cert_number" type="text" class="input-field bg-white/5 border-white/10 opacity-50" readonly>
                 </div>
                 <div class="space-y-2">
                    <label class="label-field">Regime de IVA</label>
                    <select class="input-field bg-white/5">
                       <option value="exclusao">Regime de Exclusão</option>
                       <option value="simplificado">Regime Simplificado</option>
                       <option value="geral">Regime Geral</option>
                    </select>
                 </div>
               </div>
            </div>
          </UICard>
        </section>

        <!-- Section: Bank Accounts -->
        <section v-if="activeTab === 'banks'" class="space-y-6">
          <div class="flex items-center justify-between">
            <div class="space-y-1">
              <h3 class="text-sm font-black text-white uppercase tracking-widest">Contas Bancárias</h3>
              <p class="text-[10px] text-slate-500 uppercase font-black">Configure os canais de recebimento e tesouraria</p>
            </div>
            <button @click="showBankForm = true" class="btn btn-secondary h-9 px-4">
              <LucidePlus :size="14" />
              <span class="text-xs">Nova Conta</span>
            </button>
          </div>

          <div class="grid grid-cols-1 gap-4">
            <div v-for="bank in tenantStore.bankAccounts" :key="bank.id" class="p-4 rounded-2xl bg-[var(--bg-deep)]/40 border border-white/5 flex items-center justify-between group hover:border-indigo-500/30 transition-all">
               <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
                     <LucideLandmark :size="18" />
                  </div>
                  <div>
                    <p class="text-xs font-bold text-white">{{ bank.bank_name }}</p>
                    <p class="text-[10px] text-slate-500 font-mono">{{ bank.account_number }}</p>
                  </div>
                  <UIBadge v-if="bank.is_default" variant="indigo" size="xs" class="ml-2">PADRÃO</UIBadge>
               </div>
               <div class="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button v-if="!bank.is_default" @click="setDefaultBank(bank.id)" class="text-[9px] font-black text-indigo-400 hover:text-indigo-300 uppercase px-2">Definir Padrão</button>
                  <button @click="deleteBank(bank.id)" class="p-2 text-slate-600 hover:text-rose-400 transition-colors">
                    <LucideTrash2 :size="14" />
                  </button>
               </div>
            </div>
            
            <div v-if="tenantStore.bankAccounts.length === 0" class="py-12 text-center border-2 border-dashed border-white/5 rounded-3xl">
               <p class="text-xs text-slate-600 font-medium italic">Nenhuma conta configurada.</p>
            </div>
          </div>

          <!-- Bank Form Placeholder/Modal -->
          <div v-if="showBankForm" class="p-6 rounded-3xl bg-white/[0.02] border border-indigo-500/20 space-y-6 animate-scale-in">
             <div class="grid grid-cols-2 gap-6">
                <div class="space-y-2">
                   <label class="label-field">Nome do Banco</label>
                   <input v-model="newBank.bank_name" type="text" class="input-field" placeholder="Ex: BAI, BFA...">
                </div>
                <div class="space-y-2">
                   <label class="label-field">Nº de Conta</label>
                   <input v-model="newBank.account_number" type="text" class="input-field" placeholder="0000.0000...">
                </div>
             </div>
             <div class="flex justify-end gap-3">
                <button @click="showBankForm = false" class="text-xs font-bold text-slate-500 px-4">Cancelar</button>
                <button @click="addBank" class="btn btn-primary h-9 px-6 text-xs">Adicionar Conta</button>
             </div>
          </div>
        </section>

        <!-- Section: Modules -->
        <section v-if="activeTab === 'modules'" class="space-y-6">
          <div class="space-y-1">
            <h3 class="text-sm font-black text-white uppercase tracking-widest">Módulos do Sistema</h3>
            <p class="text-[10px] text-slate-500 uppercase font-black">Configure as preferências de visibilidade dos seus módulos ativos</p>
          </div>

          <div class="grid grid-cols-1 gap-4">
            <div v-for="(active, mod) in form.modules" :key="mod" class="p-5 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:border-white/10" :class="{'opacity-60 grayscale-[0.5]': isLocked(mod)}">
               <div class="flex items-center gap-4">
                  <div class="w-10 h-10 rounded-xl flex items-center justify-center" :class="active && !isLocked(mod) ? 'bg-indigo-500/10 text-indigo-400' : 'bg-white/5 text-slate-600'">
                     <LucideZap :size="18" v-if="!isLocked(mod)" />
                     <LucideLock :size="18" v-else class="text-slate-500" />
                  </div>
                  <div>
                    <p class="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                      {{ mod }}
                      <UIBadge v-if="isLocked(mod)" variant="warning" size="xs" class="!text-[8px] !font-black !px-1.5 !py-0.5">Upgrade</UIBadge>
                    </p>
                    <p class="text-[10px] text-slate-500">
                      {{ isLocked(mod) ? 'Não incluído no seu plano atual' : (active ? 'Módulo ativo e visível' : 'Módulo ocultado') }}
                    </p>
                  </div>
               </div>
               <button 
                 @click="toggleModule(mod)"
                 :disabled="isLocked(mod)"
                 :class="[
                   'w-12 h-6 rounded-full transition-all relative',
                   active && !isLocked(mod) ? 'bg-indigo-500' : 'bg-slate-800',
                   isLocked(mod) ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                 ]"
               >
                 <div :class="['absolute top-1 w-4 h-4 rounded-full bg-white transition-all', active && !isLocked(mod) ? 'right-1' : 'left-1']"></div>
               </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideSettings, 
  LucideBuilding, 
  LucideShieldCheck, 
  LucideCreditCard, 
  LucidePalette,
  LucideSave,
  LucideLoader2,
  LucideUpload,
  LucideInfo,
  LucideLandmark,
  LucidePlus,
  LucideTrash2,
  LucideUsers,
  LucideDatabase,
  LucideZap,
  LucideHash,
  LucidePhone,
  LucideMapPin,
  LucideLock
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'

const tenantStore = useTenantStore()
const saving = ref(false)
const activeTab = ref('profile')

const settingsTabs = [
  { id: 'profile', label: 'Empresa', icon: LucideBuilding },
  { id: 'fiscal', label: 'Fiscalidade', icon: LucideShieldCheck },
  { id: 'banks', label: 'Contas Bancárias', icon: LucideLandmark },
  { id: 'modules', label: 'Módulos', icon: LucideZap },
  { id: 'design', label: 'Aparência', icon: LucidePalette },
]

const form = reactive({
  id: '',
  name: '',
  nif: '',
  address: '',
  phone: '',
  email: '',
  logo_url: '',
  agt_cert_number: '204/AGT/2026',
  modules: {} as any
})

const showBankForm = ref(false)
const newBank = reactive({
  bank_name: '',
  account_number: '',
  iban: '',
  is_default: false
})

const isLocked = (moduleName: string) => {
  // Se a empresa não tiver plan_modules definido, assumimos que tudo é permitido (legado)
  if (!tenantStore.currentTenant?.plan_modules) return false
  return tenantStore.currentTenant.plan_modules[moduleName] === false
}

const toggleModule = (moduleName: string) => {
  if (isLocked(moduleName)) return
  form.modules[moduleName] = !form.modules[moduleName]
}

const onLogoSelect = async (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files && target.files[0]) {
    uploadingLogo.value = true
    try {
      const url = await tenantStore.uploadLogo(target.files[0])
      form.logo_url = url
    } catch (err) {
      console.error('Logo upload failed:', err)
    } finally {
      uploadingLogo.value = false
    }
  }
}

onMounted(async () => {
  await tenantStore.fetchTenant()
  if (tenantStore.currentTenant) {
    Object.assign(form, tenantStore.currentTenant)
    // Fallback if modules is empty
    if (!form.modules || Object.keys(form.modules).length === 0) {
      form.modules = {
        dashboard: true,
        invoices: true,
        inventory: true,
        hr: true,
        treasury: true,
        reports: true,
        expenses: true
      }
    }
  }
})

const saveSettings = async () => {
  saving.value = true
  try {
    await tenantStore.updateTenant(form)
    alert('Definições guardadas com sucesso!')
  } catch (e) {
    alert('Erro ao guardar definições.')
  } finally {
    saving.value = false
  }
}

const addBank = async () => {
  try {
    await tenantStore.addBankAccount({ ...newBank })
    showBankForm.value = false
    newBank.bank_name = ''
    newBank.account_number = ''
    alert('Conta bancária adicionada!')
  } catch (e) {
    alert('Erro ao adicionar conta.')
  }
}

const deleteBank = async (id: string) => {
  if (confirm('Deseja remover esta conta bancária?')) {
    await tenantStore.deleteBankAccount(id)
  }
}

const setDefaultBank = async (id: string) => {
  try {
    await tenantStore.setBankAsDefault(id)
  } catch (e) {
    alert('Erro ao definir conta padrão.')
  }
}
</script>

<style scoped>
.label-field { @apply text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block; }
</style>
