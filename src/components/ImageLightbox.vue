<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { resolveAsset } from '@/lib/asset'
import type { GalleryImage } from '@/types/content'

const props = defineProps<{
  images: GalleryImage[]
}>()

const openIndex = defineModel<number | null>('index', { default: null })
const closeBtn = ref<HTMLButtonElement | null>(null)

const current = computed(() => {
  if (openIndex.value === null) return null
  return props.images[openIndex.value] || null
})

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function close() {
  openIndex.value = null
}

function go(step: number) {
  if (openIndex.value === null || props.images.length < 2) return
  const total = props.images.length
  openIndex.value = (openIndex.value + step + total) % total
}

function onKeydown(event: KeyboardEvent) {
  if (openIndex.value === null) return
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    go(-1)
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    go(1)
  }
}

function syncBodyLock(open: boolean) {
  if (typeof document === 'undefined') return
  document.body.style.overflow = open ? 'hidden' : ''
}

watch(openIndex, async (value) => {
  syncBodyLock(value !== null)
  if (value !== null) {
    await nextTick()
    closeBtn.value?.focus()
  }
})

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  if (openIndex.value !== null) syncBodyLock(true)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  syncBodyLock(false)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="openIndex !== null && current"
      class="lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="current.caption || current.alt || '图片预览'"
      @click.self="close"
    >
      <div class="lightbox__top">
        <span>图片预览 · Esc 关闭 · ← → 切换</span>
        <button ref="closeBtn" type="button" class="lightbox__close" aria-label="关闭图片预览" @click="close">
          [x] 关闭
        </button>
      </div>
      <div class="lightbox__stage" @click.self="close">
        <button
          type="button"
          class="lightbox__nav lightbox__nav--prev"
          aria-label="上一张图片"
          :disabled="images.length < 2"
          @click="go(-1)"
        >
          ← 上一张
        </button>
        <img
          class="lightbox__img"
          :src="resolveAsset(current.src)"
          :alt="current.alt || current.caption || '游戏截图'"
        />
        <button
          type="button"
          class="lightbox__nav lightbox__nav--next"
          aria-label="下一张图片"
          :disabled="images.length < 2"
          @click="go(1)"
        >
          下一张 →
        </button>
      </div>
      <div class="lightbox__bottom">
        <p class="lightbox__caption">{{ current.caption || current.alt || '' }}</p>
        <p class="lightbox__count">[ {{ pad((openIndex ?? 0) + 1) }} / {{ pad(images.length) }} ]</p>
      </div>
    </div>
  </Teleport>
</template>
