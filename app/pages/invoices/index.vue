<template>
  <div class="space-y-10 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Faturação Digital" 
      accent="Digital"
      subtitle="Arquivo Fiscal"
      :icon="LucideFileText"
    >
      <template #description>
        <p class="text-slate-400 text-sm font-medium">
          Visualize e gira as suas faturas, orçamentos e notas de crédito com certificação total.
        </p>
      </template>
      <template #actions>
        <button @click="invoiceStore.fetchInvoices()" class="btn btn-secondary">
          <LucideRotateCcw :size="14" />
          <span>Sincronizar</span>
        </button>
        <NuxtLink to="/invoices/new" class="btn btn-primary shadow-glow">
          <LucidePlus :size="16" stroke-width="3" />
          <span>Novo Documento</span>
        </NuxtLink>
      </template>
    </UIHeader>

    <!-- Stats summary - Elite -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
       <div v-for="(stat, index) in refinedStats" :key="index" class="card group hover:translate-x-1">
          <div class="flex items-center justify-between mb-4">
            <p class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{{ stat.label }}</p>
            <div class="p-2 rounded-xl bg-white/5 text-slate-400 group-hover:text-indigo-400 transition-colors">
              <component :is="stat.icon" :size="14" />
            </div>
          </div>
          <div class="text-2xl font-black text-white tracking-tighter tabular-nums">
            {{ stat.value }}
            <span v-if="stat.unit" class="text-[10px] font-black text-slate-500 ml-1 uppercase">{{ stat.unit }}</span>
          </div>
       </div>
    </div>

    <!-- Filter Bar -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div class="flex items-center gap-1.5 p-1.5 bg-slate-900/50 rounded-[20px] border border-white/5">
        <button 
          v-for="tab in tabs" 
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-300',
            activeTab === tab.id ? 'bg-indigo-600 text-white shadow-glow' : 'text-slate-400 hover:text-slate-300'
          ]"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="relative w-full md:w-80 group">
        <LucideSearch :size="16" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Pesquisar por número ou cliente..." 
          class="input-field input-with-icon py-3"
        >
      </div>
    </div>

    <!-- Elite Table -->
    <div class="modern-table-container shadow-2xl">
      <table class="modern-table">
        <thead>
          <tr>
            <th class="w-16">Tipo</th>
            <th>Documento</th>
            <th>Entidade / Cliente</th>
            <th class="text-center">Emissão</th>
            <th class="text-right">Montante</th>
            <th class="text-center">Estado</th>
            <th class="text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="inv in filteredInvoices" :key="inv.id" class="group/row">
            <td>
              <span :class="[
                'text-[9px] font-black px-2 py-1 rounded-lg border',
                inv.type === 'FT' ? 'text-indigo-400 border-indigo-500/20 bg-indigo-500/10' : 
                inv.type === 'OR' ? 'text-slate-400 border-white/10 bg-white/10' : 
                inv.type === 'RE' ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/10' :
                inv.type === 'NC' ? 'text-rose-400 border-rose-500/20 bg-rose-500/10' :
                'text-amber-400 border-amber-500/20 bg-amber-500/10'
              ]">
                {{ inv.type }}
              </span>
            </td>
            <td>
              <div class="flex flex-col">
                <span class="font-bold text-white tracking-tight italic">{{ inv.number }}</span>
                <span class="text-[9px] text-slate-500 font-mono tracking-tighter uppercase truncate max-w-[100px]">
                  {{ inv.hash?.substring(0, 8) || 'Aguardando Sync' }}
                </span>
              </div>
            </td>
            <td>
              <div class="flex items-center gap-3">
                 <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/5 flex items-center justify-center text-[10px] font-black text-slate-400 group-hover/row:scale-110 transition-transform">
                   {{ inv.customer_name.substring(0, 2).toUpperCase() }}
                 </div>
                 <span class="font-bold text-slate-300 group-hover/row:text-white transition-colors">{{ inv.customer_name }}</span>
              </div>
            </td>
            <td class="text-center text-slate-400 text-xs font-medium italic tabular-nums">{{ inv.date }}</td>
            <td class="text-right font-black text-white text-base tabular-nums">
              {{ Number(inv.total_amount).toLocaleString() }} <span class="text-[10px] text-slate-500 font-bold ml-1 uppercase">AOA</span>
            </td>
            <td class="text-center">
              <span :class="[
                'px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border',
                inv.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                inv.status === 'canceled' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              ]">
                {{ inv.status === 'pending' ? 'Pendente' : inv.status === 'canceled' ? 'Anulada' : 'Liquidada' }}
              </span>
            </td>
            <td class="text-right">
              <div class="flex gap-2 justify-end">
                  <button 
                    @click="generateInvoicePDF(inv)" 
                    class="p-2.5 bg-white/5 hover:bg-indigo-500/20 rounded-xl text-slate-400 hover:text-indigo-400 transition-all" 
                    title="Descarregar PDF"
                  >
                    <LucideFileDown :size="16" />
                  </button>

                  <div class="flex gap-2 opacity-0 group-hover/row:opacity-100 transition-all duration-300 scale-95 group-hover/row:scale-100">
                    <button 
                      v-if="inv.type === 'FT' && inv.status === 'pending'"
                      @click="handleMCX(inv)"
                      class="p-2.5 bg-orange-500/10 hover:bg-orange-500/20 rounded-xl text-orange-400" 
                      title="Gerar MCX"
                    >
                      <LucideQrCode :size="16" />
                    </button>
                    <button 
                      v-if="inv.type === 'FT' && inv.status === 'pending'"
                      @click="handleReceipt(inv)"
                      class="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl text-emerald-400" 
                      title="Liquidar"
                    >
                      <LucideCheckCircle2 :size="16" />
                    </button>
                    <button 
                      @click="shareViaWhatsApp(inv)"
                      class="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 rounded-xl text-emerald-500" 
                      title="WhatsApp"
                    >
                      <LucideMessageCircle :size="16" />
                    </button>
                    <button 
                      v-if="inv.status !== 'canceled'"
                      @click="handleVoid(inv)"
                      class="p-2.5 bg-red-500/10 hover:bg-red-500/20 rounded-xl text-red-400" 
                      title="Anular"
                    >
                      <LucideXCircle :size="16" />
                    </button>
                  </div>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      
      <div class="p-6 bg-slate-900/40 flex items-center justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest border-t border-white/5">
        <span class="flex items-center gap-2">
          <LucideActivity :size="12" class="text-indigo-500" />
          Volume: {{ filteredInvoices.length }} documentos encontrados
        </span>
        <div class="flex gap-6">
           <span class="text-slate-400">Total Acumulado: <span class="text-white font-black">{{ totalFilteredAmount.toLocaleString() }} AOA</span></span>
        </div>
      </div>
    </div>

    <!-- MCX Modal (Elite) -->
    <transition name="slide-up">
      <div v-if="showMCXModal" class="fixed inset-0 z-[100] flex items-center justify-center p-6">
        <div class="absolute inset-0 bg-black/90 backdrop-blur-md" @click="showMCXModal = false"></div>
        <div class="card w-full max-w-md bg-[#12151c] border-indigo-500/20 shadow-2xl relative animate-slide-up">
          <button @click="showMCXModal = false" class="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors">
            <LucideX :size="20" />
          </button>
          <div class="text-center space-y-8">
            <div class="w-20 h-20 bg-orange-500/10 rounded-3xl flex items-center justify-center mx-auto text-orange-400 shadow-xl shadow-orange-500/10">
              <LucideQrCode :size="40" />
            </div>
            <div class="space-y-2">
              <h3 class="text-2xl font-black text-white uppercase tracking-tighter">Referência Multicaixa</h3>
              <p class="text-sm text-slate-400">Dados válidos por 48 horas para liquidação ATM.</p>
            </div>
            
            <div class="bg-black/30 rounded-3xl p-8 space-y-6 border border-white/5 relative overflow-hidden group">
              <div class="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div class="flex justify-between items-center relative">
                <span class="text-[11px] text-slate-400 uppercase font-black tracking-widest">Entidade</span>
                <span class="text-lg text-white font-black tracking-widest">00945</span>
              </div>
              <div class="flex justify-between items-center relative">
                <span class="text-[11px] text-slate-400 uppercase font-black tracking-widest">Referência</span>
                <span class="text-xl text-orange-400 font-black tracking-[0.3em]">{{ mcxReference }}</span>
              </div>
              <div class="flex justify-between items-center relative pt-4 border-t border-white/5">
                <span class="text-[11px] text-slate-400 uppercase font-black tracking-widest">Valor</span>
                <span class="text-xl text-white font-black">{{ Number(selectedInvoice?.total_amount).toLocaleString() }} AOA</span>
              </div>
            </div>

            <button @click="copyMCX" class="btn btn-primary w-full py-4 text-xs">
              <LucideCopy :size="16" />
              <span>Copiar Dados de Pagamento</span>
            </button>
          </div>
        </div>
      </div>
    </transition>
    <!-- Global Confirmation Modal removed from here, now in layout -->
    <transition name="slide-up">
      <UIConfirmModal
        v-if="showVoidModal"
        title="Anular Documento"
        :message="`Tem certeza que deseja anular o documento ${invoiceToVoid?.number}? Esta ação não pode ser revertida.`"
        type="danger"
        confirmText="Anular Documento"
        :requireReason="true"
        @confirm="executeVoid"
        @cancel="showVoidModal = false"
      />
    </transition>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideFileText, 
  LucidePlus, 
  LucideRotateCcw, 
  LucideSearch, 
  LucideXCircle,
  LucideFileX,
  LucideFileDown,
  LucideMessageCircle,
  LucideCheckCircle2,
  LucideDollarSign,
  LucideClock,
  LucideFileCheck,
  LucideZap,
  LucideQrCode,
  LucideCopy,
  LucideX,
  LucideActivity
} from 'lucide-vue-next'

const { generateInvoicePDF } = usePDF()
const invoiceStore = useInvoiceStore()
const uiStore = useUIStore()
const searchQuery = computed({
  get: () => invoiceStore.ui.searchQuery,
  set: (val) => invoiceStore.setUI({ searchQuery: val })
})

const activeTab = computed({
  get: () => invoiceStore.ui.activeTab,
  set: (val) => invoiceStore.setUI({ activeTab: val })
})

const showMCXModal = ref(false)
const showVoidModal = ref(false)
const selectedInvoice = ref<any>(null)
const invoiceToVoid = ref<any>(null)
const mcxReference = ref('')

const handleMCX = (inv: any) => {
  selectedInvoice.value = inv
  mcxReference.value = Math.floor(Math.random() * 899999999 + 100000000).toString()
  showMCXModal.value = true
}

const copyMCX = () => {
  const text = `Entidade: 00945\nReferência: ${mcxReference.value}\nMontante: ${Number(selectedInvoice.value.total_amount).toLocaleString()} AOA`
  navigator.clipboard.writeText(text)
  alert('Dados copiados!')
}

const tabs = [
  { id: 'ALL', label: 'Tudo' },
  { id: 'FT', label: 'Faturas' },
  { id: 'RE', label: 'Recibos' },
  { id: 'OR', label: 'Propostas' },
  { id: 'NC', label: 'Retificativos' }
]

const filteredInvoices = computed(() => {
  let docs = invoiceStore.invoices
  if (activeTab.value !== 'ALL') docs = docs.filter(i => i.type === activeTab.value)
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    docs = docs.filter(i => i.number.toLowerCase().includes(q) || i.customer_name.toLowerCase().includes(q))
  }
  return docs
})

const totalFilteredAmount = computed(() => {
  return filteredInvoices.value.reduce((acc, i) => acc + Number(i.total_amount), 0)
})

const refinedStats = computed(() => [
  { label: 'Liquidez Total', value: invoiceStore.totalBilled.toLocaleString(), unit: 'AOA', icon: LucideDollarSign },
  { label: 'Exposição Risco', value: invoiceStore.pendingAmount.toLocaleString(), unit: 'AOA', icon: LucideClock },
  { label: 'Volume Fiscal', value: invoiceStore.invoiceCount.toString(), unit: 'Docs', icon: LucideFileCheck },
  { label: 'Saúde Cobrança', value: '85%', unit: '%', icon: LucideZap },
])

const handleReceipt = async (inv: any) => {
  uiStore.showConfirm(
    'Confirmar Recebimento',
    `Deseja confirmar o recebimento da fatura ${inv.number}?`,
    async () => {
      try {
        await invoiceStore.createReceipt(inv)
        uiStore.showAlert('Sucesso', 'Recibo gerado com sucesso!', 'success')
      } catch (e: any) {
        uiStore.showAlert('Erro', e.message, 'danger')
      }
    }
  )
}

const handleVoid = (inv: any) => {
  invoiceToVoid.value = inv
  showVoidModal.value = true
}

const executeVoid = async (reason?: string) => {
  if (!reason || reason.length < 5 || !invoiceToVoid.value) return
  showVoidModal.value = false
  try {
    await invoiceStore.voidInvoice(invoiceToVoid.value, reason)
    uiStore.showAlert('Anulada', 'Documento anulado com sucesso.', 'success')
  } catch (e: any) {
    uiStore.showAlert('Erro ao Anular', e.message, 'danger')
  }
}

const shareViaWhatsApp = (inv: any) => {
  const phone = invoiceStore.formatWhatsAppPhone(inv.customer_phone || '')
  const message = `Olá ${inv.customer_name}, o seu documento ${inv.number} está pronto.`
  window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`, '_blank')
}

onMounted(() => {
  invoiceStore.fetchInvoices()
})

definePageMeta({
  middleware: 'onboarding'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
