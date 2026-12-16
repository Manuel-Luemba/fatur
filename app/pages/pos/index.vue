<template>
  <div class="h-screen flex flex-col bg-[var(--bg-deep)] overflow-hidden">
    <!-- Session Opening Overlay -->
    <div v-if="!posStore.isSessionOpen" class="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
       <UICard padding="lg" class="w-full max-w-md bg-[var(--bg-surface)] border-white/5 shadow-2xl">
          <div class="text-center space-y-4">
             <div class="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto text-indigo-400">
                <LucideLandmark :size="32" />
             </div>
             <h2 class="text-xl font-black text-white uppercase tracking-widest">Abertura de Caixa</h2>
             <p class="text-xs text-slate-400 font-medium">Indique o fundo de maneio (troco inicial) para iniciar a sessão.</p>
             
             <div class="pt-6 space-y-4">
                <div class="space-y-1.5 text-left">
                   <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Valor Inicial (AOA)</label>
                   <input 
                     v-model="openingBalance"
                     type="number" 
                     placeholder="0,00"
                     class="input-field h-12 text-center text-xl font-black tabular-nums border-indigo-500/20"
                   >
                </div>
                <div class="grid grid-cols-2 gap-3">
                   <NuxtLink to="/" class="btn btn-secondary h-12 !rounded-2xl flex items-center justify-center">
                      <span class="text-xs font-black uppercase tracking-widest">Voltar</span>
                   </NuxtLink>
                   <button @click="openSession" class="btn btn-primary h-12 shadow-glow !rounded-2xl">
                      <span class="text-xs font-black uppercase tracking-widest">Iniciar Turno</span>
                   </button>
                </div>
             </div>
          </div>
       </UICard>
    </div>

    <!-- Payment Modal -->
    <div v-if="showPaymentModal" class="absolute inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm">
       <UICard padding="none" class="w-full max-w-2xl bg-[var(--bg-surface)] border-white/5 shadow-2xl overflow-hidden">
          <div class="flex h-[450px]">
             <!-- Payment Methods (Left) -->
             <div class="w-1/2 p-6 border-r border-white/5 space-y-4">
                <h3 class="text-sm font-black text-white uppercase tracking-widest mb-6">Método de Pagamento</h3>
                
                <button 
                  v-for="method in paymentMethods" 
                  :key="method.id"
                  @click="selectedMethod = method.id"
                  :class="[
                    'w-full p-4 rounded-2xl border flex items-center gap-4 transition-all',
                    selectedMethod === method.id ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                  ]"
                >
                   <component :is="method.icon" :size="20" />
                   <span class="text-xs font-black uppercase tracking-widest">{{ method.label }}</span>
                </button>

                <div v-if="selectedMethod === 'MIXED'" class="pt-4 space-y-3 animate-slide-up">
                   <div class="flex items-center gap-2">
                      <div class="flex-1 space-y-1">
                         <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest">Numerário</label>
                         <input v-model="mixedCash" type="number" class="input-field h-10 text-xs font-bold tabular-nums">
                      </div>
                      <div class="flex-1 space-y-1">
                         <label class="text-[9px] font-black text-slate-400 uppercase tracking-widest">TPA</label>
                         <input v-model="mixedCard" type="number" class="input-field h-10 text-xs font-bold tabular-nums">
                      </div>
                   </div>
                </div>
             </div>

             <!-- Summary & Confirm (Right) -->
             <div class="w-1/2 p-8 bg-black/20 flex flex-col justify-between">
                <div class="space-y-6">
                   <div class="text-center">
                      <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total a Receber</p>
                      <h2 class="text-4xl font-black text-white tabular-nums tracking-tighter">{{ total.toLocaleString() }} <span class="text-sm font-bold text-slate-500">AOA</span></h2>
                   </div>

                   <div class="space-y-3 pt-6 border-t border-white/5">
                      <div class="flex justify-between text-xs">
                         <span class="text-slate-400">Subtotal</span>
                         <span class="text-slate-300 font-bold tabular-nums">{{ subtotal.toLocaleString() }} AOA</span>
                      </div>
                      <div class="flex justify-between text-xs">
                         <span class="text-slate-400">IVA (14%)</span>
                         <span class="text-slate-300 font-bold tabular-nums">{{ tax.toLocaleString() }} AOA</span>
                      </div>
                   </div>
                </div>

                <div class="space-y-3">
                   <button @click="showPaymentModal = false" class="btn btn-secondary w-full h-12 !rounded-2xl">
                      <span class="text-xs font-black uppercase tracking-widest">Cancelar</span>
                   </button>
                   <button @click="finalizeSale" class="btn btn-primary w-full h-12 shadow-glow !rounded-2xl">
                      <LucideCheck :size="18" />
                      <span class="text-xs font-black uppercase tracking-widest">Confirmar Pagamento</span>
                   </button>
                </div>
             </div>
          </div>
       </UICard>
    </div>

    <!-- POS Header -->
    <header class="h-16 border-b border-white/5 bg-[var(--bg-surface)]/50 px-6 flex items-center justify-between shrink-0">
      <div class="flex items-center gap-4">
        <div class="p-2 bg-indigo-500 rounded-lg shadow-glow">
          <LucideLayoutGrid :size="18" class="text-white" />
        </div>
        <div class="flex flex-col">
          <h1 class="text-sm font-black text-white uppercase tracking-widest leading-none">Ponto de Venda</h1>
          <span class="text-[9px] font-black text-indigo-400 uppercase tracking-widest mt-1">Sessão #{{ posStore.sessionNumber }}</span>
        </div>
      </div>

      <div class="flex items-center gap-6">
        <div class="flex flex-col items-end">
          <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operador</span>
          <span class="text-xs font-bold text-slate-300">Manuel Luemba</span>
        </div>
        <div class="h-8 w-px bg-white/5"></div>
        <button @click="closeSession" class="btn btn-secondary h-9 px-4 !rounded-xl border-rose-500/20 hover:bg-rose-500/5 group">
           <LucideXCircle :size="14" class="text-rose-500 group-hover:scale-110 transition-transform" />
           <span class="text-[10px] font-black uppercase tracking-widest text-rose-500/80">Fechar Caixa</span>
        </button>
      </div>
    </header>

    <main v-if="posStore.isSessionOpen" class="flex-1 flex overflow-hidden">
      <!-- Products Selection Area (Left) -->
      <div class="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
        <!-- Search & Categories -->
        <div class="flex items-center gap-4">
          <div class="relative flex-1">
            <LucideSearch :size="16" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Pesquisar por nome ou código de barras (F2)..." 
                class="input-field input-with-icon h-12 !rounded-2xl bg-[var(--bg-surface)]/30 border-white/5 text-sm focus:border-indigo-500/30"
                ref="searchInput"
              >
          </div>
          <div class="flex gap-2">
            <button class="chip chip-secondary px-4 h-12 !rounded-2xl">Todas</button>
            <button class="chip chip-outline px-4 h-12 !rounded-2xl">Favoritos</button>
          </div>
        </div>

        <!-- Products Grid -->
        <div class="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
             <button 
               v-for="p in filteredProducts" 
               :key="p.id"
               @click="addToCart(p)"
               class="group relative flex flex-col p-4 bg-[var(--bg-surface)]/30 border border-white/5 rounded-2xl hover:border-indigo-500/30 hover:bg-indigo-500/[0.02] transition-all text-left overflow-hidden"
             >
                <div class="absolute -right-2 -top-2 p-3 bg-indigo-500/10 text-indigo-400 rounded-bl-2xl opacity-0 group-hover:opacity-100 transition-opacity">
                  <LucidePlus :size="14" />
                </div>
                <div class="w-10 h-10 rounded-xl bg-slate-800/50 flex items-center justify-center text-slate-400 mb-3 group-hover:bg-indigo-500/20 group-hover:text-indigo-400 transition-colors">
                  <LucidePackage :size="18" />
                </div>
                <span class="text-xs font-bold text-slate-200 line-clamp-2 leading-tight min-h-[2.5rem]">{{ p.name }}</span>
                <div class="mt-4 flex flex-col">
                  <span class="text-[9px] font-black text-slate-500 uppercase tracking-widest">{{ p.sku || 'S/ REF' }}</span>
                  <span class="text-sm font-black text-white mt-1">{{ Number(p.price).toLocaleString() }} <span class="text-[10px] text-slate-500 uppercase">AOA</span></span>
                </div>
             </button>
          </div>
        </div>
      </div>

      <!-- Shopping Cart Area (Right) -->
      <div class="w-[420px] bg-[var(--bg-surface)]/20 border-l border-white/5 flex flex-col shrink-0">
        <!-- Customer Selection -->
        <div class="p-6 border-b border-white/5 bg-[var(--bg-surface)]/30">
          <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Cliente / Consumidor Final</label>
          <div class="flex gap-2">
            <button class="flex-1 h-10 px-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between group hover:border-indigo-500/40 transition-all">
               <div class="flex items-center gap-2">
                 <LucideUser :size="14" class="text-indigo-400" />
                 <span class="text-xs font-bold text-slate-200">Consumidor Final</span>
               </div>
               <LucideChevronDown :size="14" class="text-slate-400" />
            </button>
            <button class="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-all">
              <LucideUserPlus :size="16" />
            </button>
          </div>
        </div>

        <!-- Items List -->
        <div class="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
           <div v-for="(item, idx) in cart" :key="idx" class="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/5 rounded-xl group">
              <div class="w-10 h-10 rounded-lg bg-slate-800 flex flex-col items-center justify-center">
                 <span class="text-xs font-black text-white leading-none">{{ item.quantity }}</span>
                 <span class="text-[8px] font-black text-slate-400 uppercase leading-none mt-0.5">UN</span>
              </div>
              <div class="flex-1">
                 <p class="text-xs font-bold text-white leading-tight">{{ item.name }}</p>
                 <p class="text-[10px] text-slate-400 mt-0.5">{{ Number(item.price).toLocaleString() }} AOA</p>
              </div>
              <div class="flex flex-col items-end gap-1">
                 <span class="text-xs font-black text-white">{{ (item.quantity * item.price).toLocaleString() }}</span>
                 <button @click="removeFromCart(idx)" class="text-slate-500 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                    <LucideTrash2 :size="12" />
                 </button>
              </div>
           </div>
           
           <div v-if="cart.length === 0" class="h-full flex flex-col items-center justify-center opacity-20">
              <LucideShoppingCart :size="48" class="text-slate-400 mb-4" />
              <p class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Carrinho Vazio</p>
           </div>
        </div>

        <!-- Checkout Summary -->
        <div class="p-6 bg-[var(--bg-surface)]/50 border-t border-white/10 space-y-4">
           <div class="space-y-2">
              <div class="flex justify-between text-xs font-medium">
                 <span class="text-slate-400">Subtotal</span>
                 <span class="text-slate-300">{{ subtotal.toLocaleString() }} AOA</span>
              </div>
              <div class="flex justify-between text-xs font-medium">
                 <span class="text-slate-400">IVA (14%)</span>
                 <span class="text-slate-300">{{ tax.toLocaleString() }} AOA</span>
              </div>
              <div class="pt-2 flex justify-between items-baseline border-t border-white/5">
                 <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total a Pagar</span>
                 <span class="text-3xl font-black text-white tracking-tighter tabular-nums">{{ total.toLocaleString() }} <span class="text-sm font-bold text-slate-500 uppercase">AOA</span></span>
              </div>
           </div>

           <div class="grid grid-cols-2 gap-3">
              <button @click="cart = []" class="btn btn-secondary h-12 !rounded-2xl">
                 <LucideBan :size="16" />
                 <span class="text-xs font-black uppercase tracking-widest">Limpar</span>
              </button>
              <button 
                @click="processPayment"
                :disabled="cart.length === 0"
                class="btn btn-primary h-12 shadow-glow !rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                 <LucideZap :size="16" />
                 <span class="text-xs font-black uppercase tracking-widest">Pagar (F12)</span>
              </button>
           </div>
        </div>
      </div>
    </main>

    <!-- Hotkeys Bar -->
    <footer class="h-10 bg-black/40 border-t border-white/5 px-6 flex items-center gap-6 shrink-0 text-slate-400">
       <div class="flex items-center gap-2">
          <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-[9px] font-black text-slate-400 border border-white/5">F2</kbd>
          <span class="text-[9px] font-black uppercase tracking-widest">Pesquisar</span>
       </div>
       <div class="flex items-center gap-2">
          <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-[9px] font-black text-slate-400 border border-white/5">F12</kbd>
          <span class="text-[9px] font-black uppercase tracking-widest">Pagamento</span>
       </div>
       <div class="flex items-center gap-2">
          <kbd class="px-1.5 py-0.5 bg-indigo-500 rounded text-[9px] font-black text-white border border-indigo-400 shadow-glow">F10</kbd>
          <span class="text-[9px] font-black uppercase tracking-widest text-indigo-400">Venda Rápida</span>
       </div>
       <div class="flex items-center gap-2">
          <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-[9px] font-black text-slate-400 border border-white/5">ESC</kbd>
          <span class="text-[9px] font-black uppercase tracking-widest">Cancelar</span>
       </div>
       <div class="flex-1"></div>
       <div class="flex items-center gap-2">
          <div class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="text-[9px] font-black uppercase tracking-widest">Sistema Conectado</span>
       </div>
    </footer>

    <!-- Thermal Receipt (Hidden from UI, visible only on Print) -->
    <div id="receipt-print" v-if="tenantStore.currentTenant && receiptData?.items" class="hidden print:block font-mono text-[10px] w-[80mm] p-4 text-black bg-white">
       <div class="text-center space-y-1 mb-4">
          <p class="text-xs font-black uppercase">{{ tenantStore.currentTenant.name }}</p>
          <p>NIF: {{ tenantStore.currentTenant.nif }}</p>
          <p>{{ tenantStore.currentTenant.address }}</p>
       </div>
       
       <div class="border-t border-dashed border-black my-2"></div>
       <div class="flex justify-between font-black uppercase text-[8px] mb-2">
          <span>FATURA SIMPLIFICADA</span>
          <span>#POS-{{ posStore.sessionNumber }}</span>
       </div>
       <div class="border-t border-dashed border-black my-2"></div>

       <div class="space-y-2 mb-4">
          <div v-for="item in receiptData.items" :key="item.id" class="flex flex-col">
             <div class="flex justify-between">
                <span class="font-bold uppercase">{{ item.name }}</span>
                <span>{{ (item.quantity * item.price).toLocaleString() }}</span>
             </div>
             <div class="text-[8px] text-gray-600">
                {{ item.quantity }} UN x {{ item.price.toLocaleString() }}
             </div>
          </div>
       </div>

       <div class="border-t border-dashed border-black my-2"></div>
       <div class="space-y-1">
          <div class="flex justify-between text-[8px]">
             <span>Subtotal:</span>
             <span>{{ receiptData.subtotal.toLocaleString() }} AOA</span>
          </div>
          <div class="flex justify-between text-[8px]">
             <span>IVA (14%):</span>
             <span>{{ receiptData.tax.toLocaleString() }} AOA</span>
          </div>
          <div class="flex justify-between font-black text-xs pt-1 border-t border-black">
             <span>TOTAL:</span>
             <span>{{ receiptData.total.toLocaleString() }} AOA</span>
          </div>
       </div>

       <div class="mt-6 text-[8px] space-y-1">
          <p>Operador: Manuel Luemba</p>
          <p>Método: {{ receiptData.method }}</p>
          <p>Data: {{ receiptData.date }}</p>
       </div>

       <div class="mt-8 text-center space-y-1 border-t border-dashed border-black pt-4">
          <p class="font-black">OBRIGADO PELA PREFERÊNCIA!</p>
          <p class="text-[7px] italic">{{ tenantStore.currentTenant?.agt_cert_number }} - Processado por Programa Certificado</p>
       </div>
    </div>
    
    <!-- Global Confirmation Modal -->
    <ClientOnly>
      <UIConfirmModal
        :show="confirmModal.show"
        :title="confirmModal.title"
        :message="confirmModal.message"
        :type="confirmModal.type"
        :hide-cancel="confirmModal.hideCancel"
        @confirm="handleConfirmAction"
        @cancel="confirmModal.show = false"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideBanknote, 
  LucideCreditCard, 
  LucideCoins,
  LucideLayoutGrid,
  LucideClock,
  LucideSearch,
  LucidePackage,
  LucideArrowRight,
  LucideShoppingBag,
  LucideTrash2,
  LucideZap,
  LucidePrinter,
  LucideLandmark,
  LucideUser,
  LucideUserPlus,
  LucideChevronDown,
  LucideCheck,
  LucideXCircle,
  LucideShoppingCart,
  LucideBan
} from 'lucide-vue-next'
import UICard from '~/components/ui/UICard.vue'

const productStore = useProductStore()
const treasuryStore = useTreasuryStore()
const tenantStore = useTenantStore()
const posStore = usePOSStore()

const searchQuery = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const cart = ref<any[]>([])

const openingBalance = ref(0)
const receiptData = ref<any>({
  items: [],
  subtotal: 0,
  tax: 0,
  total: 0,
  method: '',
  date: ''
})

onMounted(async () => {
  posStore.init()
  await Promise.all([
    productStore.fetchProducts(),
    tenantStore.fetchTenant()
  ])
  if (posStore.isSessionOpen) {
    nextTick(() => searchInput.value?.focus())
  }
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})

// Modal state
const confirmModal = reactive({
  show: false,
  title: '',
  message: '',
  type: 'info' as 'info' | 'warning' | 'danger' | 'success',
  hideCancel: false,
  onConfirm: () => {},
})

const showAlert = (title: string, message: string, type: any = 'info') => {
  confirmModal.title = title
  confirmModal.message = message
  confirmModal.type = type
  confirmModal.hideCancel = true
  confirmModal.onConfirm = () => { confirmModal.show = false }
  confirmModal.show = true
}

const showConfirm = (title: string, message: string, onConfirm: () => void, type: any = 'info') => {
  confirmModal.title = title
  confirmModal.message = message
  confirmModal.type = type
  confirmModal.hideCancel = false
  confirmModal.onConfirm = onConfirm
  confirmModal.show = true
}

const handleConfirmAction = () => {
  confirmModal.onConfirm()
  confirmModal.show = false
}

// Payment Management
const showPaymentModal = ref(false)
const selectedMethod = ref('CASH')
const mixedCash = ref(0)
const mixedCard = ref(0)

const paymentMethods = [
  { id: 'CASH', label: 'Numerário', icon: LucideBanknote },
  { id: 'CARD', label: 'TPA / Multicaixa', icon: LucideCreditCard },
  { id: 'MIXED', label: 'Misto', icon: LucideCoins }
]

const openSession = () => {
  showConfirm(
    'Abrir Caixa', 
    `Deseja abrir o caixa com ${openingBalance.value.toLocaleString()} AOA?`,
    () => {
      posStore.openSession(openingBalance.value)
      nextTick(() => searchInput.value?.focus())
    }
  )
}

const closeSession = () => {
  showConfirm(
    'Fechar Caixa',
    'Deseja realmente fechar o caixa? Será gerado um resumo de vendas da sessão.',
    () => {
      posStore.closeSession()
      cart.value = []
    },
    'warning'
  )
}

const filteredProducts = computed(() => {
  const q = searchQuery.value.toLowerCase()
  return productStore.products
    .filter(p => p.type === 'P' || p.type === 'S')
    .filter(p => p.name.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q))
    .slice(0, 20)
})

const addToCart = (product: any) => {
  const existing = cart.value.find(item => item.id === product.id)
  if (existing) {
    existing.quantity++
  } else {
    cart.value.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1
    })
  }
}

const removeFromCart = (index: number) => {
  cart.value.splice(index, 1)
}

const subtotal = computed(() => cart.value.reduce((acc, item) => acc + (item.quantity * item.price), 0))
const tax = computed(() => subtotal.value * 0.14)
const total = computed(() => subtotal.value + tax.value)

const processPayment = () => {
  if (cart.value.length === 0) return
  showPaymentModal.value = true
  mixedCash.value = total.value
  mixedCard.value = 0
}

const finalizeSale = async (method = selectedMethod.value) => {
  if (cart.value.length === 0) return
  
  try {
    const saleTotal = total.value
    const date = new Date().toISOString().split('T')[0]
    
    // 1. Record in Treasury
    if (method === 'MIXED') {
      if (mixedCash.value > 0) {
        await treasuryStore.addTransaction({
          type: 'IN',
          method: 'CASH',
          category: 'Venda POS (Mista)',
          amount: mixedCash.value,
          description: `Venda #POS-${posStore.sessionNumber} (Numerário)`,
          date
        })
      }
      if (mixedCard.value > 0) {
        await treasuryStore.addTransaction({
          type: 'IN',
          method: 'TPA',
          category: 'Venda POS (Mista)',
          amount: mixedCard.value,
          description: `Venda #POS-${posStore.sessionNumber} (Cartão)`,
          date
        })
      }
    } else {
      await treasuryStore.addTransaction({
        type: 'IN',
        method: method === 'CASH' ? 'CASH' : 'TPA',
        category: 'Venda POS',
        amount: saleTotal,
        description: `Venda POS #Sessão ${posStore.sessionNumber}`,
        date
      })
    }

    // 2. Deduct Stock
    await Promise.all(cart.value.map(item => 
      productStore.deductStock(item.id, item.quantity)
    ))

    // 3. Prepare and Print Receipt
    receiptData.value = {
      items: [...cart.value],
      subtotal: subtotal.value,
      tax: tax.value,
      total: total.value,
      method: method,
      date: new Date().toLocaleString()
    }
    await printReceipt()

    // 4. Clear and Reset
    cart.value = []
    showPaymentModal.value = false
    searchQuery.value = ''
    searchInput.value?.focus()
    
    showAlert('Sucesso', 'Venda finalizada: Stock atualizado e registado na Tesouraria!', 'success')
  } catch (e: any) {
    showAlert('Erro Crítico', 'Falha ao processar venda: ' + e.message, 'danger')
    console.error(e)
  }
}

const printReceipt = async () => {
  await nextTick()
  window.print()
}

// Global Shortcuts
const handleKeydown = (e: KeyboardEvent) => {
  if (!posStore.isSessionOpen) return

  if (e.key === 'F2') {
    e.preventDefault()
    searchInput.value?.focus()
  }
  
  if (e.key === 'F12' && cart.value.length > 0 && !showPaymentModal.value) {
    e.preventDefault()
    processPayment()
  }

  if (e.key === 'F10' && cart.value.length > 0 && !showPaymentModal.value) {
    e.preventDefault()
    showConfirm(
      'Venda Rápida',
      `Finalizar venda rápida (Numerário) de ${total.value.toLocaleString()} AOA?`,
      () => finalizeSale('CASH'),
      'success'
    )
  }

  if (e.key === 'Escape') {
    showPaymentModal.value = false
  }
}

// Removed duplicate lifecycle hooks

definePageMeta({
  layout: false,
  middleware: 'auth'
})
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar { width: 4px; }
.custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
.custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
.custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.1); }

@media print {
  body * {
    visibility: hidden;
  }
  #receipt-print, #receipt-print * {
    visibility: visible;
  }
  #receipt-print {
    position: absolute;
    left: 0;
    top: 0;
    width: 80mm;
    display: block !important;
  }
  @page {
    size: 80mm auto;
    margin: 0;
  }
}
</style>
