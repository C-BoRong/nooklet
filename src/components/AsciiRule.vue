<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    char?: string
  }>(),
  { char: '-' },
)

const fill = computed(() => props.char.repeat(260))
</script>

<template>
  <div class="ascii-rule" aria-hidden="true">
    <span class="ascii-rule__cap">+</span>
    <span class="ascii-rule__fill">{{ fill }}</span>
    <span class="ascii-rule__cap">+</span>
  </div>
</template>
