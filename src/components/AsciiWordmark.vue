<script setup lang="ts">
import { computed } from 'vue'

/**
 * Block-pixel ASCII 字标（opencode.ai 设计系统：品牌字标永远是块状字符画，不用矢量 logo）。
 * 每个字母 5×5 字符格，横向拼接后等宽渲染。
 */
const FONT: Record<string, string[]> = {
  N: ['█   █', '██  █', '█ █ █', '█  ██', '█   █'],
  O: [' ███ ', '█   █', '█   █', '█   █', ' ███ '],
  K: ['█   █', '█  █ ', '███  ', '█  █ ', '█   █'],
  L: ['█    ', '█    ', '█    ', '█    ', '█████'],
  E: ['█████', '█    ', '████ ', '█    ', '█████'],
  T: ['█████', '  █  ', '  █  ', '  █  ', '  █  '],
  U: ['█   █', '█   █', '█   █', '█   █', ' ███ '],
  R: ['████ ', '█   █', '████ ', '█  █ ', '█   █'],
  W: ['█   █', '█   █', '█ █ █', '██ ██', '█   █'],
}

const props = withDefaults(
  defineProps<{
    word?: string
    size?: 'nav' | 'hero' | 'footer'
  }>(),
  { word: 'NOOKLET', size: 'nav' },
)

const art = computed(() => {
  const chars = props.word.toUpperCase().split('').filter((ch) => FONT[ch])
  const rows: string[] = []
  for (let r = 0; r < 5; r++) {
    rows.push(chars.map((ch) => FONT[ch][r]).join(' '))
  }
  return rows.join('\n')
})
</script>

<template>
  <span class="ascii-wordmark" :class="`ascii-wordmark--${size}`" role="img" :aria-label="word">
    <pre class="ascii-wordmark__art" aria-hidden="true">{{ art }}</pre>
  </span>
</template>
