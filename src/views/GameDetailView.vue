<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import AsciiHeading from '@/components/AsciiHeading.vue'
import BiliPlayer from '@/components/BiliPlayer.vue'
import ContentRenderer from '@/components/ContentRenderer.vue'
import ImageLightbox from '@/components/ImageLightbox.vue'
import SmartImage from '@/components/SmartImage.vue'
import { safeUrl } from '@/lib/asset'
import {
  collectZoomImages,
  getGame,
  mainDownload,
  otherDownloads,
  site,
} from '@/lib/content'
import type { DownloadItem } from '@/types/content'

const route = useRoute()
const game = computed(() => {
  const slug = String(route.params.slug || '')
  return slug ? getGame(slug) : undefined
})

watchEffect(() => {
  if (typeof document === 'undefined') return
  const base = `${site.name} ${site.nameCn}`
  document.title = game.value ? `${game.value.title} · ${base}` : `游戏不存在 · ${base}`
})

const mainDl = computed<DownloadItem | undefined>(() => (game.value ? mainDownload(game.value) : undefined))
const others = computed<DownloadItem[]>(() => (game.value ? otherDownloads(game.value) : []))

const metaItems = computed(() => {
  const g = game.value
  if (!g) return []
  return [g.platform, g.version, g.releaseDate, g.developer].filter(Boolean)
})

const safeAccent = computed(() => {
  const raw = game.value?.accent || ''
  return /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : '#66c0f4'
})

const facts = computed(() => {
  const g = game.value
  if (!g) return []
  const rows: Array<{ label: string; value: string }> = []
  if (g.platform) rows.push({ label: '平台', value: g.platform })
  if (g.version) rows.push({ label: '版本', value: g.version })
  if (g.releaseDate) rows.push({ label: '发布日期', value: g.releaseDate })
  if (g.developer) rows.push({ label: '开发者', value: g.developer })
  if (g.size) rows.push({ label: '大小', value: g.size })
  if (g.format) rows.push({ label: '格式', value: g.format })
  return rows
})

function downloadMeta(item: DownloadItem): string {
  return [item.platform, item.version, item.size, item.format].filter(Boolean).join(' · ')
}

const zoomImages = computed(() => (game.value ? collectZoomImages(game.value) : []))
const lightboxIndex = ref<number | null>(null)

function openZoom(src: string) {
  const idx = zoomImages.value.findIndex((image) => image.src === src)
  lightboxIndex.value = idx >= 0 ? idx : null
}
</script>

<template>
  <article v-if="game" class="detail">
    <div class="container container--narrow detail-page">
      <nav class="breadcrumb" aria-label="面包屑导航">
        <RouterLink to="/">~</RouterLink>
        <span class="breadcrumb__sep" aria-hidden="true">&gt;</span>
        <RouterLink to="/games">games</RouterLink>
        <span class="breadcrumb__sep" aria-hidden="true">&gt;</span>
        <span class="breadcrumb__current" aria-current="page">{{ game.slug }}</span>
      </nav>

      <header class="detail-head">
        <p class="eyebrow">
          <span class="prompt-sign" aria-hidden="true">$</span> cat games/{{ game.slug }}.json
          <span class="detail-accent" :style="{ color: safeAccent }" aria-hidden="true">■</span>
        </p>
        <h1 class="detail-title">{{ game.title }}</h1>
        <p v-if="game.subtitle" class="detail-subtitle">{{ game.subtitle }}</p>
        <p v-if="game.summary" class="detail-summary">{{ game.summary }}</p>

        <p v-if="metaItems.length" class="detail-meta">
          <template v-for="(item, i) in metaItems" :key="item">
            <span v-if="i > 0" class="detail-meta__sep" aria-hidden="true">/</span>
            <span>{{ item }}</span>
          </template>
        </p>

        <div v-if="game.tags.length" class="detail-tags">
          <span v-for="tag in game.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>

        <div v-if="mainDl" class="detail-actions">
          <a
            class="btn btn-primary btn-lg"
            :href="safeUrl(mainDl.url)"
            target="_blank"
            rel="noopener noreferrer"
          >
            ↓ {{ mainDl.label }}
          </a>
          <span class="detail-actions__hint">
            将在新标签页打开预设网址<template v-if="mainDl.size"> · {{ mainDl.size }}</template><template v-if="mainDl.format"> · {{ mainDl.format }}</template>
          </span>
        </div>
        <div v-else class="detail-actions">
          <span class="detail-actions__hint">这份游戏 JSON 还没有填写下载链接。</span>
        </div>
      </header>

      <figure v-if="game.hero" class="figure figure--hero">
        <SmartImage class="figure__img" :src="game.hero" :alt="`《${game.title}》主视觉`" />
        <figcaption>Fig 1. 《{{ game.title }}》主视觉</figcaption>
      </figure>

      <section v-if="game.gallery.length" class="detail-section" aria-labelledby="shots-title">
        <AsciiHeading
          id="shots-title"
          label="游戏截图"
          :meta="`Fig 2 – ${game.gallery.length + 1}`"
        />
        <div class="shot-grid">
          <figure v-for="(shot, i) in game.gallery" :key="i" class="shot-figure">
            <button
              type="button"
              class="gallery-shot"
              :aria-label="`放大查看截图：${shot.alt || shot.caption || `${game.title} 截图 ${i + 1}`}`"
              @click="openZoom(shot.src)"
            >
              <SmartImage
                :src="shot.src"
                :alt="shot.alt || shot.caption || `《${game.title}》截图 ${i + 1}`"
                loading="lazy"
              />
            </button>
            <figcaption v-if="shot.caption || shot.alt">Fig {{ i + 2 }}. {{ shot.caption || shot.alt }}</figcaption>
          </figure>
        </div>
      </section>

      <section v-if="game.video" class="detail-section" aria-labelledby="video-title">
        <AsciiHeading id="video-title" label="游戏视频" meta="Bilibili" />
        <BiliPlayer :video="game.video" />
      </section>

      <section v-if="game.content.length" class="detail-section" aria-labelledby="intro-title">
        <AsciiHeading id="intro-title" label="游戏介绍" :meta="`共 ${game.content.length} 块`" />
        <ContentRenderer :blocks="game.content" @zoom="openZoom" />
      </section>

      <div class="detail-meta-grid">
        <section v-if="facts.length" class="detail-section" aria-labelledby="info-title">
          <AsciiHeading id="info-title" label="游戏信息" />
          <dl class="info-list">
            <div v-for="fact in facts" :key="fact.label" class="info-list__row">
              <dt>{{ fact.label }}</dt>
              <dd>{{ fact.value }}</dd>
            </div>
          </dl>
        </section>

        <section v-if="others.length" class="detail-section" aria-labelledby="more-downloads-title">
          <AsciiHeading id="more-downloads-title" label="更多下载" :meta="`${others.length} 项`" />
          <div v-for="(item, i) in others" :key="i" class="download-item">
            <div class="download-item__label">{{ item.label }}</div>
            <div v-if="downloadMeta(item)" class="download-item__meta">{{ downloadMeta(item) }}</div>
            <p v-if="item.note" class="download-item__note">{{ item.note }}</p>
            <div class="download-item__action">
              <a
                class="btn btn-secondary btn-md"
                :href="safeUrl(item.url)"
                target="_blank"
                rel="noopener noreferrer"
              >
                前往下载 →
              </a>
            </div>
          </div>
        </section>

        <section v-if="game.links.length" class="detail-section" aria-labelledby="links-title">
          <AsciiHeading id="links-title" label="相关链接" :meta="`${game.links.length} 条`" />
          <div class="link-list">
            <a
              v-for="link in game.links"
              :key="link.url"
              :href="safeUrl(link.url)"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{{ link.label }}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </div>
    </div>

    <ImageLightbox v-model:index="lightboxIndex" :images="zoomImages" />
  </article>

  <div v-else class="notfound container container--narrow">
    <p class="notfound__code">$ cat games/{{ String(route.params.slug || '') }}.json</p>
    <pre class="ascii-art" aria-hidden="true">+--------------------------------------+
|  ERROR 404: game.json not found      |
|  > check the slug in the URL         |
+--------------------------------------+</pre>
    <h1 class="notfound__title">没有找到这款游戏</h1>
    <p class="notfound__text">
      这个地址对应的游戏 JSON 不存在，可能还没有添加，或者 slug 写错了。你可以回到全部游戏页看看目前有哪些游戏。
    </p>
    <div class="not-found-actions">
      <RouterLink to="/games" class="btn btn-primary">前往全部游戏 →</RouterLink>
      <RouterLink to="/" class="btn btn-secondary">回到主页</RouterLink>
    </div>
  </div>
</template>
