<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import SmartImage from '@/components/SmartImage.vue'
import { showToast } from '@/composables/useToast'
import { extractBvid, isValidBvid } from '@/lib/bilibili'
import { allGames } from '@/lib/content'
import { copyText, downloadText } from '@/lib/io'
import type { ContentBlockType, Game } from '@/types/content'

interface GalleryForm {
  src: string
  caption: string
  alt: string
}

interface DownloadForm {
  label: string
  url: string
  platform: string
  version: string
  size: string
  format: string
  note: string
  recommended: boolean
}

interface LinkForm {
  label: string
  url: string
  icon: string
}

interface BlockForm {
  type: ContentBlockType
  text: string
  level: 2 | 3
  items: string[]
  ordered: boolean
  cite: string
  src: string
  caption: string
  alt: string
  images: GalleryForm[]
  columns: 2 | 3
  bvid: string
  page: number
  title: string
  cover: string
  credit: string
  code: string
  language: string
}

interface VideoForm {
  enabled: boolean
  bvid: string
  page: number
  title: string
  cover: string
  credit: string
}

interface GameForm {
  slug: string
  title: string
  subtitle: string
  summary: string
  platform: string
  tags: string[]
  version: string
  releaseDate: string
  developer: string
  size: string
  format: string
  accent: string
  cover: string
  hero: string
  gallery: GalleryForm[]
  video: VideoForm
  content: BlockForm[]
  downloads: DownloadForm[]
  links: LinkForm[]
}

const BLOCK_DEFS: Array<{ type: ContentBlockType; label: string; icon: string }> = [
  { type: 'heading', label: '小标题', icon: 'heading' },
  { type: 'paragraph', label: '段落', icon: 'text' },
  { type: 'list', label: '列表', icon: 'list' },
  { type: 'quote', label: '引用', icon: 'quote' },
  { type: 'image', label: '图片', icon: 'image' },
  { type: 'gallery', label: '图集', icon: 'layout' },
  { type: 'bilibili', label: 'B站视频', icon: 'video' },
  { type: 'code', label: '代码块', icon: 'code' },
  { type: 'divider', label: '分隔线', icon: 'divider' },
]

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function blankDownload(): DownloadForm {
  return { label: '下载游戏', url: '', platform: '', version: '', size: '', format: '', note: '', recommended: false }
}

function blankForm(): GameForm {
  return {
    slug: '',
    title: '',
    subtitle: '',
    summary: '',
    platform: '',
    tags: [],
    version: 'v0.1.0',
    releaseDate: today(),
    developer: '',
    size: '',
    format: '',
    accent: '#66c0f4',
    cover: '',
    hero: '',
    gallery: [],
    video: { enabled: false, bvid: '', page: 1, title: '', cover: '', credit: '' },
    content: [],
    downloads: [{ ...blankDownload(), recommended: true }],
    links: [],
  }
}

function newBlock(type: ContentBlockType): BlockForm {
  return {
    type,
    text: '',
    level: 2,
    items: type === 'list' ? [''] : [],
    ordered: false,
    cite: '',
    src: '',
    caption: '',
    alt: '',
    images: type === 'gallery' ? [{ src: '', caption: '', alt: '' }] : [],
    columns: 2,
    bvid: '',
    page: 1,
    title: '',
    cover: '',
    credit: '',
    code: '',
    language: '',
  }
}

function blockLabel(type: ContentBlockType): string {
  return BLOCK_DEFS.find((d) => d.type === type)?.label || type
}

/* ---------- 通用小工具 ---------- */

function moveItem<T>(arr: T[], index: number, dir: number): void {
  const target = index + dir
  if (target < 0 || target >= arr.length) return
  const [item] = arr.splice(index, 1)
  arr.splice(target, 0, item)
}

function removeItem<T>(arr: T[], index: number): void {
  arr.splice(index, 1)
}

function asStr(v: unknown): string {
  return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : ''
}

function asBool(v: unknown): boolean {
  return v === true
}

function asNum(v: unknown, fallback: number): number {
  const n = Number(v)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback
}

function isUsableUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || url.startsWith('/') || url.startsWith('./') || url.startsWith('//')
}

/* ---------- 导入：JSON -> 表单 ---------- */

function galleryFromRaw(list: unknown): GalleryForm[] {
  if (!Array.isArray(list)) return []
  const out: GalleryForm[] = []
  for (const item of list) {
    if (typeof item === 'string') {
      out.push({ src: item, caption: '', alt: '' })
    } else if (item && typeof item === 'object') {
      const o = item as Record<string, unknown>
      out.push({ src: asStr(o.src), caption: asStr(o.caption), alt: asStr(o.alt) })
    }
  }
  return out
}

function blockFromRaw(input: unknown): BlockForm | null {
  if (!input || typeof input !== 'object') return null
  const o = input as Record<string, unknown>
  const type = asStr(o.type) as ContentBlockType
  if (!BLOCK_DEFS.some((d) => d.type === type)) return null
  const block = newBlock(type)
  switch (type) {
    case 'heading':
      block.text = asStr(o.text)
      block.level = o.level === 3 ? 3 : 2
      break
    case 'paragraph':
      block.text = asStr(o.text)
      break
    case 'list':
      block.items = Array.isArray(o.items) && o.items.length ? o.items.map(asStr) : ['']
      block.ordered = asBool(o.ordered)
      break
    case 'quote':
      block.text = asStr(o.text)
      block.cite = asStr(o.cite)
      break
    case 'image':
      block.src = asStr(o.src)
      block.caption = asStr(o.caption)
      block.alt = asStr(o.alt)
      break
    case 'gallery': {
      const images = galleryFromRaw(o.images)
      block.images = images.length ? images : [{ src: '', caption: '', alt: '' }]
      block.columns = o.columns === 3 ? 3 : 2
      block.caption = asStr(o.caption)
      break
    }
    case 'bilibili':
      block.bvid = asStr(o.bvid)
      block.page = asNum(o.page, 1)
      block.title = asStr(o.title)
      block.cover = asStr(o.cover)
      block.credit = asStr(o.credit)
      block.caption = asStr(o.caption)
      break
    case 'code':
      block.code = asStr(o.code)
      block.language = asStr(o.language)
      break
    case 'divider':
      break
  }
  return block
}

function formFromRaw(raw: Record<string, unknown>): GameForm {
  const base = blankForm()
  const videoRaw = raw.video && typeof raw.video === 'object' ? (raw.video as Record<string, unknown>) : null
  const video: VideoForm = videoRaw
    ? {
        enabled: Boolean(asStr(videoRaw.bvid)),
        bvid: asStr(videoRaw.bvid),
        page: asNum(videoRaw.page, 1),
        title: asStr(videoRaw.title),
        cover: asStr(videoRaw.cover),
        credit: asStr(videoRaw.credit),
      }
    : base.video

  const downloads: DownloadForm[] = (Array.isArray(raw.downloads) ? raw.downloads : [])
    .filter((d): d is Record<string, unknown> => Boolean(d) && typeof d === 'object')
    .map((d) => ({
      label: asStr(d.label),
      url: asStr(d.url),
      platform: asStr(d.platform),
      version: asStr(d.version),
      size: asStr(d.size),
      format: asStr(d.format),
      note: asStr(d.note),
      recommended: asBool(d.recommended),
    }))

  const links: LinkForm[] = (Array.isArray(raw.links) ? raw.links : [])
    .filter((l): l is Record<string, unknown> => Boolean(l) && typeof l === 'object')
    .map((l) => ({ label: asStr(l.label), url: asStr(l.url), icon: asStr(l.icon) }))

  const content = (Array.isArray(raw.content) ? raw.content : [])
    .map(blockFromRaw)
    .filter((b): b is BlockForm => b !== null)

  return {
    slug: asStr(raw.slug),
    title: asStr(raw.title),
    subtitle: asStr(raw.subtitle),
    summary: asStr(raw.summary),
    platform: asStr(raw.platform),
    tags: Array.isArray(raw.tags) ? raw.tags.map(asStr) : [],
    version: asStr(raw.version),
    releaseDate: asStr(raw.releaseDate),
    developer: asStr(raw.developer),
    size: asStr(raw.size),
    format: asStr(raw.format),
    accent: asStr(raw.accent) || '#66c0f4',
    cover: asStr(raw.cover),
    hero: asStr(raw.hero),
    gallery: galleryFromRaw(raw.gallery),
    video,
    content,
    downloads: downloads.length ? downloads : [{ ...blankDownload(), recommended: true }],
    links,
  }
}

function gameToRawForForm(game: Game): Record<string, unknown> {
  return {
    slug: game.slug,
    title: game.title,
    subtitle: game.subtitle,
    summary: game.summary,
    platform: game.platform,
    tags: [...game.tags],
    version: game.version,
    releaseDate: game.releaseDate,
    developer: game.developer,
    size: game.size,
    format: game.format,
    accent: game.accent,
    cover: game.cover,
    hero: game.hero,
    gallery: game.gallery.map((g) => ({ src: g.src, caption: g.caption || '', alt: g.alt || '' })),
    video: game.video
      ? {
          bvid: game.video.bvid,
          page: game.video.page,
          title: game.video.title || '',
          cover: game.video.cover || '',
          credit: game.video.credit || '',
        }
      : undefined,
    content: game.content.map((block) =>
      block.type === 'bilibili'
        ? {
            type: 'bilibili',
            bvid: block.video.bvid,
            page: block.video.page,
            title: block.video.title || '',
            cover: block.video.cover || '',
            credit: block.video.credit || '',
            caption: block.caption || '',
          }
        : block,
    ),
    downloads: game.downloads.map((d) => ({ ...d })),
    links: game.links.map((l) => ({ ...l })),
  }
}

/* ---------- 表单状态与导入动作 ---------- */

const form = reactive<GameForm>(blankForm())
const fileInput = ref<HTMLInputElement | null>(null)
const pasteOpen = ref(false)
const pasteText = ref('')
const importError = ref('')
const loadExistingSlug = ref('')

function applyJsonText(text: string): void {
  importError.value = ''
  const rawText = text.trim()
  if (!rawText) {
    importError.value = '粘贴内容为空。'
    return
  }
  try {
    const parsed = JSON.parse(rawText)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('顶层必须是一个 JSON 对象（以 { 开头、以 } 结尾）')
    }
    Object.assign(form, formFromRaw(parsed as Record<string, unknown>))
    pasteOpen.value = false
    pasteText.value = ''
    showToast('已导入 JSON，表单已回填')
  } catch (e) {
    importError.value = e instanceof Error ? e.message : '不是合法的 JSON'
    showToast('导入失败：JSON 无法解析')
  }
}

async function onFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files && input.files[0]
  if (!file) return
  try {
    applyJsonText(await file.text())
  } catch {
    importError.value = '读取文件失败，请重试。'
  }
  input.value = ''
}

function loadExisting(): void {
  if (!loadExistingSlug.value) return
  const game = allGames.find((g) => g.slug === loadExistingSlug.value)
  if (!game) return
  importError.value = ''
  Object.assign(form, formFromRaw(gameToRawForForm(game)))
  showToast(`已载入《${game.title}》到表单，可修改后重新导出`)
}

function resetForm(): void {
  Object.assign(form, blankForm())
  importError.value = ''
  loadExistingSlug.value = ''
  showToast('已清空，当前是新建模板')
}

function setRecommended(index: number): void {
  form.downloads.forEach((item, i) => {
    item.recommended = i === index ? !item.recommended : false
  })
}

/* ---------- 校验 ---------- */

const slugInvalid = computed(() => {
  const slug = form.slug.trim()
  return Boolean(slug) && !/^[a-z0-9][a-z0-9-]*$/.test(slug)
})

const errors = computed<string[]>(() => {
  const list: string[] = []
  const slug = form.slug.trim()
  if (slug && !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    list.push('slug 只能包含小写字母、数字和连字符，且以字母或数字开头')
  }
  if (!form.title.trim()) list.push('缺少必填项：游戏名（title）')
  if (!form.cover.trim()) list.push('缺少必填项：封面图（cover）')

  if (form.video.enabled) {
    if (!form.video.bvid.trim()) list.push('B站视频：已勾选显示视频，请填写 BV 号')
    else if (!isValidBvid(form.video.bvid)) list.push('B站视频：没有识别到合法的 BV 号（如 BV1xxxxxxxxx）')
  }

  form.gallery.forEach((item, i) => {
    if (!item.src.trim()) list.push(`图集第 ${i + 1} 项缺少图片路径（src）`)
  })

  form.content.forEach((block, i) => {
    const where = `图文介绍第 ${i + 1} 块（${blockLabel(block.type)}）`
    switch (block.type) {
      case 'heading':
      case 'paragraph':
      case 'quote':
        if (!block.text.trim()) list.push(`${where}：缺少文字内容`)
        break
      case 'list':
        if (!block.items.some((item) => item.trim())) list.push(`${where}：至少填写一条列表项`)
        break
      case 'image':
        if (!block.src.trim()) list.push(`${where}：缺少图片路径（src）`)
        break
      case 'gallery':
        if (!block.images.length) list.push(`${where}：至少添加一张图片`)
        block.images.forEach((img, j) => {
          if (!img.src.trim()) list.push(`${where}：第 ${j + 1} 张图缺少图片路径（src）`)
        })
        break
      case 'bilibili':
        if (!block.bvid.trim()) list.push(`${where}：缺少 BV 号`)
        else if (!isValidBvid(block.bvid)) list.push(`${where}：没有识别到合法的 BV 号`)
        break
      case 'code':
        if (!block.code.trim()) list.push(`${where}：代码内容为空`)
        break
      case 'divider':
        break
    }
  })

  if (!form.downloads.length) {
    list.push('至少需要 1 个下载链接（downloads）')
  }
  form.downloads.forEach((d, i) => {
    const where = `下载项第 ${i + 1} 项`
    if (!d.label.trim()) list.push(`${where}：缺少按钮文字（label）`)
    if (!d.url.trim()) list.push(`${where}：缺少链接网址（url）`)
    else if (!isUsableUrl(d.url.trim())) list.push(`${where}：网址需要以 http(s):// 开头，或站内 / 路径`)
  })

  form.links.forEach((l, i) => {
    const where = `相关链接第 ${i + 1} 项`
    if (!l.label.trim()) list.push(`${where}：缺少链接名称（label）`)
    if (!l.url.trim()) list.push(`${where}：缺少链接网址（url）`)
    else if (!isUsableUrl(l.url.trim())) list.push(`${where}：网址需要以 http(s):// 开头，或站内 / 路径`)
  })

  return list
})

/* ---------- 表单 -> JSON ---------- */

function buildGallery(rows: GalleryForm[]): Array<Record<string, string>> {
  return rows
    .filter((r) => r.src.trim())
    .map((r) => {
      const out: Record<string, string> = { src: r.src.trim() }
      if (r.caption.trim()) out.caption = r.caption.trim()
      if (r.alt.trim()) out.alt = r.alt.trim()
      return out
    })
}

function buildBlockJson(block: BlockForm): Record<string, unknown> | null {
  switch (block.type) {
    case 'heading': {
      const text = block.text.trim()
      if (!text) return null
      return { type: 'heading', text, level: block.level === 3 ? 3 : 2 }
    }
    case 'paragraph': {
      const text = block.text.trim()
      return text ? { type: 'paragraph', text } : null
    }
    case 'list': {
      const items = block.items.map((item) => item.trim()).filter(Boolean)
      if (!items.length) return null
      const out: Record<string, unknown> = { type: 'list', items }
      if (block.ordered) out.ordered = true
      return out
    }
    case 'quote': {
      const text = block.text.trim()
      if (!text) return null
      const out: Record<string, unknown> = { type: 'quote', text }
      if (block.cite.trim()) out.cite = block.cite.trim()
      return out
    }
    case 'image': {
      const src = block.src.trim()
      if (!src) return null
      const out: Record<string, unknown> = { type: 'image', src }
      if (block.caption.trim()) out.caption = block.caption.trim()
      if (block.alt.trim()) out.alt = block.alt.trim()
      return out
    }
    case 'gallery': {
      const images = buildGallery(block.images)
      if (!images.length) return null
      const out: Record<string, unknown> = { type: 'gallery', images, columns: block.columns === 3 ? 3 : 2 }
      if (block.caption.trim()) out.caption = block.caption.trim()
      return out
    }
    case 'bilibili': {
      const raw = block.bvid.trim()
      if (!raw) return null
      const out: Record<string, unknown> = {
        type: 'bilibili',
        bvid: extractBvid(raw) || raw,
        page: asNum(block.page, 1),
      }
      if (block.title.trim()) out.title = block.title.trim()
      if (block.cover.trim()) out.cover = block.cover.trim()
      if (block.credit.trim()) out.credit = block.credit.trim()
      if (block.caption.trim()) out.caption = block.caption.trim()
      return out
    }
    case 'code': {
      if (!block.code.trim()) return null
      const out: Record<string, unknown> = { type: 'code', code: block.code }
      if (block.language.trim()) out.language = block.language.trim()
      return out
    }
    case 'divider':
      return { type: 'divider' }
    default:
      return null
  }
}

function buildGameJson(): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const slug = form.slug.trim()
  if (slug) out.slug = slug
  out.title = form.title.trim()
  if (form.subtitle.trim()) out.subtitle = form.subtitle.trim()
  if (form.summary.trim()) out.summary = form.summary.trim()
  if (form.platform.trim()) out.platform = form.platform.trim()
  const tags = form.tags.map((t) => t.trim()).filter(Boolean)
  if (tags.length) out.tags = tags
  if (form.version.trim()) out.version = form.version.trim()
  if (form.releaseDate.trim()) out.releaseDate = form.releaseDate.trim()
  if (form.developer.trim()) out.developer = form.developer.trim()
  if (form.size.trim()) out.size = form.size.trim()
  if (form.format.trim()) out.format = form.format.trim()
  out.accent = form.accent.trim() || '#66c0f4'
  out.cover = form.cover.trim()
  if (form.hero.trim()) out.hero = form.hero.trim()

  const gallery = buildGallery(form.gallery)
  if (gallery.length) out.gallery = gallery

  if (form.video.enabled && form.video.bvid.trim()) {
    const v: Record<string, unknown> = {
      bvid: extractBvid(form.video.bvid) || form.video.bvid.trim(),
      page: asNum(form.video.page, 1),
    }
    if (form.video.title.trim()) v.title = form.video.title.trim()
    if (form.video.cover.trim()) v.cover = form.video.cover.trim()
    if (form.video.credit.trim()) v.credit = form.video.credit.trim()
    out.video = v
  }

  const blocks = form.content
    .map(buildBlockJson)
    .filter((b): b is Record<string, unknown> => b !== null)
  if (blocks.length) out.content = blocks

  out.downloads = form.downloads.map((d) => {
    const item: Record<string, unknown> = { label: d.label.trim(), url: d.url.trim() }
    if (d.platform.trim()) item.platform = d.platform.trim()
    if (d.version.trim()) item.version = d.version.trim()
    if (d.size.trim()) item.size = d.size.trim()
    if (d.format.trim()) item.format = d.format.trim()
    if (d.note.trim()) item.note = d.note.trim()
    if (d.recommended) item.recommended = true
    return item
  })

  const links = form.links
    .filter((l) => l.label.trim() || l.url.trim())
    .map((l) => {
      const item: Record<string, unknown> = { label: l.label.trim(), url: l.url.trim() }
      if (l.icon.trim()) item.icon = l.icon.trim()
      return item
    })
  if (links.length) out.links = links

  return out
}

const jsonText = computed(() => JSON.stringify(buildGameJson(), null, 2))
const effectiveSlug = computed(() => form.slug.trim() || '<slug>')
const fileName = computed(() => `${form.slug.trim() || 'game'}.json`)

async function handleCopy(): Promise<void> {
  const ok = await copyText(`${jsonText.value}\n`)
  if (ok) {
    showToast(errors.value.length ? `已复制 JSON（还有 ${errors.value.length} 处待修正）` : '已复制 JSON 到剪贴板')
  } else {
    showToast('复制失败，请手动选中右侧文本框复制')
  }
}

function handleDownload(): void {
  downloadText(fileName.value, `${jsonText.value}\n`, 'application/json')
  showToast(`已下载 ${fileName.value}，请放到 src/content/games/`)
}
</script>

<template>
  <div class="editor-layout">
    <!-- 左侧：表单 -->
    <div class="editor-form">
      <div class="editor-toolbar">
        <button type="button" class="btn btn-primary" @click="fileInput?.click()">
                    导入 JSON 文件
        </button>
        <button type="button" class="btn btn-ghost" :class="{ 'is-active': pasteOpen }" @click="pasteOpen = !pasteOpen">
                    {{ pasteOpen ? '收起粘贴框' : '粘贴 JSON' }}
        </button>
        <select v-model="loadExistingSlug" class="select" style="max-width: 204px" aria-label="载入站内已有游戏" @change="loadExisting">
          <option value="">载入站内已有游戏…</option>
          <option v-for="game in allGames" :key="game.slug" :value="game.slug">{{ game.title }}（{{ game.slug }}）</option>
        </select>
        <button type="button" class="btn btn-ghost" @click="resetForm">
                    清空新建
        </button>
        <input ref="fileInput" type="file" accept=".json,application/json" class="sr-only" @change="onFileChange" />
      </div>

      <div v-if="importError" class="error-list" role="alert">
        <strong>导入失败</strong>
        {{ importError }}
      </div>

      <div v-if="pasteOpen" class="paste-box">
        <label class="field">
          <span class="field__label">粘贴游戏 JSON 文本（导入后会回填整个表单）</span>
          <textarea
            v-model="pasteText"
            class="textarea textarea--code"
            placeholder='{ "slug": "my-game", "title": "我的小游戏", "cover": "/images/games/my-game/cover.jpg", "downloads": [] }'
          ></textarea>
        </label>
        <div class="add-row">
          <button type="button" class="btn btn-primary" @click="applyJsonText(pasteText)">解析并回填表单</button>
          <button type="button" class="btn btn-ghost" @click="pasteOpen = false">取消</button>
        </div>
      </div>

      <!-- 基础信息 -->
      <section class="editor-section" aria-labelledby="sec-basic">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-basic" class="editor-section__title">基础信息</h3>
            <p class="editor-section__hint">会显示在卡片、榜单预览和详情页顶部。</p>
          </div>
        </div>
        <div class="form-grid">
          <label class="field">
            <span class="field__label">游戏名 title<span class="req">*</span></span>
            <input v-model="form.title" class="input" :class="{ 'is-error': !form.title.trim() }" placeholder="例如：星尘跳跃" maxlength="60" />
          </label>
          <label class="field">
            <span class="field__label">副标题 subtitle</span>
            <input v-model="form.subtitle" class="input" placeholder="一句话副标题" />
          </label>
          <label class="field">
            <span class="field__label">slug（文件名 / 网址标识）</span>
            <input v-model="form.slug" class="input input--mono" :class="{ 'is-error': slugInvalid }" placeholder="my-game（留空则取文件名）" />
            <span class="field__hint">只能是小写字母、数字和连字符；它同时是 JSON 文件名与详情页地址。</span>
          </label>
          <label class="field">
            <span class="field__label">开发者 developer</span>
            <input v-model="form.developer" class="input" placeholder="你的名字 / 工作室" />
          </label>
          <label class="field span-2">
            <span class="field__label">一句话简介 summary</span>
            <textarea v-model="form.summary" class="textarea" placeholder="一两句话介绍玩法与风格，会出现在榜单右侧预览和详情页。"></textarea>
          </label>
        </div>
      </section>

      <!-- 分类与平台 -->
      <section class="editor-section" aria-labelledby="sec-class">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-class" class="editor-section__title">平台与类型标签</h3>
            <p class="editor-section__hint">platform 显示在卡片标题下方与详情页元信息行；类型标签用于全部游戏页的筛选。</p>
          </div>
        </div>
        <div class="form-grid">
          <label class="field">
            <span class="field__label">平台 platform</span>
            <input v-model="form.platform" class="input" placeholder="Windows / 网页" />
            <span class="field__hint">多个平台用 / 分隔，全部游戏页会拆开作为筛选项。</span>
          </label>
          <div class="field">
            <span class="field__label">类型标签 tags</span>
            <div v-for="(tag, i) in form.tags" :key="i" class="repeat-item repeat-item--compact">
              <div class="repeat-item__head">
                <div style="flex: 1 1 auto; min-width: 0">
                  <input v-model="form.tags[i]" class="input" placeholder="例如：平台跳跃" :aria-label="`标签 ${i + 1}`" />
                </div>
                <div class="repeat-item__tools">
                  <button type="button" class="icon-btn" :disabled="i === 0" aria-label="上移标签" @click="moveItem(form.tags, i, -1)">
                    ↑
                  </button>
                  <button type="button" class="icon-btn" :disabled="i === form.tags.length - 1" aria-label="下移标签" @click="moveItem(form.tags, i, 1)">
                    ↓
                  </button>
                  <button type="button" class="icon-btn icon-btn--danger" aria-label="删除标签" @click="removeItem(form.tags, i)">
                    ×
                  </button>
                </div>
              </div>
            </div>
            <div>
              <button type="button" class="btn btn-ghost" @click="form.tags.push('')">
                [+]
                添加标签
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 版本与外观 -->
      <section class="editor-section" aria-labelledby="sec-meta">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-meta" class="editor-section__title">版本与外观</h3>
            <p class="editor-section__hint">显示在详情页的「游戏信息」与元信息行里；accent 用作详情页标签行末尾的强调色色块。</p>
          </div>
        </div>
        <div class="form-grid form-grid--3">
          <label class="field">
            <span class="field__label">版本 version</span>
            <input v-model="form.version" class="input" placeholder="v0.1.0" />
          </label>
          <label class="field">
            <span class="field__label">发布日期 releaseDate</span>
            <input v-model="form.releaseDate" type="date" class="input" />
          </label>
          <label class="field">
            <span class="field__label">大小 size</span>
            <input v-model="form.size" class="input" placeholder="48 MB" />
          </label>
          <label class="field">
            <span class="field__label">格式 format</span>
            <input v-model="form.format" class="input" placeholder="ZIP / APK / 网页" />
          </label>
          <div class="field">
            <span class="field__label">accent 主题强调色</span>
            <div style="display: flex; gap: 8px">
              <input
                v-model="form.accent"
                type="color"
                aria-label="选择强调色"
                style="width: 42px; height: 37px; padding: 2px; background: #263a4e; border: 1px solid rgba(255, 255, 255, 0.14); border-radius: 2px; flex: none"
              />
              <input v-model="form.accent" class="input input--mono" placeholder="#66c0f4" aria-label="强调色十六进制值" />
            </div>
          </div>
        </div>
      </section>

      <!-- 媒体：封面 / 英雄图 / 截图 -->
      <section class="editor-section" aria-labelledby="sec-media">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-media" class="editor-section__title">封面、英雄图与截图</h3>
            <p class="editor-section__hint">这里只填写路径，图片文件本身需要放到 <code>public/images/games/{{ effectiveSlug }}/</code>。右侧是实时预览。</p>
          </div>
        </div>

        <div class="field" style="margin-bottom: 14px">
          <span class="field__label">封面图 cover<span class="req">*</span></span>
          <div class="image-field">
            <SmartImage class="img-preview" :src="form.cover" alt="封面预览" />
            <div class="field">
              <input
                v-model="form.cover"
                class="input"
                :class="{ 'is-error': !form.cover.trim() }"
                placeholder="/images/games/my-game/cover.jpg"
                aria-label="封面图路径"
              />
              <span class="field__hint">建议 920×430（460:215 横图），用于卡片、榜单缩略图与详情页封面。也可以填 https:// 图片地址。</span>
            </div>
          </div>
        </div>

        <div class="field" style="margin-bottom: 14px">
          <span class="field__label">英雄背景图 hero（可选，不填则用封面）</span>
          <div class="image-field">
            <SmartImage class="img-preview" :src="form.hero || form.cover" alt="英雄背景图预览" />
            <div class="field">
              <input v-model="form.hero" class="input" placeholder="/images/games/my-game/hero.jpg" aria-label="英雄背景图路径" />
              <span class="field__hint">建议 1920×780 以上的横图，用于详情页顶部主视觉（Fig 1）；不填则使用封面图。</span>
            </div>
          </div>
        </div>

        <div class="field">
          <span class="field__label">截图图集 gallery（{{ form.gallery.length }} 张）</span>
          <div v-for="(item, i) in form.gallery" :key="i" class="repeat-item">
            <div class="repeat-item__head">
              <div class="repeat-item__title">
                                <span>截图 {{ i + 1 }}{{ item.caption ? ` · ${item.caption}` : '' }}</span>
              </div>
              <div class="repeat-item__tools">
                <button type="button" class="icon-btn" :disabled="i === 0" aria-label="上移截图" @click="moveItem(form.gallery, i, -1)">
                  ↑
                </button>
                <button type="button" class="icon-btn" :disabled="i === form.gallery.length - 1" aria-label="下移截图" @click="moveItem(form.gallery, i, 1)">
                  ↓
                </button>
                <button type="button" class="icon-btn icon-btn--danger" aria-label="删除截图" @click="removeItem(form.gallery, i)">
                  ×
                </button>
              </div>
            </div>
            <div class="image-field">
              <SmartImage class="img-preview img-preview--wide" :src="item.src" alt="截图预览" />
              <div class="form-grid">
                <label class="field span-2">
                  <span class="field__label">图片路径 src</span>
                  <input v-model="item.src" class="input" :class="{ 'is-error': !item.src.trim() }" placeholder="/images/games/my-game/01.jpg" />
                </label>
                <label class="field">
                  <span class="field__label">说明 caption</span>
                  <input v-model="item.caption" class="input" placeholder="实机画面：…" />
                </label>
                <label class="field">
                  <span class="field__label">替代文字 alt</span>
                  <input v-model="item.alt" class="input" placeholder="给读屏软件的画面描述" />
                </label>
              </div>
            </div>
          </div>
          <div>
            <button type="button" class="btn btn-ghost" @click="form.gallery.push({ src: '', caption: '', alt: '' })">
              [+]
              添加截图
            </button>
          </div>
        </div>
      </section>

      <!-- 图文介绍 -->
      <section class="editor-section" aria-labelledby="sec-content">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-content" class="editor-section__title">图文介绍 content</h3>
            <p class="editor-section__hint">
              正文由区块组成，可添加、删除、上下移动。段落与列表文字支持 **加粗**、`行内代码`、[链接文字](https://example.com)。
            </p>
          </div>
        </div>

        <div v-if="!form.content.length" class="empty" style="padding: 20px">
          还没有正文区块，点击下方按钮添加第一块。
        </div>

        <div v-for="(block, bi) in form.content" :key="bi" class="repeat-item">
          <div class="repeat-item__head">
            <div class="repeat-item__title">
              
              <span>第 {{ bi + 1 }} 块 · {{ blockLabel(block.type) }}</span>
            </div>
            <div class="repeat-item__tools">
              <button type="button" class="icon-btn" :disabled="bi === 0" aria-label="上移区块" @click="moveItem(form.content, bi, -1)">
                ↑
              </button>
              <button type="button" class="icon-btn" :disabled="bi === form.content.length - 1" aria-label="下移区块" @click="moveItem(form.content, bi, 1)">
                ↓
              </button>
              <button type="button" class="icon-btn icon-btn--danger" aria-label="删除区块" @click="removeItem(form.content, bi)">
                ×
              </button>
            </div>
          </div>

          <!-- heading -->
          <div v-if="block.type === 'heading'" class="form-grid">
            <label class="field">
              <span class="field__label">标题文字</span>
              <input v-model="block.text" class="input" placeholder="例如：玩法特色" />
            </label>
            <label class="field">
              <span class="field__label">级别</span>
              <select v-model.number="block.level" class="select">
                <option :value="2">小标题（h2）</option>
                <option :value="3">次级小标题（h3）</option>
              </select>
            </label>
          </div>

          <!-- paragraph -->
          <label v-else-if="block.type === 'paragraph'" class="field">
            <span class="field__label">段落文字</span>
            <textarea v-model="block.text" class="textarea" placeholder="支持 **加粗**、`行内代码`、[链接文字](https://example.com)"></textarea>
          </label>

          <!-- list -->
          <div v-else-if="block.type === 'list'">
            <label class="checkbox" style="margin-bottom: 8px">
              <input v-model="block.ordered" type="checkbox" />
              有序列表（1. 2. 3.）
            </label>
            <div v-for="(item, ii) in block.items" :key="ii" class="repeat-item repeat-item--compact">
              <div class="repeat-item__head">
                <div style="flex: 1 1 auto; min-width: 0">
                  <input v-model="block.items[ii]" class="input" :aria-label="`列表项 ${ii + 1}`" placeholder="列表项内容" />
                </div>
                <div class="repeat-item__tools">
                  <button type="button" class="icon-btn" :disabled="ii === 0" aria-label="上移列表项" @click="moveItem(block.items, ii, -1)">
                    ↑
                  </button>
                  <button type="button" class="icon-btn" :disabled="ii === block.items.length - 1" aria-label="下移列表项" @click="moveItem(block.items, ii, 1)">
                    ↓
                  </button>
                  <button type="button" class="icon-btn icon-btn--danger" aria-label="删除列表项" @click="removeItem(block.items, ii)">
                    ×
                  </button>
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-ghost" @click="block.items.push('')">
              [+]
              添加列表项
            </button>
          </div>

          <!-- quote -->
          <div v-else-if="block.type === 'quote'" class="form-grid">
            <label class="field span-2">
              <span class="field__label">引用文字</span>
              <textarea v-model="block.text" class="textarea" placeholder="想强调的一句话"></textarea>
            </label>
            <label class="field span-2">
              <span class="field__label">出处 cite（可选）</span>
              <input v-model="block.cite" class="input" placeholder="例如：设计笔记" />
            </label>
          </div>

          <!-- image -->
          <div v-else-if="block.type === 'image'" class="image-field">
            <SmartImage class="img-preview img-preview--wide" :src="block.src" alt="正文图片预览" />
            <div class="form-grid">
              <label class="field span-2">
                <span class="field__label">图片路径 src</span>
                <input v-model="block.src" class="input" :class="{ 'is-error': !block.src.trim() }" placeholder="/images/games/my-game/02.jpg" />
              </label>
              <label class="field">
                <span class="field__label">说明 caption（可选）</span>
                <input v-model="block.caption" class="input" placeholder="图片下方的说明" />
              </label>
              <label class="field">
                <span class="field__label">替代文字 alt（可选）</span>
                <input v-model="block.alt" class="input" placeholder="给读屏软件的画面描述" />
              </label>
            </div>
          </div>

          <!-- gallery -->
          <div v-else-if="block.type === 'gallery'">
            <div class="form-grid" style="margin-bottom: 10px">
              <label class="field">
                <span class="field__label">每行列数 columns</span>
                <select v-model.number="block.columns" class="select">
                  <option :value="2">2 列</option>
                  <option :value="3">3 列</option>
                </select>
              </label>
              <label class="field">
                <span class="field__label">图集说明 caption（可选）</span>
                <input v-model="block.caption" class="input" placeholder="图集下方的说明" />
              </label>
            </div>
            <div v-for="(img, ii) in block.images" :key="ii" class="repeat-item">
              <div class="repeat-item__head">
                <div class="repeat-item__title">
                                    <span>图集图片 {{ ii + 1 }}</span>
                </div>
                <div class="repeat-item__tools">
                  <button type="button" class="icon-btn" :disabled="ii === 0" aria-label="上移图片" @click="moveItem(block.images, ii, -1)">
                    ↑
                  </button>
                  <button type="button" class="icon-btn" :disabled="ii === block.images.length - 1" aria-label="下移图片" @click="moveItem(block.images, ii, 1)">
                    ↓
                  </button>
                  <button type="button" class="icon-btn icon-btn--danger" aria-label="删除图片" @click="removeItem(block.images, ii)">
                    ×
                  </button>
                </div>
              </div>
              <div class="image-field">
                <SmartImage class="img-preview img-preview--wide" :src="img.src" alt="图集图片预览" />
                <div class="form-grid">
                  <label class="field span-2">
                    <span class="field__label">图片路径 src</span>
                    <input v-model="img.src" class="input" :class="{ 'is-error': !img.src.trim() }" placeholder="/images/games/my-game/03.jpg" />
                  </label>
                  <label class="field">
                    <span class="field__label">说明 caption</span>
                    <input v-model="img.caption" class="input" />
                  </label>
                  <label class="field">
                    <span class="field__label">替代文字 alt</span>
                    <input v-model="img.alt" class="input" />
                  </label>
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-ghost" @click="block.images.push({ src: '', caption: '', alt: '' })">
              [+]
              添加图集图片
            </button>
          </div>

          <!-- bilibili -->
          <div v-else-if="block.type === 'bilibili'" class="form-grid">
            <label class="field span-2">
              <span class="field__label">BV 号或 B站视频链接</span>
              <input v-model="block.bvid" class="input input--mono" placeholder="BV1xxxxxxxxx 或 https://www.bilibili.com/video/BV..." />
            </label>
            <label class="field">
              <span class="field__label">分 P page</span>
              <input v-model.number="block.page" type="number" min="1" class="input" />
            </label>
            <label class="field">
              <span class="field__label">视频标题 title（可选）</span>
              <input v-model="block.title" class="input" />
            </label>
            <label class="field">
              <span class="field__label">封面图 cover（可选，路径或网址）</span>
              <input v-model="block.cover" class="input" />
            </label>
            <label class="field">
              <span class="field__label">来源署名 credit（可选）</span>
              <input v-model="block.credit" class="input" />
            </label>
            <label class="field span-2">
              <span class="field__label">说明 caption（可选）</span>
              <input v-model="block.caption" class="input" />
            </label>
          </div>

          <!-- code -->
          <div v-else-if="block.type === 'code'" class="form-grid">
            <label class="field span-2">
              <span class="field__label">代码 / 文本内容</span>
              <textarea v-model="block.code" class="textarea textarea--code" spellcheck="false"></textarea>
            </label>
            <label class="field">
              <span class="field__label">语言标识 language（可选）</span>
              <input v-model="block.language" class="input" placeholder="例如：js / text / 操作说明" />
            </label>
          </div>

          <!-- divider -->
          <p v-else class="field__hint">分隔线：在正文中显示一条细横线，不需要填写其他内容。</p>
        </div>

        <div class="block-picker" aria-label="添加正文区块">
          <button v-for="def in BLOCK_DEFS" :key="def.type" type="button" class="btn btn-ghost" @click="form.content.push(newBlock(def.type))">
            [+]
            {{ def.label }}
          </button>
        </div>
      </section>

      <!-- B站视频（顶层） -->
      <section class="editor-section" aria-labelledby="sec-video">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-video" class="editor-section__title">B站视频 video（可选）</h3>
            <p class="editor-section__hint">勾选后会在详情页显示一个独立的「游戏视频」区块。访客点击播放后才会加载 B站播放器。</p>
          </div>
        </div>
        <label class="checkbox">
          <input v-model="form.video.enabled" type="checkbox" />
          在详情页显示 B站视频
        </label>
        <div v-if="form.video.enabled" class="form-grid" style="margin-top: 12px">
          <label class="field span-2">
            <span class="field__label">BV 号或 B站视频链接<span class="req">*</span></span>
            <input v-model="form.video.bvid" class="input input--mono" placeholder="BV1xxxxxxxxx 或 https://www.bilibili.com/video/BV..." />
          </label>
          <label class="field">
            <span class="field__label">分 P page</span>
            <input v-model.number="form.video.page" type="number" min="1" class="input" />
          </label>
          <label class="field">
            <span class="field__label">视频标题 title（可选）</span>
            <input v-model="form.video.title" class="input" placeholder="游戏预告片" />
          </label>
          <label class="field">
            <span class="field__label">封面图 cover（可选，路径或网址）</span>
            <input v-model="form.video.cover" class="input" placeholder="/images/games/my-game/video-cover.jpg" />
          </label>
          <label class="field">
            <span class="field__label">来源署名 credit（可选）</span>
            <input v-model="form.video.credit" class="input" placeholder="视频作者 / 来源" />
          </label>
        </div>
      </section>

      <!-- 下载链接 -->
      <section class="editor-section" aria-labelledby="sec-downloads">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-downloads" class="editor-section__title">下载链接 downloads</h3>
            <p class="editor-section__hint">每个链接都会在新标签页打开你预设的网址。标为「主按钮」的那一项会做成详情页顶部的深色主按钮（没有标记则用第一项），其余进入「更多下载」。</p>
          </div>
        </div>

        <div v-if="!form.downloads.length" class="error-list" role="alert">至少需要保留 1 个下载链接。</div>

        <div v-for="(item, i) in form.downloads" :key="i" class="repeat-item">
          <div class="repeat-item__head">
            <div class="repeat-item__title">
                            <span>下载项 {{ i + 1 }}{{ item.label ? ` · ${item.label}` : '' }}</span>
            </div>
            <div class="repeat-item__tools">
              <button type="button" class="icon-btn" :disabled="i === 0" aria-label="上移下载项" @click="moveItem(form.downloads, i, -1)">
                ↑
              </button>
              <button type="button" class="icon-btn" :disabled="i === form.downloads.length - 1" aria-label="下移下载项" @click="moveItem(form.downloads, i, 1)">
                ↓
              </button>
              <button type="button" class="icon-btn icon-btn--danger" aria-label="删除下载项" @click="removeItem(form.downloads, i)">
                ×
              </button>
            </div>
          </div>
          <div class="form-grid">
            <label class="field span-2">
              <span class="field__label">按钮文字 label<span class="req">*</span></span>
              <input v-model="item.label" class="input" :class="{ 'is-error': !item.label.trim() }" placeholder="下载 Windows 版 v0.1.0" />
            </label>
            <label class="field span-2">
              <span class="field__label">预设网址 url<span class="req">*</span></span>
              <input
                v-model="item.url"
                class="input input--mono"
                :class="{ 'is-error': !item.url.trim() || !isUsableUrl(item.url.trim()) }"
                placeholder="https://example.com/my-game/download.zip"
              />
              <span class="field__hint">可以是网盘、GitHub Release、itch.io 或站内文件路径（/downloads/xxx.zip）。</span>
            </label>
            <label class="field">
              <span class="field__label">平台 platform</span>
              <input v-model="item.platform" class="input" placeholder="Windows 10 / 11 (64 位)" />
            </label>
            <label class="field">
              <span class="field__label">版本 version</span>
              <input v-model="item.version" class="input" placeholder="v0.1.0" />
            </label>
            <label class="field">
              <span class="field__label">大小 size</span>
              <input v-model="item.size" class="input" placeholder="48 MB" />
            </label>
            <label class="field">
              <span class="field__label">格式 format</span>
              <input v-model="item.format" class="input" placeholder="ZIP / APK / 网页" />
            </label>
            <label class="field span-2">
              <span class="field__label">备注 note（可选）</span>
              <textarea v-model="item.note" class="textarea" style="min-height: 60px" placeholder="安装说明、提取码或补充说明"></textarea>
            </label>
            <div class="field span-2">
              <label class="checkbox">
                <input type="checkbox" :checked="item.recommended" @change="setRecommended(i)" />
                设为主按钮（绿色大按钮，只能选一项）
              </label>
            </div>
          </div>
        </div>

        <button type="button" class="btn btn-ghost" @click="form.downloads.push(blankDownload())">
          [+]
          添加下载链接
        </button>
      </section>

      <!-- 相关链接 -->
      <section class="editor-section" aria-labelledby="sec-links">
        <div class="editor-section__head">
          <div>
            <h3 id="sec-links" class="editor-section__title">相关链接 links（可选）</h3>
            <p class="editor-section__hint">详情页的「相关链接」区域会列出这些链接，例如官网、开发日志、B站专栏。</p>
          </div>
        </div>

        <div v-for="(link, i) in form.links" :key="i" class="repeat-item">
          <div class="repeat-item__head">
            <div class="repeat-item__title">
                            <span>链接 {{ i + 1 }}{{ link.label ? ` · ${link.label}` : '' }}</span>
            </div>
            <div class="repeat-item__tools">
              <button type="button" class="icon-btn" :disabled="i === 0" aria-label="上移链接" @click="moveItem(form.links, i, -1)">
                ↑
              </button>
              <button type="button" class="icon-btn" :disabled="i === form.links.length - 1" aria-label="下移链接" @click="moveItem(form.links, i, 1)">
                ↓
              </button>
              <button type="button" class="icon-btn icon-btn--danger" aria-label="删除链接" @click="removeItem(form.links, i)">
                ×
              </button>
            </div>
          </div>
          <div class="form-grid">
            <label class="field">
              <span class="field__label">链接名称 label<span class="req">*</span></span>
              <input v-model="link.label" class="input" placeholder="开发日志" />
            </label>
            <label class="field">
              <span class="field__label">网址 url<span class="req">*</span></span>
              <input v-model="link.url" class="input input--mono" placeholder="https://example.com/devlog" />
            </label>
            <label class="field span-2">
              <span class="field__label">图标标识 icon（可选）</span>
              <input v-model="link.icon" class="input" placeholder="留空即可" />
            </label>
          </div>
        </div>

        <button type="button" class="btn btn-ghost" @click="form.links.push({ label: '', url: '', icon: '' })">
          [+]
          添加相关链接
        </button>
      </section>
    </div>

    <!-- 右侧：实时 JSON 预览与导出 -->
    <aside class="editor-preview" aria-label="JSON 预览与导出">
      <div class="editor-preview__title">
        <span>JSON 预览</span>
        <span>{{ fileName }}</span>
      </div>
      <div class="editor-preview__actions">
        <button type="button" class="btn btn-primary" @click="handleCopy">
                    复制 JSON
        </button>
        <button type="button" class="btn btn-secondary btn-md" @click="handleDownload">
                    下载 {{ fileName }}
        </button>
      </div>

      <div v-if="errors.length" class="error-list" role="alert">
        <strong>还有 {{ errors.length }} 处需要修正</strong>
        <ul>
          <li v-for="(err, i) in errors" :key="i">{{ err }}</li>
        </ul>
      </div>
      <div v-else class="notice">
        校验通过，可以复制或下载 <code>{{ fileName }}</code>。下载后请放到 <code>src/content/games/</code>。
      </div>

      <pre class="editor-json" tabindex="0" aria-label="生成的游戏 JSON 预览">{{ jsonText }}</pre>

      <div class="editor-path">
        <div>JSON 保存到：<code>src/content/games/{{ fileName }}</code></div>
        <div>图片放到：<code>public/images/games/{{ effectiveSlug }}/</code></div>
        <div>保存后 push 到 GitHub，Actions 重新部署后生效。想让游戏上主页，再到「主页编排器」里把 slug 排进去。</div>
      </div>
    </aside>
  </div>
</template>
