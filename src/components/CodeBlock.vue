<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ code: string; language?: string }>()

const copied = ref(false)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = props.code
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    try {
      document.execCommand('copy')
    } catch {
      /* 忽略 */
    }
    document.body.removeChild(ta)
  }
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1600)
}
</script>

<template>
  <div class="code-block">
    <div class="code-block__head">
      <span>{{ language || '代码' }}</span>
      <button type="button" class="code-block__copy" @click="copy">
        {{ copied ? '[已复制]' : '[复制]' }}
      </button>
    </div>
    <pre><code>{{ code }}</code></pre>
  </div>
</template>
