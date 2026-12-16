<script setup lang="ts">
import { computed } from 'vue'
import { LucideLineChart, LucideInfo } from 'lucide-vue-next'
import { useAnalyticsStore } from '~/stores/analytics'

const analyticsStore = useAnalyticsStore()

const chartOptions = computed(() => {
  return {
    chart: {
      id: 'predictive-cashflow',
      toolbar: { show: false },
      background: 'transparent',
      animations: { enabled: true }
    },
    colors: ['#10b981', '#6366f1'], // Green for history, Indigo for prediction
    stroke: {
      curve: 'smooth',
      width: [3, 3],
      dashArray: [0, 5] // Solid line for history, Dashed for prediction
    },
    xaxis: {
      type: 'datetime',
      labels: {
        style: { colors: '#64748b', fontSize: '10px', fontWeight: 600 }
      },
      axisBorder: { show: false },
      axisTicks: { show: false }
    },
    yaxis: {
      labels: {
        style: { colors: '#64748b', fontSize: '10px', fontWeight: 600 },
        formatter: (val: number) => val.toLocaleString()
      }
    },
    grid: {
      borderColor: 'rgba(255, 255, 255, 0.03)',
      strokeDashArray: 4
    },
    dataLabels: { enabled: false },
    tooltip: {
      theme: 'dark',
      y: { formatter: (val: number) => `${val.toLocaleString()} AOA` }
    },
    legend: {
      labels: { colors: '#94a3b8' },
      position: 'top',
      horizontalAlign: 'right'
    }
  }
})

const series = computed(() => {
  const data = analyticsStore.predictiveCashflow
  const historyData = data.filter(d => !d.isPrediction).map(d => ({ x: d.x, y: d.y }))
  const predictedData = data.filter(d => d.isPrediction).map(d => ({ x: d.x, y: d.y }))

  // Conectar as linhas: o último ponto real é o primeiro da previsão
  if (historyData.length > 0 && predictedData.length > 0) {
    predictedData.unshift(historyData[historyData.length - 1])
  }

  return [
    { name: 'Histórico (Real)', data: historyData },
    { name: 'Projeção (30 Dias)', data: predictedData }
  ]
})
</script>

<template>
  <div class="card p-6 bg-[var(--bg-deep)]/40 border-white/5 space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
          <LucideLineChart :size="18" />
        </div>
        <div>
          <h3 class="text-xs font-black text-white uppercase tracking-[0.2em]">Previsão de Tesouraria</h3>
          <p class="text-[10px] text-slate-500 font-medium">Fluxo de caixa projetado com base em médias diárias.</p>
        </div>
      </div>
      <div class="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
        <LucideInfo :size="12" class="text-slate-500" />
        <span class="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Regressão Linear</span>
      </div>
    </div>

    <div class="h-[300px] w-full">
      <ClientOnly>
        <apexchart
          type="line"
          height="100%"
          :options="chartOptions"
          :series="series"
        />
      </ClientOnly>
    </div>
  </div>
</template>
