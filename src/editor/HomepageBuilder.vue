<script setup lang="ts">
import { computed, ref } from 'vue'
import { showToast } from '@/composables/useToast'
import { allGames, homepage } from '@/lib/content'
import { copyText, downloadText } from '@/lib/io'
import type { Game } from '@/types/content'

interface HomeTab {
  label: string
  games: string[]
  pick: string
  manual: string
}

function snapshot(): { featured: string[]; tabs: HomeTab[] } {
  return {
    featured: Array.isArray(homepage.featured) ? homepage.featured.filter((s): s is string => typeof s === 'string') : [],
    tabs: (Array.isArray(homepage.tabs) ? homepage.tabs : []).map((tab, i) => ({
      label: typeof tab?.label === 'string' && tab.label ? tab.label : `榜单 ${i + 1}`,
      games: Array.isArray(tab?.games) ? tab.games.filter((s): s is string => typeof s === 'string') : [],
      pick: '',
      manual: '',
    })),
  }
}

const initial = snapshot()
const featured = ref<string[]>(initial.featured)
const tabs = ref<HomeTab[]>(initial.tabs)
const addFeaturedPick = ref('')
const featuredManual = ref('')

const gameBySlug = computed<Record<string, Game>>(() => Object.fromEntries(allGames.map((g) => [g.slug, g])))

function titleFor(slug: string): string {
  return gameBySlug.value[slug.trim()]?.title || ''
}

function availableFor(list: string[]): Game[] {
  return allGames.filter((game) => !list.includes(game.slug))
}

function moveItem<T>(arr: T[], index: number, dir: number): void {
  const target = index + dir
  if (target < 0 || target >= arr.length) return
  const [item] = arr.splice(index, 1)
  arr.splice(target, 0, item)
}

function removeItem<T>(arr: T[], index: number): void {
  arr.splice(index, 1)
}

/* ---------- 精选轮播 ---------- */

function pushFeatured(raw: string): boolean {
  const slug = raw.trim()
  if (!slug) {
    showToast('请先选择或填写要添加的 slug')
    return false
  }
  if (featured.value.includes(slug)) {
    showToast(`「${slug}」已经在精选轮播里了`)
    return false
  }
  featured.value.push(slug)
  return true
}

function addFeaturedExisting(): void {
  if (pushFeatured(addFeaturedPick.value)) addFeaturedPick.value = ''
}

function addFeaturedManual(): void {
  if (pushFeatured(featuredManual.value)) featuredManual.value = ''
}

const featuredPages = computed(() => {
  const out: Array<{ slugs: string[] }> = []
  for (let i = 0; i < featured.value.length; i += 3) {
    out.push({ slugs: featured.value.slice(i, i + 3) })
  }
  return out
})

/* ---------- 榜单 Tabs ---------- */

function addTab(): void {
  tabs.value.push({ label: `新榜单 ${tabs.value.length + 1}`, games: [], pick: '', manual: '' })
}

function pushToTab(tab: HomeTab, raw: string): boolean {
  const slug = raw.trim()
  if (!slug) {
    showToast('请先选择或填写要添加的 slug')
    return false
  }
  if (tab.games.includes(slug)) {
    showToast(`「${slug}」已经在这个榜单里了`)
    return false
  }
  tab.games.push(slug)
  return true
}

function addPickToTab(tab: HomeTab): void {
  if (pushToTab(tab, tab.pick)) tab.pick = ''
}

function addManualToTab(tab: HomeTab): void {
  if (pushToTab(tab, tab.manual)) tab.manual = ''
}

/* ---------- 校验提示 ---------- */

const warnings = computed<string[]>(() => {
  const out: string[] = []
  const isKnown = (slug: string): boolean => Boolean(gameBySlug.value[slug.trim()])
  featured.value.forEach((slug, i) => {
    if (slug.trim() && !isKnown(slug)) {
      out.push(`精选轮播 featured 第 ${i + 1} 项：找不到 slug 为「${slug}」的游戏 JSON，主页渲染时会自动忽略`)
    }
  })
  tabs.value.forEach((tab, ti) => {
    tab.games.forEach((slug, gi) => {
      if (slug.trim() && !isKnown(slug)) {
        out.push(`榜单「${tab.label.trim() || `第 ${ti + 1} 个`}」第 ${gi + 1} 项：找不到 slug 为「${slug}」的游戏 JSON，主页渲染时会自动忽略`)
      }
    })
  })
  return out
})

/* ---------- 导出 ---------- */

const output = computed<Record<string, unknown>>(() => {
  const out: Record<string, unknown> = {}
  out.featured = featured.value.map((s) => s.trim()).filter(Boolean)
  out.tabs = tabs.value.map((tab, i) => ({
    label: tab.label.trim() || `榜单 ${i + 1}`,
    games: tab.games.map((s) => s.trim()).filter(Boolean),
  }))
  return out
})

const jsonText = computed(() => JSON.stringify(output.value, null, 2))

async function handleCopy(): Promise<void> {
  const ok = await copyText(`${jsonText.value}\n`)
  showToast(ok ? '已复制 homepage.json 到剪贴板' : '复制失败，请手动选中右侧文本框复制')
}

function handleDownload(): void {
  downloadText('homepage.json', `${jsonText.value}\n`, 'application/json')
  showToast('已下载 homepage.json，请放到 src/content/homepage.json')
}

function resetFromCurrent(): void {
  const snap = snapshot()
  featured.value = snap.featured
  tabs.value = snap.tabs
  addFeaturedPick.value = ''
  featuredManual.value = ''
  showToast('已恢复为当前仓库里的 homepage.json')
}
</script>

<template>
  <div class="editor-layout">
    <!-- 左侧：编排 -->
    <div class="editor-form">
      <div class="editor-toolbar">
        <button type="button" class="btn btn-ghost" @click="resetFromCurrent">
                    恢复为当前 homepage.json
        </button>
      </div>

      <div class="notice">
        这里<strong>只编排 slug，不写文案</strong>：标题、副标题、简介等全部来自对应游戏的 JSON。新增游戏需要先把
        <code>&lt;slug&gt;.json</code> 放进仓库并重新部署，才会出现在下拉候选里；也可以直接手动填写尚未部署的 slug。没被这里引用的游戏不会上主页，但仍在「全部游戏」页。
      </div>

      <!-- 精选轮播 -->
      <section class="editor-section" aria-labelledby="hb-featured-title">
        <div class="editor-section__head">
          <div>
            <h3 id="hb-featured-title" class="editor-section__title">精选轮播 featured（{{ featured.length }} 款）</h3>
            <p class="editor-section__hint">按顺序每 3 个自动分一页，做主页的 3 卡轮播。上移 / 下移可以调整顺序。</p>
          </div>
        </div>

        <div v-if="!featured.length" class="empty" style="padding: 20px">
          还没有精选游戏，主页不会显示轮播区。从下面添加至少 1 个 slug 吧。
        </div>

        <div v-for="(slug, i) in featured" :key="`${slug}-${i}`" class="ordered-item">
          <span class="ordered-item__index">[{{ i + 1 }}]</span>
          <div class="ordered-item__body">
            <div class="ordered-item__slug">{{ slug }}</div>
            <div class="ordered-item__name" :class="{ 'ordered-item__name--missing': !titleFor(slug) }">
              {{ titleFor(slug) || '未找到对应游戏 JSON（主页渲染时会自动忽略）' }}
            </div>
          </div>
          <div class="ordered-item__tools">
            <button type="button" class="icon-btn" :disabled="i === 0" :aria-label="`上移 ${slug}`" @click="moveItem(featured, i, -1)">
              ↑
            </button>
            <button type="button" class="icon-btn" :disabled="i === featured.length - 1" :aria-label="`下移 ${slug}`" @click="moveItem(featured, i, 1)">
              ↓
            </button>
            <button type="button" class="icon-btn icon-btn--danger" :aria-label="`从精选移除 ${slug}`" @click="removeItem(featured, i)">
              ×
            </button>
          </div>
        </div>

        <div v-if="featuredPages.length" class="pager-preview" aria-label="轮播分页预览">
          <span v-for="(page, pi) in featuredPages" :key="pi" class="pager-preview__page">
            第 {{ pi + 1 }} 页：{{ page.slugs.map((s) => titleFor(s) || s).join('、') }}
          </span>
        </div>

        <div class="add-row">
          <select v-model="addFeaturedPick" class="select" aria-label="选择已有游戏添加到精选">
            <option value="">从已有游戏里选择…</option>
            <option v-for="game in availableFor(featured)" :key="game.slug" :value="game.slug">
              {{ game.title }}（{{ game.slug }}）
            </option>
          </select>
          <button type="button" class="btn btn-ghost" :disabled="!addFeaturedPick" @click="addFeaturedExisting">
            [+]
            添加到精选
          </button>
        </div>
        <div class="add-row">
          <input
            v-model="featuredManual"
            class="input input--mono"
            placeholder="或手动填写 slug（可先写后补游戏）"
            aria-label="手动填写要添加到精选的 slug"
            @keyup.enter="addFeaturedManual"
          />
          <button type="button" class="btn btn-ghost" @click="addFeaturedManual">
            [+]
            手动添加
          </button>
        </div>
      </section>

      <!-- 榜单 Tabs -->
      <section class="editor-section" aria-labelledby="hb-tabs-title">
        <div class="editor-section__head">
          <div>
            <h3 id="hb-tabs-title" class="editor-section__title">榜单 tabs（{{ tabs.length }} 个）</h3>
            <p class="editor-section__hint">每个榜单对应主页榜单模块的一个 Tab：名称、数量、内部顺序全部由这里决定，右侧预览面板取当前 tab 选中的游戏。</p>
          </div>
        </div>

        <div v-if="!tabs.length" class="empty" style="padding: 20px">
          还没有榜单，主页的榜单模块会显示空状态提示。点击下方按钮新增第一个榜单 Tab。
        </div>

        <article v-for="(tab, ti) in tabs" :key="ti" class="tab-card">
          <div class="tab-card__head">
            <label class="field">
              <span class="field__label">榜单名称（显示在主页的 Tab 上）</span>
              <input v-model="tab.label" class="input" placeholder="例如：编辑推荐" />
            </label>
            <div class="repeat-item__tools" style="margin-bottom: 5px">
              <button type="button" class="icon-btn" :disabled="ti === 0" :aria-label="`上移榜单 ${ti + 1}`" @click="moveItem(tabs, ti, -1)">
                ↑
              </button>
              <button type="button" class="icon-btn" :disabled="ti === tabs.length - 1" :aria-label="`下移榜单 ${ti + 1}`" @click="moveItem(tabs, ti, 1)">
                ↓
              </button>
              <button type="button" class="icon-btn icon-btn--danger" :aria-label="`删除榜单 ${ti + 1}`" @click="removeItem(tabs, ti)">
                ×
              </button>
            </div>
          </div>

          <p v-if="!tab.games.length" class="field__hint" style="margin-bottom: 8px">
            这个榜单还没有游戏，主页上会显示为空榜（预览面板也为空）。
          </p>

          <div v-for="(slug, gi) in tab.games" :key="`${slug}-${gi}`" class="ordered-item">
            <span class="ordered-item__index">{{ gi + 1 }}</span>
            <div class="ordered-item__body">
              <div class="ordered-item__slug">{{ slug }}</div>
              <div class="ordered-item__name" :class="{ 'ordered-item__name--missing': !titleFor(slug) }">
                {{ titleFor(slug) || '未找到对应游戏 JSON（主页渲染时会自动忽略）' }}
              </div>
            </div>
            <div class="ordered-item__tools">
              <button type="button" class="icon-btn" :disabled="gi === 0" :aria-label="`上移 ${slug}`" @click="moveItem(tab.games, gi, -1)">
                ↑
              </button>
              <button type="button" class="icon-btn" :disabled="gi === tab.games.length - 1" :aria-label="`下移 ${slug}`" @click="moveItem(tab.games, gi, 1)">
                ↓
              </button>
              <button type="button" class="icon-btn icon-btn--danger" :aria-label="`从榜单移除 ${slug}`" @click="removeItem(tab.games, gi)">
                ×
              </button>
            </div>
          </div>

          <div class="add-row">
            <select v-model="tab.pick" class="select" :aria-label="`选择已有游戏添加到「${tab.label || '榜单'}」`">
              <option value="">从已有游戏里选择…</option>
              <option v-for="game in availableFor(tab.games)" :key="game.slug" :value="game.slug">
                {{ game.title }}（{{ game.slug }}）
              </option>
            </select>
            <button type="button" class="btn btn-ghost" :disabled="!tab.pick" @click="addPickToTab(tab)">
              [+]
              添加
            </button>
          </div>
          <div class="add-row">
            <input
              v-model="tab.manual"
              class="input input--mono"
              placeholder="或手动填写 slug"
              :aria-label="`手动填写要加入「${tab.label || '榜单'}」的 slug`"
              @keyup.enter="addManualToTab(tab)"
            />
            <button type="button" class="btn btn-ghost" @click="addManualToTab(tab)">
              [+]
              手动添加
            </button>
          </div>
        </article>

        <button type="button" class="btn btn-ghost" @click="addTab">
          [+]
          新增榜单 Tab
        </button>
      </section>
    </div>

    <!-- 右侧：实时 JSON 预览与导出 -->
    <aside class="editor-preview" aria-label="homepage.json 预览与导出">
      <div class="editor-preview__title">
        <span>JSON 预览</span>
        <span>homepage.json</span>
      </div>
      <div class="editor-preview__actions">
        <button type="button" class="btn btn-primary" @click="handleCopy">
                    复制 JSON
        </button>
        <button type="button" class="btn btn-secondary btn-md" @click="handleDownload">
                    下载 homepage.json
        </button>
      </div>

      <div v-if="warnings.length" class="warn-list" role="status">
        <strong>有 {{ warnings.length }} 条提醒（不影响导出，主页渲染时会自动忽略缺失的 slug）</strong>
        <ul>
          <li v-for="(w, i) in warnings" :key="i">{{ w }}</li>
        </ul>
      </div>
      <div v-else class="notice">
        所有引用的 slug 都能在站内找到对应游戏 JSON。下载后请放到 <code>src/content/homepage.json</code>（覆盖原文件）。
      </div>

      <pre class="editor-json" tabindex="0" aria-label="生成的 homepage.json 预览">{{ jsonText }}</pre>

      <div class="editor-path">
        <div>保存到：<code>src/content/homepage.json</code></div>
        <div>没被引用的游戏不会出现在主页，但仍在「全部游戏」页。</div>
        <div>保存后 push 到 GitHub，Actions 重新部署后生效。</div>
      </div>
    </aside>
  </div>
</template>
