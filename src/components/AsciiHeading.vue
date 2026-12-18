<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    level?: 2 | 3
    id?: string
    marker?: string
    meta?: string
  }>(),
  { level: 2, marker: '[+]' },
)
</script>

<template>
  <div class="ascii-heading">
    <component :is="level === 3 ? 'h3' : 'h2'" :id="id" class="ascii-heading__title">
      <span class="ascii-heading__marker" aria-hidden="true">{{ marker }}</span>{{ label }}
    </component>
    <span v-if="meta" class="ascii-heading__meta">{{ meta }}</span>
    <slot name="meta" />
  </div>
</template>
