<script setup lang="ts">
import { LucidePieChart } from 'lucide-vue-next'

const props = defineProps<{
  stats: { paid: number, pending: number, canceled: number }
}>()

const chartOptions = {
  chart: {
    type: 'donut',
    background: 'transparent'
  },
  labels: ['Liquidadas', 'Pendentes', 'Anuladas'],
  colors: ['#10b981', '#f59e0b', '#f43f5e'],
  stroke: { show: false },
  legend: {
    position: 'bottom',
    horizontalAlign: 'center',
    labels: {
      colors: '#94a3b8'
    },
    markers: {
      radius: 12
    },
    itemMargin: {
      horizontal: 10,
      vertical: 5
    }
  },
  plotOptions: {
    pie: {
      donut: {
        size: '75%',
        labels: {
          show: true,
          name: {
            show: true,
            fontSize: '10px',
            fontWeight: 800,
            color: '#64748b',
            offsetY: -5
          },
          value: {
            show: true,
            fontSize: '20px',
            fontWeight: 900,
            color: '#f8fafc',
            offsetY: 5,
            formatter: (val: string) => val
          },
          total: {
            show: true,
            label: 'TOTAL',
            color: '#64748b',
            formatter: (w: any) => {
              return w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0)
            }
          }
        }
      }
    }
  },
  dataLabels: { enabled: false },
  tooltip: { theme: 'dark' }
}

const series = computed(() => [
  props.stats.paid,
  props.stats.pending,
  props.stats.canceled
])
</script>

<template>
  <div class="card p-6 bg-[var(--bg-deep)]/40 flex flex-col h-full">
    <div class="flex items-center gap-3 mb-8">
      <div class="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
        <LucidePieChart :size="18" />
      </div>
      <div>
        <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em]">Saúde Fiscal</h3>
        <p class="text-[10px] text-slate-500 font-medium">Distribuição de documentos por estado.</p>
      </div>
    </div>

    <div class="flex-1 flex items-center justify-center min-h-[250px]">
      <ClientOnly>
        <apexchart
          type="donut"
          width="100%"
          :options="chartOptions"
          :series="series"
        />
      </ClientOnly>
    </div>
  </div>
</template>
