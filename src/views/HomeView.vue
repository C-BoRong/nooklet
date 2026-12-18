<script setup lang="ts">
import { computed } from 'vue'
import AsciiHeading from '@/components/AsciiHeading.vue'
import HeroCarousel from '@/components/HeroCarousel.vue'
import RankingSection from '@/components/RankingSection.vue'
import { allGames, resolvedHomepage, site } from '@/lib/content'

const featured = computed(() => resolvedHomepage.featured)
const tabs = computed(() => resolvedHomepage.tabs)
</script>

<template>
  <div class="home">
    <template v-if="allGames.length">
      <!-- 精选轮播 -->
      <section v-if="featured.length" class="section" aria-labelledby="featured-title">
        <div class="container container--narrow">
          <div class="section-head">
            <AsciiHeading id="featured-title" label="精选推荐" :meta="`共 ${featured.length} 款`" />
            <p class="section-head__sub">每页 3 款，按 homepage.json 的 featured 顺序排列；点击卡片进入详情页</p>
          </div>
          <HeroCarousel :games="featured" />
        </div>
      </section>

      <div class="container container--narrow">
        <RankingSection :tabs="tabs" />
      </div>
    </template>

    <!-- 还没有任何游戏时的空状态 -->
    <div v-else class="container container--narrow">
      <header class="page-head">
        <p class="page-head__eyebrow"><span class="prompt-sign" aria-hidden="true">$</span> ls games/</p>
        <h1 class="page-head__title">{{ site.name }} · {{ site.nameCn }}</h1>
        <p class="page-head__sub">{{ site.tagline }}。还没有编排主页内容，先在 homepage.json 里配置 featured 与 tabs 吧。</p>
      </header>
      <div class="empty">
        <strong>[!] 窝里还没有游戏</strong>
        在 <code>src/content/games/</code> 下新增一份游戏 JSON，或从「关于 → 游戏编辑器」生成后放进仓库，重新部署即可看到。
      </div>
      <div class="page-foot-space"></div>
    </div>
  </div>
</template>
