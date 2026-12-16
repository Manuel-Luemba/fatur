<script setup lang="ts">
import { LucideX } from 'lucide-vue-next'

defineProps<{
  show: boolean
  title: string
  subtitle?: string
}>()

const emit = defineEmits(['close'])

const close = () => {
  emit('close')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="show" class="fixed inset-0 z-[60] flex justify-end">
        <!-- Backdrop -->
        <div 
          class="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-fade-in" 
          @click="close"
        ></div>

        <!-- Panel -->
        <div 
          class="relative w-full max-w-lg h-full bg-slate-900 border-l border-white/5 shadow-2xl flex flex-col animate-slide-in"
        >
          <!-- Header -->
          <div class="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-slate-900/50 backdrop-blur-xl sticky top-0 z-10">
            <div>
              <h2 class="text-xl font-bold text-white">{{ title }}</h2>
              <p v-if="subtitle" class="text-xs text-slate-500 mt-0.5">{{ subtitle }}</p>
            </div>
            <button 
              @click="close" 
              class="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-all"
            >
              <LucideX :size="20" />
            </button>
          </div>

          <!-- Content -->
          <div class="flex-1 overflow-y-auto p-8 custom-scrollbar">
            <slot />
          </div>

          <!-- Footer -->
          <div v-if="$slots.footer" class="px-8 py-6 border-t border-white/5 bg-slate-900/80 backdrop-blur-xl">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

/* Base fade transition for the Teleport content */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
