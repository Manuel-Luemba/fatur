<template>
  <div class="card p-0 overflow-hidden bg-gradient-to-br from-[var(--bg-deep)] to-indigo-950/20 border-indigo-500/10">
    <div class="p-6 border-b border-white/5 flex items-center gap-4">
      <div class="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
        <LucideBrainCircuit :size="20" />
      </div>
      <div>
        <h3 class="text-sm font-black text-white uppercase tracking-widest">Inteligência Financeira</h3>
        <p class="text-[10px] text-slate-500 font-medium">Análise e sugestões da sua performance atual.</p>
      </div>
    </div>
    <div class="p-6 space-y-4">
      <div 
        v-for="(insight, idx) in analyticsStore.smartInsights" 
        :key="idx" 
        class="flex gap-4 items-start p-4 rounded-2xl border bg-white/[0.02]"
        :class="{
          'border-emerald-500/20': insight.type === 'positive',
          'border-rose-500/20': insight.type === 'danger',
          'border-amber-500/20': insight.type === 'warning',
          'border-indigo-500/20': insight.type === 'info',
        }"
      >
        <div 
          class="shrink-0 p-2 rounded-xl mt-0.5"
          :class="{
            'bg-emerald-500/10 text-emerald-400': insight.type === 'positive',
            'bg-rose-500/10 text-rose-400': insight.type === 'danger',
            'bg-amber-500/10 text-amber-400': insight.type === 'warning',
            'bg-indigo-500/10 text-indigo-400': insight.type === 'info',
          }"
        >
          <LucideTrendingUp v-if="insight.type === 'positive'" :size="16" />
          <LucideAlertTriangle v-else-if="insight.type === 'warning' || insight.type === 'danger'" :size="16" />
          <LucideInfo v-else :size="16" />
        </div>
        <p class="text-xs text-slate-300 leading-relaxed font-medium">
          {{ insight.text }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LucideBrainCircuit, LucideTrendingUp, LucideAlertTriangle, LucideInfo } from 'lucide-vue-next'
import { useAnalyticsStore } from '~/stores/analytics'

const analyticsStore = useAnalyticsStore()
</script>
