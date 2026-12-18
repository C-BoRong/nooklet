<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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
    subtitle: '编辑手工挑选与排序的精选名单',
  },
)

const activeTab = ref(0)
const activeRow = ref(0)

watch(
  () => props.tabs,
  () => {
    if (activeTab.value > props.tabs.length - 1) activeTab.value = 0
    activeRow.value = 0
  },
  { deep: true },
)

const currentTab = computed<ResolvedTab | undefined>(() => props.tabs[activeTab.value])
const currentGames = computed<Game[]>(() => currentTab.value?.games || [])
const previewGame = computed<Game | undefined>(() => currentGames.value[activeRow.value] || currentGames.value[0])

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function isActive(game: Game): boolean {
  return Boolean(previewGame.value && previewGame.value.slug === game.slug)
}

function selectTab(index: number) {
  activeTab.value = index
  activeRow.value = 0
}

function rowMeta(game: Game): string {
  const parts: string[] = []
  if (game.platform) parts.push(game.platform)
  const tags = game.tags.slice(0, 2).join(' / ')
  if (tags) parts.push(tags)
  return parts.join('  ·  ')
}

const previewFacts = computed(() => {
  const game = previewGame.value
  if (!game) return []
  const items: Array<{ label: string; value: string }> = []
  if (game.platform) items.push({ label: '平台', value: game.platform })
  if (game.version) items.push({ label: '版本', value: game.version })
  if (game.releaseDate) items.push({ label: '发布日期', value: game.releaseDate })
  if (game.size) items.push({ label: '大小', value: game.size })
  return items
})

const previewShots = computed(() => (previewGame.value ? previewGame.value.gallery.slice(0, 3) : []))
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
            :class="{ 'is-active': isActive(game) }"
            :aria-label="`${game.title}，${game.platform || '未填写平台'}，查看详情`"
            @mouseenter="activeRow = i"
            @focus="activeRow = i"
          >
            <span class="rank-row__index" aria-hidden="true">{{ pad(i + 1) }}</span>
            <span class="rank-row__body">
              <span class="rank-row__title">{{ game.title }}</span>
              <span v-if="rowMeta(game)" class="rank-row__meta">{{ rowMeta(game) }}</span>
            </span>
            <span class="rank-row__arrow" aria-hidden="true">→</span>
          </RouterLink>
        </div>

        <aside v-if="previewGame" class="ranking__preview" aria-live="polite">
          <RouterLink :to="`/game/${previewGame.slug}`" class="preview__cover-link" :aria-label="`查看《${previewGame.title}》详情`">
            <SmartImage class="preview__cover" :src="previewGame.cover" :alt="`《${previewGame.title}》封面`" loading="lazy" />
          </RouterLink>
          <RouterLink :to="`/game/${previewGame.slug}`" class="preview__title">{{ previewGame.title }}</RouterLink>
          <p v-if="previewGame.subtitle" class="preview__subtitle">{{ previewGame.subtitle }}</p>
          <p v-if="previewGame.summary" class="preview__summary">{{ previewGame.summary }}</p>
          <div v-if="previewGame.tags.length" class="preview__tags">
            <span v-for="tag in previewGame.tags.slice(0, 4)" :key="tag" class="tag">{{ tag }}</span>
          </div>
          <dl v-if="previewFacts.length" class="preview__facts">
            <div v-for="fact in previewFacts" :key="fact.label" class="preview__fact">
              <dt class="fact__label">{{ fact.label }}</dt>
              <dd class="fact__value">{{ fact.value }}</dd>
            </div>
          </dl>
          <div v-if="previewShots.length" class="preview__shots">
            <figure v-for="(shot, i) in previewShots" :key="i" class="preview__figure">
              <SmartImage
                class="preview__shot"
                :src="shot.src"
                :alt="shot.alt || shot.caption || `《${previewGame.title}》截图 ${i + 1}`"
                loading="lazy"
              />
              <figcaption class="preview__shot-cap">Fig {{ i + 1 }}. {{ shot.caption || shot.alt || `${previewGame.title} 截图` }}</figcaption>
            </figure>
          </div>
          <RouterLink :to="`/game/${previewGame.slug}`" class="preview__more">查看详情与下载 →</RouterLink>
        </aside>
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
  </section>
</template>
