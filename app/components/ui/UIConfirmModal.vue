<script setup lang="ts">
import { LucideAlertCircle, LucideHelpCircle, LucideCheckCircle2, LucideXCircle, LucideX } from 'lucide-vue-next'

interface Props {
  show: boolean
  title: string
  message: string
  type?: 'info' | 'warning' | 'danger' | 'success'
  confirmText?: string
  cancelText?: string
  hideCancel?: boolean
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  type: 'info',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  hideCancel: false,
  loading: false
})

const emit = defineEmits(['confirm', 'cancel'])

const icons = {
  info: LucideHelpCircle,
  warning: LucideAlertCircle,
  danger: LucideXCircle,
  success: LucideCheckCircle2
}

const colors = {
  info: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  warning: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  danger: 'text-rose-400 bg-rose-500/10 border-rose-500/20',
  success: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
}

const btnColors = {
  info: 'btn-primary',
  warning: 'bg-amber-600 hover:bg-amber-700 text-white shadow-amber-500/20',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20',
  success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="show" class="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-black/80 backdrop-blur-md" @click="emit('cancel')"></div>
        
        <!-- Modal Content -->
        <div class="relative w-full max-w-sm bg-[#0a0c12] border border-white/5 rounded-[32px] shadow-2xl overflow-hidden animate-scale-in">
          <div class="p-8 space-y-6">
            <!-- Icon & Close -->
            <div class="flex items-start justify-between">
              <div :class="['p-3 rounded-2xl border', colors[type]]">
                <component :is="icons[type]" :size="24" stroke-width="2.5" />
              </div>
              <button @click="emit('cancel')" class="text-slate-600 hover:text-white transition-colors">
                <LucideX :size="20" />
              </button>
            </div>

            <!-- Text -->
            <div class="space-y-2">
              <h3 class="text-lg font-black text-white uppercase tracking-widest">{{ title }}</h3>
              <p class="text-xs text-slate-400 font-medium leading-relaxed">{{ message }}</p>
            </div>

            <!-- Actions -->
            <div :class="['grid gap-3 pt-2', hideCancel ? 'grid-cols-1' : 'grid-cols-2']">
              <button v-if="!hideCancel" @click="emit('cancel')" class="btn btn-secondary h-12 !rounded-2xl border-white/5">
                <span class="text-xs font-black uppercase tracking-widest">{{ cancelText }}</span>
              </button>
              <button 
                @click="emit('confirm')" 
                :disabled="loading"
                :class="['btn h-12 !rounded-2xl shadow-xl transition-all', btnColors[type]]"
              >
                <span class="text-xs font-black uppercase tracking-widest">{{ confirmText }}</span>
              </button>
            </div>
          </div>
          
          <!-- Subtle Gradient Line -->
          <div class="h-1 w-full bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent"></div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.animate-scale-in {
  animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95) translateY(10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
</style>
