<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { biliPlayerUrl } from '@/lib/bilibili'
import { resolveAsset } from '@/lib/asset'
import type { BiliVideo } from '@/types/content'

const props = defineProps<{
  video: BiliVideo
  caption?: string
}>()

const loaded = ref(false)

watch(
  () => props.video.bvid,
  () => {
    loaded.value = false
  },
)

const title = computed(() => props.video.title || `B站视频 ${props.video.bvid}`)
const cover = computed(() => (props.video.cover ? resolveAsset(props.video.cover) : ''))
const playerUrl = computed(() => biliPlayerUrl(props.video))
const stageStyle = computed(() => (cover.value ? { backgroundImage: `url("${cover.value}")` } : {}))
</script>

<template>
  <figure class="bili">
    <div class="bili__stage" :style="stageStyle">
      <iframe
        v-if="loaded"
        :src="playerUrl"
        :title="title"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
        referrerpolicy="no-referrer"
      ></iframe>
      <button
        v-else
        type="button"
        class="bili__poster"
        :class="{ 'bili__poster--has-cover': Boolean(cover) }"
        :aria-label="`播放视频：${title}（点击后加载 B站 播放器）`"
        @click="loaded = true"
      >
        <span class="bili__play" aria-hidden="true">▶ 播放视频</span>
        <span class="bili__poster-text">{{ title }}</span>
        <span class="bili__poster-sub">点击后加载 B站 播放器，不会提前请求第三方</span>
      </button>
    </div>
    <div class="bili__bar">
      <span>{{ video.credit ? `视频来源：${video.credit}` : 'B站视频' }}</span>
      <a class="bili__ext" :href="video.url" target="_blank" rel="noopener noreferrer">
        在 B站打开 ↗
      </a>
    </div>
    <figcaption v-if="caption" class="bili__caption">{{ caption }}</figcaption>
  </figure>
</template>
