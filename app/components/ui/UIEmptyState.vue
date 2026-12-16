<script setup lang="ts">
defineProps<{
  title: string
  description?: string
  icon?: any
}>()
</script>

<template>
  <div class="py-24 text-center animate-slide-up">
    <div v-if="icon" class="w-20 h-20 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center mx-auto mb-6 text-slate-800">
      <component :is="icon" :size="40" stroke-width="1.5" />
    </div>
    <h3 class="text-lg font-bold text-[var(--text-main)] italic">{{ title }}</h3>
    <p v-if="description" class="text-sm text-slate-500 max-w-xs mx-auto mt-2">{{ description }}</p>
    <div class="mt-8">
      <slot name="actions"></slot>
    </div>
  </div>
</template>
