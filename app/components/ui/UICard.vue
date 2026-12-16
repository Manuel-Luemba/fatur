<script setup lang="ts">
defineProps<{
  hover?: boolean
  glass?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}>()

const paddings = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8'
}
</script>

<template>
  <div 
    class="card overflow-hidden"
    :class="[
      paddings[padding || 'md'],
      hover ? 'hover:translate-y-[-4px] hover:shadow-premium' : '',
      glass ? 'glass' : 'bg-[var(--bg-deep)]/40 border-white/5'
    ]"
  >
    <slot />
  </div>
</template>
