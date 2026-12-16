<template>
  <div class="px-8 py-10 max-w-[1400px] mx-auto space-y-10 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Emitir Documento" 
      accent="Documento"
      subtitle="Novo Registo Fiscal"
      :icon="LucideFileText"
    >
      <template #description>
        <NuxtLink to="/invoices" class="group inline-flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-indigo-400 uppercase tracking-[0.2em] transition-all">
          <LucideArrowLeft :size="12" class="group-hover:-translate-x-1 transition-transform" />
          Voltar para Documentos
        </NuxtLink>
      </template>
      <template #actions>
        <button @click="$router.push('/invoices')" class="btn btn-secondary h-10 px-5">Descartar</button>
        <button @click="submitInvoice" :disabled="submitting" class="btn btn-primary h-10 px-8 shadow-glow" :class="{ 'opacity-50 cursor-not-allowed': !isFormValid && !submitting }">
          <LucideSend :size="16" v-if="!submitting" />
          <LucideLoader2 :size="16" class="animate-spin" v-else />
          <span class="text-xs uppercase font-black ml-2">Emitir {{ documentTypeLabel }}</span>
        </button>
      </template>
    </UIHeader>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
      <!-- Main Content Area: Customer & Items -->
      <div class="lg:col-span-8 space-y-8">
        <!-- Document Type Selector -->
        <UICard padding="md" glass class="border-indigo-500/10">
          <div class="flex items-center justify-between">
            <div class="space-y-1">
              <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em]">Tipo de Documento</h3>
              <p class="text-[10px] text-slate-400 font-medium whitespace-nowrap">Escolha a natureza comercial da emissão.</p>
            </div>
            <div class="flex bg-slate-950/50 p-1 rounded-xl border border-white/5 shadow-premium">
              <button 
                v-for="type in docTypes" 
                :key="type.id"
                @click="form.type = type.id"
                :class="[
                  'px-4 py-2 rounded-lg text-[10px] font-black transition-all uppercase tracking-widest',
                  form.type === type.id ? 'bg-indigo-500 text-white shadow-glow' : 'text-slate-400 hover:text-slate-300'
                ]"
              >
                {{ type.label }}
              </button>
            </div>
          </div>
        </UICard>

        <!-- Customer Selection -->
        <UICard padding="lg" class="space-y-6">
          <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em] flex items-center gap-2">
            <LucideUsers :size="14" class="text-indigo-400" />
            Entidade / Cliente
          </h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="space-y-2">
              <label class="label-field">Selecionar Cliente</label>
              <div class="relative group">
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors">
                  <LucideUser :size="18" />
                </div>
                <select v-model="form.customerId" class="input-field !pl-12 appearance-none" :class="{ 'border-red-500/50': errors.customer_id }">
                  <option value="">-- Escolha um cliente registado --</option>
                  <option v-for="c in customers" :key="c.id" :value="c.id">
                    {{ c.name }} ({{ c.nif }})
                  </option>
                </select>
                <LucideChevronDown :size="16" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
              <p v-if="errors.customer_id" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.customer_id }}</p>
            </div>
            <div class="p-4 rounded-xl bg-slate-950/50 border border-white/5 flex items-center justify-between group cursor-default shadow-premium">
              <div v-if="selectedCustomer" class="space-y-1">
                <p class="text-xs font-bold text-[var(--text-main)]">{{ selectedCustomer.name }}</p>
                <div class="flex items-center gap-2">
                   <p class="text-[10px] text-slate-400 font-mono">NIF: {{ selectedCustomer.nif }}</p>
                   <span v-if="customerRisk.isOverLimit" class="text-[8px] font-black text-rose-500 uppercase tracking-widest">[Limite Excedido]</span>
                </div>
              </div>
              <div v-else class="text-xs text-slate-500 italic">Nenhum cliente selecionado</div>
              <NuxtLink to="/customers" class="p-2 text-slate-400 hover:text-indigo-400 transition-colors">
                <LucideUserPlus :size="16" />
              </NuxtLink>
            </div>
          </div>

          <!-- Risk Alert -->
          <div v-if="selectedCustomer && customerRisk.isBlocked" class="animate-slide-up">
             <div class="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 flex gap-4">
                <LucideAlertTriangle :size="20" class="text-rose-500 shrink-0" />
                <div class="space-y-1">
                   <h4 class="text-[10px] font-black text-rose-500 uppercase tracking-widest">Atenção: Cliente Bloqueado</h4>
                   <p class="text-[11px] text-slate-400 leading-tight">
                      Este cliente excedeu o limite de crédito ou possui faturas vencidas com bloqueio ativo.
                      <span v-if="form.type === 'FT'" class="block mt-1 font-bold text-rose-400">A emissão de Fatura a Crédito (FT) está desativada para este cliente.</span>
                      <span v-else class="block mt-1 text-amber-500">Aviso: Apenas pagamentos a pronto são permitidos.</span>
                   </p>
                </div>
             </div>
          </div>
        </UICard>

        <!-- Items Management -->
        <UICard padding="none" class="overflow-hidden">
          <div class="p-6 border-b border-white/5 bg-white/[0.01] flex items-center justify-between">
            <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em] flex items-center gap-2">
              <LucideList :size="14" class="text-indigo-400" />
              Linhas do Documento
            </h3>
            <div class="flex items-center gap-4">
              <p v-if="errors.items" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.items }}</p>
              <button @click="addItem" class="btn btn-secondary py-1.5 px-4 h-8 text-[10px] font-black uppercase">
                <LucidePlus :size="14" />
                Add Item
              </button>
            </div>
          </div>
          
          <div class="overflow-x-auto">
            <table class="modern-table">
              <thead>
                <tr class="bg-white/[0.02]">
                  <th class="text-[var(--text-secondary)]">Item / Serviço</th>
                  <th class="w-24 text-center text-[var(--text-secondary)]">Qtd</th>
                  <th class="w-40 text-right text-[var(--text-secondary)]">Preço Unit.</th>
                  <th class="w-24 text-center text-[var(--text-secondary)]">Taxa</th>
                  <th class="w-32 text-right text-[var(--text-secondary)]">Total</th>
                  <th class="w-12"></th>
                </tr>
              </thead>
              <tbody class="divide-y divide-white/5">
                <tr v-for="(item, index) in form.items" :key="index" class="group/line hover:bg-white/[0.01]">
                  <td class="p-0 relative">
                    <select 
                      v-model="item.productId" 
                      @change="onProductChange(index)"
                      class="w-full bg-transparent border-0 text-sm font-bold text-[var(--text-main)] focus:ring-0 h-14 px-6 appearance-none hover:bg-white/[0.02] transition-colors"
                      :class="{ 'text-red-400': errors[`items.${index}.productId`] }"
                    >
                      <option value="">Selecione um produto...</option>
                      <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
                    </select>
                    <LucideChevronDown :size="12" class="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
                  </td>
                  <td class="p-0">
                    <input type="number" v-model.number="item.quantity" class="w-full bg-transparent border-0 text-sm text-center text-[var(--text-main)] focus:ring-0 font-mono h-14" :class="{ 'text-red-400': errors[`items.${index}.quantity`] }">
                  </td>
                  <td class="p-0">
                    <input type="number" v-model.number="item.unitPrice" class="w-full bg-transparent border-0 text-sm text-right text-[var(--text-main)] focus:ring-0 font-mono h-14 pr-6" :class="{ 'text-red-400': errors[`items.${index}.unitPrice`] }">
                  </td>
                  <td class="text-center">
                    <UIBadge variant="success" size="xs">{{ item.taxRate }}%</UIBadge>
                  </td>
                  <td class="text-right font-mono font-black text-[var(--text-main)] pr-6 tabular-nums">
                    {{ (item.quantity * item.unitPrice).toLocaleString() }}
                  </td>
                  <td class="text-center">
                    <button @click="removeItem(index)" class="p-2 text-slate-600 hover:text-red-400 transition-colors opacity-0 group-hover/line:opacity-100">
                      <LucideTrash2 :size="14" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </UICard>
      </div>

      <!-- Right Column: Metadata & Summary -->
      <aside class="lg:col-span-4 space-y-8">
        <!-- Date Info Card -->
        <div class="card p-6 space-y-6 bg-[var(--bg-deep)]/40 font-medium">
          <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em] mb-4">Datas & Prazos</h3>
          <div class="space-y-4">
            <div class="space-y-2">
              <label class="label-field text-[var(--text-secondary)]">Data de Emissão</label>
              <div class="relative group">
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors">
                  <LucideCalendar :size="18" />
                </div>
                <input type="date" v-model="form.date" class="input-field !pl-12 h-12 bg-[var(--bg-deep)]/50 border-white/5" :class="{ 'border-red-500/50': errors.date }">
              </div>
              <p v-if="errors.date" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.date }}</p>
            </div>
            <div class="space-y-2">
              <label class="label-field text-[var(--text-secondary)]">Vencimento</label>
              <div class="relative group">
                <div class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-400 transition-colors">
                  <LucideClock :size="18" />
                </div>
                <input type="date" v-model="form.dueDate" class="input-field !pl-12 h-12 bg-[var(--bg-deep)]/50 border-white/5 focus:border-indigo-500" :class="{ 'border-red-500/50': errors.due_date }">
              </div>
              <p v-if="errors.due_date" class="text-[9px] text-red-400 font-bold uppercase tracking-wider">{{ errors.due_date }}</p>
            </div>
          </div>
        </div>

        <!-- Financial Summary Card -->
        <div class="card p-8 bg-[var(--bg-deep)] border-indigo-500/10 relative overflow-hidden">
          <div class="absolute -right-4 top-0 text-indigo-500/[0.03] rotate-45 select-none">
            <LucideFileText :size="120" />
          </div>
          
          <div class="relative space-y-6">
            <h3 class="text-xs font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Resumo Financeiro</h3>
            
            <div class="space-y-3">
              <div class="flex justify-between items-center text-sm">
                <span class="text-slate-400 font-bold">Valor Líquido</span>
                <span class="text-[var(--text-main)] font-mono font-bold tabular-nums">{{ subtotal.toLocaleString() }} AOA</span>
              </div>
              <div class="flex justify-between items-center text-sm">
                <span class="text-slate-400 font-bold">IVA (14%)</span>
                <span class="text-emerald-400 font-mono font-bold tabular-nums">+{{ taxTotal.toLocaleString() }} AOA</span>
              </div>
            </div>

            <div class="pt-6 border-t border-white/5 flex flex-col gap-1 items-end">
              <p class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Total Bruto / Final</p>
              <div class="flex items-baseline gap-2">
                <span class="text-3xl font-black text-[var(--text-main)] tracking-tighter tabular-nums">{{ grandTotal.toLocaleString() }}</span>
                <span class="text-xs font-bold text-slate-500">AOA</span>
              </div>
            </div>

            <div v-if="['FT', 'FR'].includes(form.type)" class="bg-indigo-500/5 rounded-lg p-4 border border-indigo-500/10 mt-2">
              <div class="flex gap-3">
                <LucideInfo :size="14" class="text-indigo-400 shrink-0 mt-0.5" />
                <p class="text-[10px] text-slate-400 leading-relaxed italic">
                  Documento fiscal certificado. Será gerada uma assinatura digital AGT.
                  <span v-if="form.type === 'FR'" class="block mt-1 text-emerald-400 font-bold">Liquidada automaticamente.</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div class="card p-6 space-y-4 bg-[var(--bg-deep)]/40">
          <label class="label-field text-[var(--text-secondary)]">Observações (Impressão)</label>
          <div class="relative group">
            <div class="absolute left-4 top-4 text-slate-400 group-focus-within:text-indigo-400 transition-colors">
              <LucidePenLine :size="18" />
            </div>
            <textarea 
              v-model="form.notes"
              rows="3" 
              class="input-field !pl-12 py-4 bg-[var(--bg-deep)]/50 border-white/5 resize-none text-[12px] leading-relaxed text-[var(--text-main)]" 
              placeholder="Ex: Condições de pagamento, dados bancários..."
            ></textarea>
          </div>
        </div>
      </aside>
    </div>
    
    <!-- Success Modal -->
    <div v-if="showSuccess" class="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[var(--bg-deep)]/80 backdrop-blur-sm animate-fade-in">
       <div class="card max-w-md w-full p-10 space-y-8 bg-[var(--bg-surface)] border-indigo-500/20 shadow-2xl shadow-indigo-500/10 text-center animate-scale-up">
          <div class="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-400">
             <LucideCheck :size="40" stroke-width="3" />
          </div>
          
          <div class="space-y-2">
            <h2 class="text-2xl font-black text-[var(--text-main)] italic">Documento Emitido!</h2>
            <p class="text-[var(--text-secondary)] text-sm font-medium">
              O documento <span class="text-indigo-400 font-bold font-mono">{{ createdInvoice?.number }}</span> foi registado com sucesso.
            </p>
          </div>

          <div class="grid grid-cols-1 gap-3 pt-4">
             <button @click="shareViaWhatsApp" class="btn btn-primary h-12 w-full bg-emerald-600 hover:bg-emerald-500 border-none">
                <LucideMessageCircle :size="18" />
                <span class="text-xs uppercase font-black tracking-widest">WhatsApp</span>
             </button>
             <button @click="usePDF().generateInvoicePDF(createdInvoice)" class="btn btn-secondary h-12 w-full border-white/5">
                <LucideFileDown :size="18" />
                <span class="text-xs uppercase font-black tracking-widest">PDF</span>
             </button>
          </div>

          <div class="pt-6 border-t border-white/5">
             <button @click="$router.push('/invoices')" class="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                Voltar à listagem
             </button>
          </div>
       </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideLoader2, LucideUsers, LucideUserPlus, LucideFileText, LucideChevronDown, LucideCalendar, LucideClock, LucidePenLine, LucideArrowLeft, LucideCheck, LucideMessageCircle, LucideFileDown, LucideAlertTriangle, LucideUser, LucideList, LucideTrash2, LucideSend, LucideInfo, LucidePlus
} from 'lucide-vue-next'
import { z } from 'zod'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'

const router = useRouter()
const customerStore = useCustomerStore()
const productStore = useProductStore()
const invoiceStore = useInvoiceStore()

const submitting = ref(false)
const showSuccess = ref(false)
const createdInvoice = ref<any>(null)
const errors = ref<Record<string, string>>({})

const customers = computed(() => customerStore.customers)
const products = computed(() => productStore.products)

const docTypes = [
  { id: 'FT' as const, label: 'Fatura' },
  { id: 'FR' as const, label: 'Fat-Recibo' },
  { id: 'OR' as const, label: 'Orçamento' },
  { id: 'NP' as const, label: 'Nota Preço' }
]

const form = reactive({
  type: 'FT' as 'FT' | 'FR' | 'OR' | 'NP',
  customerId: '',
  date: new Date().toISOString().split('T')[0],
  dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  items: [] as any[],
  notes: ''
})

// Persistence logic
onMounted(async () => {
  await Promise.all([
    customerStore.fetchCustomers(),
    productStore.fetchProducts()
  ])
  
  // Restore draft if exists
  if (invoiceStore.draft.items.length > 0 || invoiceStore.draft.customer_id) {
    Object.assign(form, {
      type: invoiceStore.draft.type,
      customerId: invoiceStore.draft.customer_id,
      items: JSON.parse(JSON.stringify(invoiceStore.draft.items)),
      notes: invoiceStore.draft.notes,
      date: invoiceStore.draft.date,
      dueDate: invoiceStore.draft.due_date
    })
  }
})

watch(form, (newVal) => {
  invoiceStore.updateDraft({
    type: newVal.type,
    customer_id: newVal.customerId,
    items: newVal.items,
    notes: newVal.notes,
    date: newVal.date,
    due_date: newVal.dueDate
  })
}, { deep: true })

// Zod Schemas
const itemSchema = z.object({
  productId: z.string().min(1, 'Selecione um produto'),
  quantity: z.number().positive('Qtd deve ser > 0'),
  unitPrice: z.number().min(0, 'Preço deve ser >= 0'),
  taxRate: z.number().min(0)
})

const invoiceSchema = z.object({
  type: z.enum(['FT', 'FR', 'OR', 'NP']),
  customer_id: z.string().min(1, 'Selecione um cliente'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida'),
  items: z.array(itemSchema).min(1, 'Adicione pelo menos um item'),
  notes: z.string().optional()
})

const selectedCustomer = computed(() => customers.value.find(c => c.id === form.customerId))

const customerRisk = computed(() => {
  if (!selectedCustomer.value) return { isBlocked: false, isOverLimit: false }
  const balance = Number(selectedCustomer.value.balance || 0)
  const limit = Number(selectedCustomer.value.credit_limit || 0)
  const isOverLimit = limit > 0 && balance > limit
  const isBlocked = isOverLimit || (selectedCustomer.value.block_on_overdue && balance > 0)
  return { isBlocked, isOverLimit }
})

const documentTypeLabel = computed(() => docTypes.find(t => t.id === form.type)?.label || 'Documento')

const subtotal = computed(() => form.items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0))
const taxTotal = computed(() => subtotal.value * 0.14)
const grandTotal = computed(() => subtotal.value + taxTotal.value)

const isFormValid = computed(() => {
  if (form.customerId === '' || form.items.length === 0) return false
  if (form.type === 'FT' && customerRisk.value.isBlocked) return false
  return true
})

const addItem = () => {
  form.items.push({ productId: '', description: '', type: 'P', quantity: 1, unitPrice: 0, costPrice: 0, taxRate: 14, taxAmount: 0, total: 0 })
}

const removeItem = (index: number) => {
  form.items.splice(index, 1)
}

const onProductChange = (index: number) => {
  const item = form.items[index]
  const product = products.value.find(p => p.id === item.productId)
  if (product) {
    item.unitPrice = product.price
    item.costPrice = product.cost_price || 0
    item.description = product.name
    item.type = product.type || 'P'
  }
}

const submitInvoice = async () => {
  errors.value = {}
  
  const validation = invoiceSchema.safeParse({
    type: form.type,
    customer_id: form.customerId,
    date: form.date,
    due_date: form.dueDate,
    items: form.items.map(i => ({
      productId: i.productId,
      quantity: Number(i.quantity),
      unitPrice: Number(i.unitPrice),
      taxRate: Number(i.taxRate)
    })),
    notes: form.notes
  })

  if (!validation.success) {
    validation.error.errors.forEach(err => {
      const key = err.path.join('.')
      errors.value[key] = err.message
    })
    return
  }

  if (form.type === 'FT' && customerRisk.value.isBlocked) {
    alert('Erro: Cliente bloqueado para faturação a crédito.')
    return
  }

  submitting.value = true
  try {
    const customer = selectedCustomer.value
    const newDoc = await invoiceStore.createInvoice({
      ...validation.data,
      customer_name: customer?.name || 'Cliente Desconhecido',
      items: form.items.map(item => ({
        ...item,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        taxAmount: Number(item.quantity) * Number(item.unitPrice) * 0.14,
        total: (Number(item.quantity) * Number(item.unitPrice)) * 1.14
      })),
      subtotal: subtotal.value,
      tax_total: taxTotal.value,
      total_amount: grandTotal.value,
      status: form.type === 'FR' ? 'paid' : 'pending'
    })
    invoiceStore.clearDraft() // Limpar rascunho após sucesso
    createdInvoice.value = newDoc
    showSuccess.value = true
  } catch (error) {
    alert('Erro ao emitir documento. Verifique os dados.')
  } finally {
    submitting.value = false
  }
}

const shareViaWhatsApp = () => {
  const inv = createdInvoice.value
  const phone = invoiceStore.formatWhatsAppPhone(selectedCustomer.value?.phone || '')
  const message = `Olá ${inv.customer_name}, o seu documento ${inv.number} no valor de ${Number(inv.total_amount).toLocaleString()} AOA foi emitido.`
  window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`, '_blank')
}

definePageMeta({ middleware: 'onboarding' })
onMounted(() => { if (form.items.length === 0) addItem() })
</script>
