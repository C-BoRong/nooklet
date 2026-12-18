<script setup lang="ts">
import { computed } from 'vue'
import AsciiRule from '@/components/AsciiRule.vue'
import { site } from '@/lib/content'

const year = computed(() => new Date().getFullYear())
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <AsciiRule char="=" class="site-footer__rule" />
      <div class="site-footer__inner">
        <div class="footer-top">
          <div class="footer-brand">
            <div class="footer-brand__name">{{ site.name }}<span>{{ site.nameCn }}</span></div>
            <p class="footer-brand__desc">{{ site.tagline }}。每一款游戏都是一份 JSON 文件，主页展示由 homepage.json 决定。</p>
          </div>
          <nav class="footer-links" aria-label="页脚链接">
            <RouterLink to="/games">全部游戏</RouterLink>
            <RouterLink to="/about">关于</RouterLink>
            <a v-if="site.repoUrl" :href="site.repoUrl" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          </nav>
        </div>
        <div class="footer-bottom">
          <span>© {{ year }} {{ site.author || site.name }} · {{ site.name }} {{ site.nameCn }}</span>
          <span class="footer-prompt" aria-hidden="true">nooklet@site:~$ <span class="cursor">█</span></span>
        </div>
      </div>
    </div>
  </footer>
</template>
