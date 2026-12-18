<script setup lang="ts">
import { computed, ref } from 'vue'
import GameCapsule from '@/components/GameCapsule.vue'
import { allGames, facets, platformTokens } from '@/lib/content'

const selectedPlatform = ref('')
const selectedTag = ref('')

const filtered = computed(() =>
  allGames.filter((game) => {
    if (selectedPlatform.value && !platformTokens(game.platform).includes(selectedPlatform.value)) return false
    if (selectedTag.value && !game.tags.includes(selectedTag.value)) return false
    return true
  }),
)

const hasFilter = computed(() => Boolean(selectedPlatform.value || selectedTag.value))

function reset() {
  selectedPlatform.value = ''
  selectedTag.value = ''
}
</script>

<template>
  <div class="container">
    <header class="page-head">
      <p class="page-head__eyebrow"><span class="prompt-sign" aria-hidden="true">$</span> ls games/ --all</p>
      <h1 class="page-head__title">全部游戏</h1>
      <p class="page-head__sub">
        这里收录了站点里的每一款游戏——无论它有没有被排进主页。可以按平台或类型标签缩小范围，点击卡片查看详情与下载链接。
      </p>
    </header>

    <section v-if="allGames.length && (facets.platforms.length || facets.tags.length)" class="filters" aria-label="筛选游戏">
      <div v-if="facets.platforms.length" class="filter-row">
        <span class="filter-label">平台 /</span>
        <div class="filter-options" role="group" aria-label="按平台筛选">
          <button
            type="button"
            class="filter-chip"
            :class="{ 'is-active': selectedPlatform === '' }"
            :aria-pressed="selectedPlatform === ''"
            @click="selectedPlatform = ''"
          >
            {{ selectedPlatform === '' ? '[x]' : '[ ]' }} 全部
          </button>
          <button
            v-for="platform in facets.platforms"
            :key="platform"
            type="button"
            class="filter-chip"
            :class="{ 'is-active': selectedPlatform === platform }"
            :aria-pressed="selectedPlatform === platform"
            @click="selectedPlatform = platform"
          >
            {{ selectedPlatform === platform ? '[x]' : '[ ]' }} {{ platform }}
          </button>
        </div>
      </div>

      <div v-if="facets.tags.length" class="filter-row">
        <span class="filter-label">类型 /</span>
        <div class="filter-options" role="group" aria-label="按类型筛选">
          <button
            type="button"
            class="filter-chip"
            :class="{ 'is-active': selectedTag === '' }"
            :aria-pressed="selectedTag === ''"
            @click="selectedTag = ''"
          >
            {{ selectedTag === '' ? '[x]' : '[ ]' }} 全部
          </button>
          <button
            v-for="tag in facets.tags"
            :key="tag"
            type="button"
            class="filter-chip"
            :class="{ 'is-active': selectedTag === tag }"
            :aria-pressed="selectedTag === tag"
            @click="selectedTag = tag"
          >
            {{ selectedTag === tag ? '[x]' : '[ ]' }} {{ tag }}
          </button>
        </div>
      </div>
    </section>

    <div class="result-bar" aria-live="polite">
      <span>
        共 <strong>{{ filtered.length }}</strong> / {{ allGames.length }} 款游戏
        <template v-if="selectedPlatform"> · 平台：{{ selectedPlatform }}</template>
        <template v-if="selectedTag"> · 类型：{{ selectedTag }}</template>
      </span>
      <button v-if="hasFilter" type="button" class="btn btn-ghost" @click="reset">重置筛选</button>
    </div>

    <div v-if="filtered.length" class="games-grid">
      <GameCapsule v-for="game in filtered" :key="game.slug" :game="game" />
    </div>

    <div v-else-if="allGames.length" class="empty" style="margin-top: 16px">
      <strong>[!] 没有符合条件的游戏</strong>
      换一个平台或类型标签试试，或者重置筛选查看全部 {{ allGames.length }} 款游戏。
      <div style="margin-top: 12px">
        <button type="button" class="btn btn-primary" @click="reset">重置筛选</button>
      </div>
    </div>

    <div v-else class="empty" style="margin-top: 16px">
      <strong>[!] 窝里还没有游戏</strong>
      在 <code>src/content/games/</code> 下新增一份游戏 JSON，或在「关于 → 游戏编辑器」里生成后放进仓库，重新部署即可看到。
    </div>

    <div class="page-foot-space"></div>
  </div>
</template>
