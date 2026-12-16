<script setup lang="ts">
const props = defineProps<{
  variant?: 'success' | 'warning' | 'error' | 'info' | 'indigo' | 'slate'
  size?: 'xs' | 'sm' | 'md'
}>()

const variants = {
  success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  warning: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  error: 'bg-red-500/10 text-red-400 border-red-500/20',
  info: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  indigo: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  slate: 'bg-slate-500/10 text-slate-400 border-slate-500/20'
}

const sizes = {
  xs: 'px-1.5 py-0.5 text-[8px]',
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-3 py-1 text-xs'
}
</script>

<template>
  <span 
    class="inline-flex items-center rounded-full font-black uppercase tracking-widest border transition-all"
    :class="[variants[variant || 'slate'], sizes[size || 'sm']]"
  >
    <slot />
  </span>
</template>
