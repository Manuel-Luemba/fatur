import { defineStore, skipHydrate } from 'pinia'
import { ref } from 'vue'

export const useUIStore = defineStore('ui', () => {
  const modal = ref({
    show: false,
    title: '',
    message: '',
    type: 'info' as 'info' | 'warning' | 'danger' | 'success',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    hideCancel: false,
    onConfirm: () => {},
    onCancel: () => {}
  })

  function showAlert(title: string, message: string, type: any = 'info') {
    modal.value = {
      show: true,
      title,
      message,
      type,
      confirmText: 'OK',
      cancelText: '',
      hideCancel: true,
      onConfirm: () => { modal.value.show = false },
      onCancel: () => { modal.value.show = false }
    }
  }

  function showConfirm(title: string, message: string, onConfirm: () => void, type: any = 'info', confirmText = 'Confirmar') {
    modal.value = {
      show: true,
      title,
      message,
      type,
      confirmText,
      cancelText: 'Cancelar',
      hideCancel: false,
      onConfirm: () => {
        onConfirm()
        modal.value.show = false
      },
      onCancel: () => {
        modal.value.show = false
      }
    }
  }

  return {
    // Usamos skipHydrate para evitar que o Nuxt tente serializar as funções onConfirm/onCancel
    // que causam o erro "Cannot stringify a function"
    modal: skipHydrate(modal),
    showAlert,
    showConfirm
  }
})
