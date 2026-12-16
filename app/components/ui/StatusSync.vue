<script setup lang="ts">
import { LucideWifi, LucideWifiOff, LucideRefreshCcw, LucideCheckCircle2 } from 'lucide-vue-next'
import { useSyncStore } from '~/stores/sync'

const syncStore = useSyncStore()
</script>

<template>
  <div class="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
    <!-- Pending Sync List -->
    <div v-if="syncStore.hasPending" class="animate-slide-up pointer-events-auto">
      <div class="bg-indigo-600 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-indigo-400/30">
        <LucideRefreshCcw :size="16" class="animate-spin" />
        <div class="flex flex-col">
          <span class="text-[10px] font-black uppercase tracking-widest">Sincronização Pendente</span>
          <span class="text-[9px] opacity-80">{{ syncStore.pendingCount }} item(ns) aguardando conexão</span>
        </div>
      </div>
    </div>

    <!-- Connection Status Pill -->
    <div class="pointer-events-auto">
      <div 
        class="px-4 py-2 rounded-full backdrop-blur-md border shadow-lg flex items-center gap-2 transition-all duration-500"
        :class="syncStore.isOnline 
          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'"
      >
        <div class="relative flex h-2 w-2">
          <span 
            class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            :class="syncStore.isOnline ? 'bg-emerald-400' : 'bg-rose-400'"
          ></span>
          <span 
            class="relative inline-flex rounded-full h-2 w-2"
            :class="syncStore.isOnline ? 'bg-emerald-500' : 'bg-rose-500'"
          ></span>
        </div>
        
        <span class="text-[9px] font-black uppercase tracking-[0.2em]">
          {{ syncStore.isOnline ? 'Sistema Online' : 'Modo Offline' }}
        </span>
        
        <LucideWifi v-if="syncStore.isOnline" :size="12" />
        <LucideWifiOff v-else :size="12" />
      </div>
    </div>
  </div>
</template>
