<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from '@/composables/useToast'
import GameEditor from '@/editor/GameEditor.vue'
import HomepageBuilder from '@/editor/HomepageBuilder.vue'

type EditorMode = 'game' | 'homepage'

const route = useRoute()
const router = useRouter()
const { toastMessage } = useToast()

const mode = computed<EditorMode>(() => (route.query.mode === 'homepage' ? 'homepage' : 'game'))

function setMode(next: EditorMode): void {
  if (mode.value === next) return
  router.replace({ path: '/editor', query: next === 'homepage' ? { mode: 'homepage' } : {} })
}
</script>

<template>
  <div class="container">
    <header class="page-head">
      <p class="page-head__eyebrow"><span class="prompt-sign" aria-hidden="true">$</span> nooklet edit</p>
      <h1 class="page-head__title">游戏编辑器</h1>
      <p class="page-head__sub">
        在浏览器里用表单生成 JSON：发布新游戏、修改已有游戏，或者编排主页展示哪些游戏、按什么顺序排。纯前端运行，不会写入仓库，也不需要 Token；生成后复制或下载文件，手动放进仓库并 push。
      </p>
    </header>

    <div class="editor-switch" role="tablist" aria-label="编辑器模式">
      <button
        type="button"
        role="tab"
        class="tab"
        :class="{ 'is-active': mode === 'game' }"
        :aria-selected="mode === 'game'"
        @click="setMode('game')"
      >
        游戏 JSON 编辑器
      </button>
      <button
        type="button"
        role="tab"
        class="tab"
        :class="{ 'is-active': mode === 'homepage' }"
        :aria-selected="mode === 'homepage'"
        @click="setMode('homepage')"
      >
        主页编排器
      </button>
      <RouterLink to="/about" class="editor-switch__back">← 返回关于</RouterLink>
    </div>

    <div v-show="mode === 'game'">
      <GameEditor />
    </div>
    <div v-show="mode === 'homepage'">
      <HomepageBuilder />
    </div>

    <div class="toast" :class="{ 'is-show': Boolean(toastMessage) }" role="status" aria-live="polite">
      <span aria-hidden="true">&gt; </span>{{ toastMessage }}
    </div>
  </div>
</template>
