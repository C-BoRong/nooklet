<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AsciiHeading from '@/components/AsciiHeading.vue'
import SmartImage from '@/components/SmartImage.vue'
import type { Game, ResolvedTab } from '@/types/content'

const props = withDefaults(
  defineProps<{
    tabs: ResolvedTab[]
    title?: string
    subtitle?: string
  }>(),
  {
    title: '热门榜单',
    subtitle: '编辑精选名单 · 鼠标悬停查看详细信息',
  },
)

const activeTab = ref(0)
const hovered = ref<number | null>(null)
const popStyle = ref<Record<string, string> | null>(null)
const popVisible = ref(false)
const popEl = ref<HTMLElement | null>(null)
let rafId = 0

const currentTab = computed<ResolvedTab | undefined>(() => props.tabs[activeTab.value])
const currentGames = computed<Game[]>(() => currentTab.value?.games || [])

const popGame = computed<Game | null>(() => {
  if (hovered.value === null) return null
  return currentGames.value[hovered.value] || null
})

const popFacts = computed(() => {
  const game = popGame.value
  if (!game) return []
  const items: Array<{ label: string; value: string }> = []
  if (game.platform) items.push({ label: '平台', value: game.platform })
  if (game.version) items.push({ label: '版本', value: game.version })
  if (game.releaseDate) items.push({ label: '发布日期', value: game.releaseDate })
  if (game.size) items.push({ label: '大小', value: game.size })
  return items
})

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function rowMeta(game: Game): string {
  const parts: string[] = []
  if (game.platform) parts.push(game.platform)
  const tags = game.tags.slice(0, 3).join(' / ')
  if (tags) parts.push(tags)
  return parts.join('  ·  ')
}

function cancelRaf(): void {
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

function hidePopover(): void {
  cancelRaf()
  hovered.value = null
  popVisible.value = false
  popStyle.value = null
}

function hidePopoverFor(index: number): void {
  if (hovered.value === index) hidePopover()
}

function selectTab(index: number): void {
  activeTab.value = index
  hidePopover()
}

async function showPopover(index: number, event: Event): Promise<void> {
  if (typeof window === 'undefined') return
  // 触屏设备没有真正的悬停，不弹出浮层（直接点击进入详情页）
  if (window.matchMedia('(hover: none)').matches) return
  const el = (event.currentTarget as HTMLElement | null) || null
  if (!el) return

  cancelRaf()
  hovered.value = index
  popVisible.value = false
  // 先固定最终宽度再测量高度，保证换行后的真实高度参与上下翻转判断
  const vw = window.innerWidth
  const vh = window.innerHeight
  const margin = 16
  const gap = 8
  const width = Math.min(380, vw - margin * 2)
  popStyle.value = { left: '0px', top: '0px', width: `${width}px` }
  await nextTick()

  if (hovered.value !== index) return
  const pop = popEl.value
  if (!pop) return

  const rect = el.getBoundingClientRect()
  const height = pop.offsetHeight
  let left = rect.right - width
  left = Math.max(margin, Math.min(left, vw - width - margin))
  let top = rect.bottom + gap
  if (top + height > vh - margin) {
    const above = rect.top - height - gap
    top = above >= margin ? above : Math.max(margin, vh - height - margin)
  }

  popStyle.value = {
    left: `${Math.round(left)}px`,
    top: `${Math.round(top)}px`,
    width: `${width}px`,
  }

  rafId = requestAnimationFrame(() => {
    rafId = 0
    if (hovered.value === index) popVisible.value = true
  })
}

function onViewportChange(): void {
  if (hovered.value !== null) hidePopover()
}

onMounted(() => {
  window.addEventListener('scroll', onViewportChange, true)
  window.addEventListener('resize', onViewportChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onViewportChange, true)
  window.removeEventListener('resize', onViewportChange)
  cancelRaf()
})

watch(
  () => props.tabs,
  () => {
    activeTab.value = 0
    hidePopover()
  },
  { deep: true },
)
</script>

<template>
  <section class="section section--last" aria-labelledby="ranking-title">
    <div class="section-head">
      <AsciiHeading id="ranking-title" :label="title">
        <template #meta>
          <RouterLink to="/games" class="btn btn-ghost">查看全部游戏 →</RouterLink>
        </template>
      </AsciiHeading>
      <p class="section-head__sub">{{ subtitle }}</p>
    </div>

    <template v-if="tabs.length">
      <div class="tabs" role="tablist" aria-label="榜单切换">
        <button
          v-for="(tab, i) in tabs"
          :key="`${tab.label}-${i}`"
          type="button"
          role="tab"
          class="tab"
          :class="{ 'is-active': i === activeTab }"
          :id="`ranking-tab-${i}`"
          :aria-selected="i === activeTab"
          :aria-controls="`ranking-panel-${i}`"
          @click="selectTab(i)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div
        v-if="currentGames.length"
        :id="`ranking-panel-${activeTab}`"
        class="ranking"
        role="tabpanel"
        :aria-labelledby="`ranking-tab-${activeTab}`"
      >
        <div class="ranking__list">
          <RouterLink
            v-for="(game, i) in currentGames"
            :key="game.slug"
            :to="`/game/${game.slug}`"
            class="rank-row"
            :class="{ 'is-active': hovered === i }"
            :aria-label="`${game.title}，${game.platform || '未填写平台'}，查看详情`"
            @mouseenter="showPopover(i, $event)"
            @mouseleave="hidePopoverFor(i)"
            @focus="showPopover(i, $event)"
            @blur="hidePopoverFor(i)"
          >
            <span class="rank-row__index" aria-hidden="true">{{ pad(i + 1) }}</span>
            <SmartImage class="rank-row__thumb" :src="game.cover" :alt="`《${game.title}》缩略图`" loading="lazy" />
            <span class="rank-row__body">
              <span class="rank-row__title">{{ game.title }}</span>
              <span v-if="rowMeta(game)" class="rank-row__meta">{{ rowMeta(game) }}</span>
            </span>
            <span class="rank-row__arrow" aria-hidden="true">→</span>
          </RouterLink>
        </div>
      </div>

      <div v-else class="empty">
        <strong>[!] 这个榜单还没有编排游戏</strong>
        在 <code>homepage.json</code> 的「{{ currentTab?.label }}」里填入游戏 slug 后，这里就会显示对应条目。
      </div>
    </template>

    <div v-else class="empty">
      <strong>[!] 还没有榜单</strong>
      在 <code>homepage.json</code> 的 <code>tabs</code> 里添加至少一个榜单，并写入要展示的游戏 slug。
    </div>

    <!-- 悬停 / 聚焦时弹出的详细信息卡（不占布局，移开后消失） -->
    <Teleport to="body">
      <div
        v-if="popGame"
        ref="popEl"
        class="rank-pop"
        :class="{ 'is-visible': popVisible }"
        :style="popStyle || undefined"
        role="tooltip"
      >
        <p class="rank-pop__label" aria-hidden="true">[+] 游戏详情</p>
        <div class="rank-pop__head">
          <SmartImage class="rank-pop__cover" :src="popGame.cover" :alt="`《${popGame.title}》封面`" />
          <div class="rank-pop__headtext">
            <div class="rank-pop__title">{{ popGame.title }}</div>
            <div v-if="popGame.subtitle" class="rank-pop__subtitle">{{ popGame.subtitle }}</div>
          </div>
        </div>
        <p v-if="popGame.summary" class="rank-pop__summary">{{ popGame.summary }}</p>
        <div v-if="popGame.tags.length" class="rank-pop__tags">
          <span v-for="tag in popGame.tags.slice(0, 5)" :key="tag" class="tag">{{ tag }}</span>
        </div>
        <dl v-if="popFacts.length" class="rank-pop__facts">
          <div v-for="fact in popFacts" :key="fact.label" class="rank-pop__fact">
            <dt>{{ fact.label }}</dt>
            <dd>{{ fact.value }}</dd>
          </div>
        </dl>
        <p class="rank-pop__hint">点击条目查看完整详情与下载 →</p>
      </div>
    </Teleport>
  </section>
</template>
