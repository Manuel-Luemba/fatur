<script setup lang="ts">
import { LucideUpload, LucideFileSpreadsheet, LucideCheckCircle, LucideAlertCircle } from 'lucide-vue-next'

const props = defineProps<{
  type: 'products' | 'customers'
}>()

const emit = defineEmits(['imported'])

const file = ref<File | null>(null)
const headers = ref<string[]>([])
const previewRows = ref<any[]>([])
const mapping = ref<Record<string, string>>({})
const loading = ref(false)
const results = ref<{ success: number, error: number } | null>(null)

const fields = computed(() => {
  if (props.type === 'products') {
    return [
      { key: 'name', label: 'Nome do Produto/Serviço', required: true },
      { key: 'price', label: 'Preço de Venda', required: true },
      { key: 'sku', label: 'Código / SKU', required: false },
      { key: 'unit', label: 'Unidade (un, kg, etc)', required: false },
      { key: 'vat_rate', label: 'Taxa IVA (14, 0)', required: false }
    ]
  }
  return [
    { key: 'name', label: 'Nome do Cliente', required: true },
    { key: 'nif', label: 'NIF', required: false },
    { key: 'email', label: 'Email', required: false },
    { key: 'phone', label: 'Telefone', required: false },
    { key: 'address', label: 'Endereço', required: false }
  ]
})

const handleFileUpload = (event: any) => {
  const f = event.target.files[0]
  if (!f) return
  file.value = f
  
  const reader = new FileReader()
  reader.onload = (e) => {
    const text = e.target?.result as string
    const lines = text.split('\n').filter(l => l.trim())
    if (lines.length > 0) {
      headers.value = lines[0].split(',').map(h => h.trim())
      previewRows.value = lines.slice(1, 4).map(l => l.split(','))
      
      // Auto-mapping attempt
      fields.value.forEach(field => {
        const match = headers.value.find(h => h.toLowerCase().includes(field.key.toLowerCase()))
        if (match) mapping.value[field.key] = match
      })
    }
  }
  reader.readAsText(f)
}

const startImport = async () => {
  if (!file.value) return
  loading.value = true
  results.value = null
  
  const reader = new FileReader()
  reader.onload = async (e) => {
    const text = e.target?.result as string
    const lines = text.split('\n').filter(l => l.trim()).slice(1)
    
    let success = 0
    let error = 0
    
    const store = props.type === 'products' ? useProductStore() : useCustomerStore()
    
    for (const line of lines) {
      try {
        const values = line.split(',')
        const rowData: any = {}
        
        fields.value.forEach(field => {
          const headerIdx = headers.value.indexOf(mapping.value[field.key])
          if (headerIdx !== -1) {
            rowData[field.key] = values[headerIdx]?.trim()
          }
        })

        if (props.type === 'products') {
          await store.addProduct(rowData)
        } else {
          await store.addCustomer(rowData)
        }
        success++
      } catch (err) {
        console.error('Import error:', err)
        error++
      }
    }
    
    results.value = { success, error }
    loading.value = false
    emit('imported')
  }
  reader.readAsText(file.value)
}
</script>

<template>
  <div class="space-y-8 animate-slide-up">
    <!-- Dropzone -->
    <div 
      v-if="!file"
      class="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center hover:border-indigo-500/50 hover:bg-indigo-500/[0.02] transition-all cursor-pointer group"
      @click="$refs.fileInput.click()"
    >
      <input type="file" ref="fileInput" class="hidden" accept=".csv" @change="handleFileUpload">
      <div class="w-16 h-16 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:text-indigo-400 transition-all">
        <LucideUpload :size="28" />
      </div>
      <h3 class="text-sm font-black text-white uppercase tracking-widest">Carregar Ficheiro CSV</h3>
      <p class="text-[11px] text-slate-500 mt-2">Arraste um ficheiro ou clique para selecionar.</p>
    </div>

    <!-- Mapping UI -->
    <div v-else-if="!results" class="space-y-8">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <LucideFileSpreadsheet class="text-indigo-400" :size="20" />
          <h4 class="text-xs font-black text-white uppercase tracking-widest">{{ file.name }}</h4>
        </div>
        <button @click="file = null" class="text-[10px] font-black text-slate-500 uppercase hover:text-red-400">Trocar Ficheiro</button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="space-y-4">
          <h5 class="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">Mapeamento de Colunas</h5>
          <div v-for="field in fields" :key="field.key" class="flex items-center gap-4">
            <div class="flex-1">
              <p class="text-[11px] font-bold text-white">{{ field.label }} <span v-if="field.required" class="text-red-500">*</span></p>
            </div>
            <select v-model="mapping[field.key]" class="input-field h-9 text-xs w-48">
              <option value="">Não mapeado</option>
              <option v-for="h in headers" :key="h" :value="h">{{ h }}</option>
            </select>
          </div>
        </div>

        <div class="space-y-4">
          <h5 class="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">Pré-visualização (Primeiras 3 linhas)</h5>
          <div class="overflow-hidden border border-white/5 rounded-xl text-[10px] font-mono text-slate-500 bg-white/[0.01]">
            <div v-for="(row, idx) in previewRows" :key="idx" class="p-2 border-b border-white/5 truncate">
              {{ row.join(' | ') }}
            </div>
          </div>
        </div>
      </div>

      <button 
        @click="startImport"
        :disabled="loading"
        class="btn btn-primary w-full h-12 shadow-glow"
      >
        <span v-if="loading" class="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin mr-3"></span>
        <span class="text-xs font-black uppercase tracking-[0.2em]">{{ loading ? 'A processar...' : 'Confirmar Importação' }}</span>
      </button>
    </div>

    <!-- Results UI -->
    <div v-else class="text-center p-12 card bg-white/[0.02] border-white/5 space-y-6">
      <div v-if="results.error === 0" class="w-16 h-16 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
        <LucideCheckCircle :size="32" />
      </div>
      <div v-else class="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto">
        <LucideAlertCircle :size="32" />
      </div>
      
      <div>
        <h3 class="text-lg font-black text-white">Importação Concluída</h3>
        <p class="text-xs text-slate-500 mt-2">
          {{ results.success }} registos importados com sucesso.
          <span v-if="results.error > 0" class="text-red-400 block mt-1">{{ results.error }} falhas detetadas.</span>
        </p>
      </div>

      <button @click="results = null; file = null" class="btn btn-secondary px-8 h-10 text-[10px] font-black uppercase tracking-widest">
        Fazer Nova Importação
      </button>
    </div>
  </div>
</template>
