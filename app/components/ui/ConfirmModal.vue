<script setup lang="ts">
import { ref } from 'vue'
import { LucideAlertCircle, LucideCheck, LucideX } from 'lucide-vue-next'

const props = defineProps<{
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'danger' | 'warning' | 'info' | 'success'
  requireReason?: boolean
}>()

const emit = defineEmits<{
  (e: 'confirm', reason?: string): void
  (e: 'cancel'): void
}>()

const reason = ref('')
const error = ref('')

const handleConfirm = () => {
  if (props.requireReason && reason.value.trim().length < 5) {
    error.value = 'O motivo deve ter pelo menos 5 caracteres.'
    return
  }
  emit('confirm', props.requireReason ? reason.value : undefined)
}
</script>

<template>
  <div class="fixed inset-0 z-[200] flex items-center justify-center p-6">
    <div class="absolute inset-0 bg-black/80 backdrop-blur-sm" @click="emit('cancel')"></div>
    <div class="card w-full max-w-md bg-[#12151c] border-white/10 shadow-2xl relative animate-slide-up space-y-6">
      
      <div class="flex items-start gap-4">
        <div :class="[
          'p-3 rounded-2xl flex-shrink-0',
          type === 'danger' ? 'bg-rose-500/10 text-rose-500' :
          type === 'warning' ? 'bg-amber-500/10 text-amber-500' :
          type === 'success' ? 'bg-emerald-500/10 text-emerald-500' :
          'bg-indigo-500/10 text-indigo-500'
        ]">
          <LucideAlertCircle :size="24" />
        </div>
        <div>
          <h3 class="text-xl font-black text-white tracking-tighter">{{ title }}</h3>
          <p class="text-sm text-slate-400 mt-1 leading-relaxed">{{ message }}</p>
        </div>
      </div>

      <div v-if="requireReason" class="space-y-2">
        <label class="text-[10px] font-black uppercase tracking-widest text-slate-500">Motivo</label>
        <textarea 
          v-model="reason"
          rows="3"
          placeholder="Escreva o motivo da anulação..."
          class="input-field w-full resize-none"
        ></textarea>
        <p v-if="error" class="text-xs text-rose-500 font-medium">{{ error }}</p>
      </div>

      <div class="flex gap-3 justify-end pt-4 border-t border-white/5">
        <button @click="emit('cancel')" class="btn bg-white/5 text-white hover:bg-white/10 px-6">
          {{ cancelText || 'Cancelar' }}
        </button>
        <button 
          @click="handleConfirm" 
          :class="[
            'btn px-6',
            type === 'danger' ? 'bg-rose-600 hover:bg-rose-700 text-white' :
            'bg-indigo-600 hover:bg-indigo-700 text-white'
          ]"
        >
          <LucideCheck :size="16" class="mr-2" />
          {{ confirmText || 'Confirmar' }}
        </button>
      </div>

      <button @click="emit('cancel')" class="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors">
        <LucideX :size="16" />
      </button>
    </div>
  </div>
</template>
