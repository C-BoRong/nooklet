<script setup lang="ts">
import SmartImage from '@/components/SmartImage.vue'
import type { Game } from '@/types/content'

defineProps<{
  game: Game
}>()
</script>

<template>
  <RouterLink
    :to="`/game/${game.slug}`"
    class="capsule"
    :aria-label="`查看《${game.title}》详情${game.platform ? `，平台：${game.platform}` : ''}`"
  >
    <span class="capsule__frame">
      <SmartImage class="capsule__art" :src="game.cover" :alt="`《${game.title}》封面`" loading="lazy" />
    </span>
    <span class="capsule__body">
      <span class="capsule__title">{{ game.title }}</span>
      <span v-if="game.platform || game.version" class="capsule__meta">
        {{ [game.platform, game.version].filter(Boolean).join(' · ') }}
      </span>
      <span v-if="game.tags.length" class="capsule__tags">
        <span v-for="tag in game.tags.slice(0, 3)" :key="tag" class="tag">{{ tag }}</span>
      </span>
    </span>
  </RouterLink>
</template>
