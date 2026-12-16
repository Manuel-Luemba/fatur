<script setup lang="ts">
import { LucideTrophy, LucidePackage } from 'lucide-vue-next'

defineProps<{
  items: { id: string, name: string, total: number }[]
}>()
</script>

<template>
  <div class="card p-6 bg-[var(--bg-deep)]/40 flex flex-col h-full">
    <div class="flex items-center justify-between mb-8">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-amber-500/10 rounded-lg text-amber-400">
          <LucideTrophy :size="18" />
        </div>
        <div>
          <h3 class="text-xs font-black text-[var(--text-main)] uppercase tracking-[0.2em]">Ranking de Vendas</h3>
          <p class="text-[10px] text-slate-500 font-medium">Os itens mais rentáveis do catálogo.</p>
        </div>
      </div>
    </div>

    <div class="space-y-4 flex-1">
      <div v-for="(item, index) in items" :key="item.id" class="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors group">
        <div class="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-xs font-black text-slate-500 group-hover:text-amber-400 transition-colors">
          #{{ index + 1 }}
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-[11px] font-bold text-[var(--text-main)] truncate">{{ item.name }}</p>
          <div class="flex items-center gap-2 mt-0.5">
            <LucidePackage :size="10" class="text-slate-600" />
            <span class="text-[9px] font-black text-slate-500 uppercase tracking-tighter">Produto / Serviço</span>
          </div>
        </div>
        <div class="text-right">
          <p class="text-xs font-black text-emerald-400 font-mono">{{ item.total.toLocaleString() }}</p>
          <p class="text-[8px] font-bold text-slate-600 uppercase">AOA Total</p>
        </div>
      </div>

      <div v-if="items.length === 0" class="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
        <div class="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-slate-700">
          <LucideTrophy :size="20" />
        </div>
        <p class="text-[10px] text-slate-600 font-medium italic">Sem dados de vendas registados ainda.</p>
      </div>
    </div>
  </div>
</template>
