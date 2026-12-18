<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import GameCapsule from '@/components/GameCapsule.vue'
import type { Game } from '@/types/content'

const props = defineProps<{
  games: Game[]
}>()

const PER_PAGE = 3
const AUTO_MS = 7000

const pages = computed(() => {
  const out: Game[][] = []
  for (let i = 0; i < props.games.length; i += PER_PAGE) {
    out.push(props.games.slice(i, i + PER_PAGE))
  }
  return out
})

const pageCount = computed(() => pages.value.length)
const current = ref(0)
const paused = ref(false)
let timer: number | null = null

watch(pageCount, (count) => {
  if (current.value > count - 1) current.value = Math.max(0, count - 1)
})

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function prev() {
  if (current.value > 0) current.value -= 1
}

function next() {
  if (current.value < pageCount.value - 1) current.value += 1
}

function goTo(index: number) {
  current.value = index
}

function stop() {
  if (timer !== null) {
    window.clearInterval(timer)
    timer = null
  }
}

function start() {
  stop()
  if (pageCount.value <= 1) return
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = window.setInterval(() => {
    if (paused.value) return
    current.value = (current.value + 1) % pageCount.value
  }, AUTO_MS)
}

onMounted(start)
onBeforeUnmount(stop)
watch(pages, start)
</script>

<template>
  <div
    class="carousel"
    role="region"
    aria-roledescription="轮播"
    aria-label="精选游戏轮播"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div class="carousel__viewport">
      <div class="carousel__track" :style="{ transform: `translateX(-${current * 100}%)` }">
        <div
          v-for="(page, pi) in pages"
          :key="pi"
          class="carousel__page"
          role="group"
          aria-roledescription="幻灯片"
          :aria-label="`第 ${pi + 1} 页，共 ${pageCount} 页`"
          :aria-hidden="pi !== current"
          :inert="pi !== current"
        >
          <GameCapsule v-for="game in page" :key="game.slug" :game="game" />
        </div>
      </div>
    </div>

    <div class="carousel__footer">
      <div class="carousel__dots" role="group" aria-label="轮播页码">
        <button
          v-for="(page, i) in pages"
          :key="i"
          type="button"
          class="carousel__dot"
          :class="{ 'is-active': i === current }"
          :aria-label="`第 ${i + 1} 页，共 ${pageCount} 页`"
          :aria-current="i === current ? 'true' : undefined"
          @click="goTo(i)"
        >
          {{ pad(i + 1) }}
        </button>
        <span class="carousel__total" aria-hidden="true">/ {{ pad(pageCount) }}</span>
      </div>
      <div class="carousel__nav">
        <button type="button" class="carousel__arrow carousel__arrow--prev" :disabled="current === 0" @click="prev">
          ← 上一页
        </button>
        <button type="button" class="carousel__arrow carousel__arrow--next" :disabled="current >= pageCount - 1" @click="next">
          下一页 →
        </button>
      </div>
    </div>
  </div>
</template>
