<script setup lang="ts">
import { LucideTrendingUp, LucideInfo } from 'lucide-vue-next'

const props = defineProps<{
  data: { x: string, y: number }[]
}>()

const chartOptions = {
  chart: {
    id: 'performance-chart',
    toolbar: { show: false },
    sparkline: { enabled: false },
    animations: {
      enabled: true,
      easing: 'easeinout',
      speed: 800
    },
    background: 'transparent'
  },
  colors: ['#6366f1'],
  stroke: {
    curve: 'smooth',
    width: 3
  },
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.45,
      opacityTo: 0.05,
      stops: [20, 100]
    }
  },
  xaxis: {
    type: 'datetime',
    labels: {
      show: true,
      style: {
        colors: '#64748b',
        fontSize: '10px',
        fontWeight: 600
      }
    },
    axisBorder: { show: false },
    axisTicks: { show: false }
  },
  yaxis: {
    labels: {
      show: true,
      style: {
        colors: '#64748b',
        fontSize: '10px',
        fontWeight: 600
      },
      formatter: (val: number) => val.toLocaleString()
    }
  },
  grid: {
    borderColor: 'rgba(255, 255, 255, 0.03)',
    strokeDashArray: 4
  },
  tooltip: {
    theme: 'dark',
    x: { format: 'dd MMM' },
    y: {
      formatter: (val: number) => `${val.toLocaleString()} AOA`
    }
  },
  markers: {
    size: 0,
    hover: { size: 5 }
  }
}

const series = computed(() => [{
  name: 'Faturação',
  data: props.data
}])
</script>

<template>
  <div class="card p-6 bg-[var(--bg-deep)]/40 space-y-6">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
          <LucideTrendingUp :size="18" />
        </div>
        <div>
          <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em]">Evolução de Receitas</h3>
          <p class="text-[10px] text-slate-500 font-medium">Histórico de faturação dos últimos 30 dias.</p>
        </div>
      </div>
      <div class="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/5">
        <LucideInfo :size="12" class="text-slate-500" />
        <span class="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Tempo Real</span>
      </div>
    </div>

    <div class="h-[280px] w-full">
      <ClientOnly>
        <apexchart
          type="area"
          height="100%"
          :options="chartOptions"
          :series="series"
        />
      </ClientOnly>
    </div>
  </div>
</template>
