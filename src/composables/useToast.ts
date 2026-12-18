import { ref } from 'vue'

const toastMessage = ref('')
let timer: number | null = null

export function showToast(message: string, duration = 2200): void {
  toastMessage.value = message
  if (timer !== null) window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    toastMessage.value = ''
    timer = null
  }, duration)
}

export function useToast() {
  return { toastMessage, showToast }
}
