<script setup lang="ts">
import { ref, watch } from 'vue'
import { resolveAsset } from '@/lib/asset'

const props = withDefaults(defineProps<{ src?: string; alt?: string }>(), {
  src: '',
  alt: '',
})

const fallback = resolveAsset('/images/placeholder.svg')
const current = ref(props.src ? resolveAsset(props.src) : fallback)

watch(
  () => props.src,
  (value) => {
    current.value = value ? resolveAsset(value) : fallback
  },
)

function onError() {
  if (current.value !== fallback) current.value = fallback
}
</script>

<template>
  <img :src="current" :alt="alt" decoding="async" @error="onError" />
</template>
