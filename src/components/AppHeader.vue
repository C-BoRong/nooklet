<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AsciiWordmark from '@/components/AsciiWordmark.vue'
import { site } from '@/lib/content'

const route = useRoute()
const menuOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

function isActive(key: 'home' | 'games' | 'about'): boolean {
  const path = route.path
  if (key === 'home') return path === '/'
  if (key === 'games') return path.startsWith('/games') || path.startsWith('/game/')
  return path.startsWith('/about') || path.startsWith('/editor')
}
</script>

<template>
  <header class="site-header">
    <div class="container site-header__inner">
      <RouterLink to="/" class="brand" :aria-label="`${site.name} ${site.nameCn} 首页`">
        <AsciiWordmark word="NOOKLET" size="nav" />
        <span class="brand__cn">{{ site.nameCn }}</span>
        <span class="cursor" aria-hidden="true">█</span>
      </RouterLink>

      <button
        type="button"
        class="nav-toggle"
        :aria-expanded="menuOpen"
        aria-controls="site-nav"
        :aria-label="menuOpen ? '关闭导航菜单' : '打开导航菜单'"
        @click="menuOpen = !menuOpen"
      >
        {{ menuOpen ? '[x]' : '[≡]' }}
      </button>

      <nav id="site-nav" class="site-nav" :class="{ 'is-open': menuOpen }" aria-label="主导航">
        <RouterLink to="/" class="site-nav__link" :class="{ 'is-active': isActive('home') }" :aria-current="isActive('home') ? 'page' : undefined">
          {{ isActive('home') ? '[ 主页 ]' : '主页' }}
        </RouterLink>
        <RouterLink to="/games" class="site-nav__link" :class="{ 'is-active': isActive('games') }" :aria-current="isActive('games') ? 'page' : undefined">
          {{ isActive('games') ? '[ 全部游戏 ]' : '全部游戏' }}
        </RouterLink>
        <RouterLink to="/about" class="site-nav__link" :class="{ 'is-active': isActive('about') }" :aria-current="isActive('about') ? 'page' : undefined">
          {{ isActive('about') ? '[ 关于 ]' : '关于' }}
        </RouterLink>
        <a
          v-if="site.repoUrl"
          :href="site.repoUrl"
          class="site-nav__link site-nav__ext"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub ↗
        </a>
      </nav>
    </div>
  </header>
</template>
