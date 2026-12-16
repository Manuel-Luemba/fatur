<template>
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
    <!-- Top Clientes -->
    <div class="card p-6 bg-[var(--bg-deep)]/40 border-white/5">
      <div class="flex items-center gap-3 mb-6">
        <div class="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
          <LucideUsers :size="18" />
        </div>
        <h3 class="text-xs font-black text-white uppercase tracking-widest">Top 5 Clientes (Faturação)</h3>
      </div>
      <div class="space-y-3">
        <div 
          v-for="(client, idx) in analyticsStore.topCustomers" 
          :key="idx" 
          class="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 group"
        >
          <div class="flex items-center gap-3">
            <span class="text-[10px] font-black text-slate-500 w-4">{{ idx + 1 }}.</span>
            <span class="text-xs font-bold text-slate-300 truncate max-w-[150px]">{{ client.name }}</span>
          </div>
          <span class="text-xs font-black text-white tabular-nums">{{ client.total.toLocaleString() }} AOA</span>
        </div>
        <div v-if="analyticsStore.topCustomers.length === 0" class="text-center py-6 text-xs text-slate-500 italic">
          Dados insuficientes.
        </div>
      </div>
    </div>

    <!-- Top Produtos -->
    <div class="card p-6 bg-[var(--bg-deep)]/40 border-white/5">
      <div class="flex items-center gap-3 mb-6">
        <div class="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
          <LucidePackage :size="18" />
        </div>
        <h3 class="text-xs font-black text-white uppercase tracking-widest">Top 5 Produtos (Receita)</h3>
      </div>
      <div class="space-y-3">
        <div 
          v-for="(product, idx) in analyticsStore.topProducts" 
          :key="idx" 
          class="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 group"
        >
          <div class="flex items-center gap-3">
            <span class="text-[10px] font-black text-slate-500 w-4">{{ idx + 1 }}.</span>
            <span class="text-xs font-bold text-slate-300 truncate max-w-[150px]">{{ product.name }}</span>
          </div>
          <span class="text-xs font-black text-white tabular-nums">{{ product.revenue.toLocaleString() }} AOA</span>
        </div>
        <div v-if="analyticsStore.topProducts.length === 0" class="text-center py-6 text-xs text-slate-500 italic">
          Dados insuficientes.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LucideUsers, LucidePackage } from 'lucide-vue-next'
import { useAnalyticsStore } from '~/stores/analytics'

const analyticsStore = useAnalyticsStore()
</script>
