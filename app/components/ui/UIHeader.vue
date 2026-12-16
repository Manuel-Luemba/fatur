<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  icon?: any
  accent?: string
}>()
</script>

<template>
  <header class="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10">
    <div class="space-y-2">
      <div v-if="subtitle || icon" class="flex items-center gap-3 text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2">
        <div class="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
          <component :is="icon" v-if="icon" :size="12" />
        </div>
        {{ subtitle }}
      </div>
      <h1 class="text-4xl font-black tracking-tighter text-white">
        <template v-if="accent">
          {{ title.split(accent)[0] }}<span class="text-premium-gradient">{{ accent }}</span>{{ title.split(accent)[1] }}
        </template>
        <template v-else>
          {{ title }}
        </template>
      </h1>
      <div class="max-w-2xl">
        <slot name="description"></slot>
      </div>
    </div>
    
    <div class="flex items-center gap-4">
      <slot name="actions"></slot>
    </div>
  </header>
</template>
