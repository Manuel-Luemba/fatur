<template>
  <div class="px-8 py-10 space-y-8 animate-slide-up transition-colors duration-300">
    <UIHeader 
      title="Conformidade AGT" 
      accent="Fiscalidade"
      subtitle="Exportação SAF-T (AO) & Apuramento de IVA"
      :icon="LucideShieldCheck"
    >
      <template #description>
        <p class="text-[var(--text-secondary)] text-sm font-medium">
          Garanta a conformidade legal da sua empresa perante a Administração Geral Tributária.
        </p>
      </template>
      <template #actions>
         <div class="flex items-center gap-2 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
            <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span class="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Software Certificado nº 000/AGT/2026</span>
         </div>
      </template>
    </UIHeader>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Content -->
      <div class="lg:col-span-2 space-y-6">
        <UICard padding="lg" class="bg-[var(--bg-surface)] border-white/5 shadow-2xl">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div class="space-y-1">
              <h3 class="text-sm font-black text-white uppercase tracking-widest">Exportar SAF-T (AO)</h3>
              <p class="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Selecione o período para gerar o ficheiro fiscal</p>
            </div>
            <div class="flex items-center gap-3">
              <select v-model="saftMonth" class="bg-black/20 border border-white/5 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white focus:outline-none">
                <option v-for="(m, i) in months" :key="i" :value="i + 1">{{ m }}</option>
              </select>
              <select v-model="saftYear" class="bg-black/20 border border-white/5 rounded-lg px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-white focus:outline-none">
                <option :value="2024">2024</option>
                <option :value="2025">2025</option>
                <option :value="2026">2026</option>
              </select>
            </div>
          </div>

          <div class="mt-8 p-6 bg-[var(--bg-deep)]/50 rounded-2xl border border-dashed border-white/10">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                <LucideFileCode :size="20" />
              </div>
              <div class="flex-1">
                <p class="text-xs font-bold text-white">SAFT_AO_{{ saftYear }}_{{ saftMonth.toString().padStart(2, '0') }}.xml</p>
                <p class="text-[10px] text-slate-500 uppercase font-black">Pronto para exportação</p>
              </div>
              <button @click="exportSAFT" :disabled="isExporting" class="btn btn-primary h-9 px-4 disabled:opacity-50">
                <LucideDownload :size="14" />
                <span class="text-xs">{{ isExporting ? 'A Gerar...' : 'Descarregar' }}</span>
              </button>
            </div>
          </div>
        </UICard>

        <UICard padding="lg" class="bg-[var(--bg-deep)]/40 border-white/5">
           <h3 class="text-white font-bold mb-4">Mapas Mensais de Vendas</h3>
           <div class="overflow-x-auto">
             <table class="modern-table">
               <thead>
                 <tr>
                   <th class="text-slate-500">Mês/Ano</th>
                   <th class="text-slate-500">Documentos</th>
                   <th class="text-right text-slate-500">Total Facturado</th>
                   <th class="text-right text-slate-500">Ações</th>
                 </tr>
               </thead>
               <tbody>
                 <tr v-for="report in reportsHistory" :key="report.period" class="hover:bg-white/[0.02] transition-colors">
                   <td class="text-white font-medium text-xs">{{ report.period }}</td>
                   <td class="text-slate-400 text-xs">{{ report.docs }} faturas</td>
                   <td class="text-right font-mono font-bold text-white text-xs">{{ report.total.toLocaleString() }} AOA</td>
                   <td class="text-right">
                     <button class="p-2 text-slate-500 hover:text-white transition-colors">
                       <LucideEye :size="14" />
                     </button>
                   </td>
                 </tr>
               </tbody>
             </table>
           </div>
        </UICard>
      </div>

      <!-- Quick Stats & Compliance -->
      <div class="space-y-6">
        <UICard padding="md" class="bg-emerald-500/5 border-emerald-500/10">
          <div class="flex items-center gap-3 mb-4">
             <div class="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-white">
               <LucideCheckCheck :size="18" />
             </div>
             <h4 class="text-emerald-400 text-xs font-black uppercase tracking-widest">Estado AGT</h4>
          </div>
          <p class="text-white text-sm font-bold">Software Certificado</p>
          <p class="text-slate-500 text-[10px] mt-1 italic uppercase font-black">Nº Certificado: 231/AGT/2024</p>
          <div class="mt-4 pt-4 border-t border-emerald-500/10">
             <div class="flex justify-between text-[10px] font-bold">
                <span class="text-slate-400 uppercase">Integridade de Dados</span>
                <span class="text-emerald-400">100%</span>
             </div>
             <div class="w-full h-1 bg-emerald-500/20 rounded-full mt-1">
                <div class="w-full h-full bg-emerald-500 rounded-full"></div>
             </div>
          </div>
        </UICard>

        <UICard padding="md" class="bg-indigo-500/5 border-indigo-500/10">
           <h4 class="text-indigo-400 text-xs font-black uppercase tracking-widest mb-4">IVA a Pagar (Corrente)</h4>
           <div class="space-y-3">
              <div class="flex justify-between items-center">
                 <span class="text-slate-500 text-xs">IVA Liquidado</span>
                 <span class="text-white font-mono font-bold text-xs">1.250.000,00</span>
              </div>
              <div class="flex justify-between items-center">
                 <span class="text-slate-500 text-xs">IVA Dedutível</span>
                 <span class="text-white font-mono font-bold text-xs text-rose-400">- 450.000,00</span>
              </div>
              <div class="pt-2 border-t border-white/5 flex justify-between items-center">
                 <span class="text-indigo-400 font-black text-xs uppercase tracking-widest">Saldo a Pagar</span>
                 <span class="text-white font-mono font-black text-lg">800.000,00</span>
              </div>
           </div>
        </UICard>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { 
  LucideShieldCheck, 
  LucideFileCode, 
  LucideDownload, 
  LucideEye, 
  LucideCheckCheck 
} from 'lucide-vue-next'
import UIHeader from '~/components/ui/UIHeader.vue'
import UICard from '~/components/ui/UICard.vue'
import UIBadge from '~/components/ui/UIBadge.vue'

const saftMonth = ref(new Date().getMonth() + 1)
const saftYear = ref(new Date().getFullYear())
const isExporting = ref(false)

const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const reportsHistory = [
  { period: 'Outubro 2026', docs: 124, total: 4500000 },
  { period: 'Setembro 2026', docs: 98, total: 3200000 },
  { period: 'Agosto 2026', docs: 145, total: 5100000 },
]

const exportSAFT = async () => {
  try {
    isExporting.value = true
    const monthStr = saftMonth.value.toString().padStart(2, '0')
    const lastDay = new Date(saftYear.value, saftMonth.value, 0).getDate()
    const startDate = `${saftYear.value}-${monthStr}-01`
    const endDate = `${saftYear.value}-${monthStr}-${lastDay}`

    const response = await fetch(`/api/reports/saft?startDate=${startDate}&endDate=${endDate}`)
    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.message || 'Erro ao gerar SAF-T')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `SAFT_AO_${saftYear.value}_${monthStr}.xml`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  } catch (err: any) {
    alert(`Erro ao exportar SAF-T: ${err.message}`)
  } finally {
    isExporting.value = false
  }
}

definePageMeta({
  middleware: 'auth'
})
</script>

<style scoped>
.modern-table th { @apply py-4 px-6 text-[9px] font-black uppercase tracking-widest bg-white/[0.01]; }
.modern-table td { @apply py-5 px-6 border-transparent transition-all; }
</style>
