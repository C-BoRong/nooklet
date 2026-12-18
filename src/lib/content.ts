import siteRaw from '@/content/site.json'
import homepageRaw from '@/content/homepage.json'
import { buildBiliVideo } from '@/lib/bilibili'
import type {
  ContentBlock,
  DownloadItem,
  Facets,
  GalleryImage,
  Game,
  LinkItem,
  RawGame,
  RawHomepage,
  RawVideo,
  ResolvedHomepage,
  SiteConfig,
} from '@/types/content'

export const site = siteRaw as SiteConfig
export const homepage = homepageRaw as RawHomepage

const gameModules = import.meta.glob('../content/games/*.json', { eager: true }) as Record<
  string,
  { default: unknown }
>

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : value === undefined || value === null ? '' : String(value).trim()
}

function optionalText(value: unknown): string | undefined {
  const t = text(value)
  return t ? t : undefined
}

function fileSlug(path: string): string {
  return (path.split('/').pop() || '').replace(/\.json$/i, '')
}

function normalizeGallery(list: unknown): GalleryImage[] {
  if (!Array.isArray(list)) return []
  const out: GalleryImage[] = []
  for (const item of list) {
    if (typeof item === 'string') {
      const src = item.trim()
      if (src) out.push({ src })
    } else if (item && typeof item === 'object') {
      const obj = item as Record<string, unknown>
      const src = text(obj.src)
      if (!src) continue
      const image: GalleryImage = { src }
      const caption = optionalText(obj.caption)
      const alt = optionalText(obj.alt)
      if (caption) image.caption = caption
      if (alt) image.alt = alt
      out.push(image)
    }
  }
  return out
}

function normalizeContent(list: unknown): ContentBlock[] {
  if (!Array.isArray(list)) return []
  const out: ContentBlock[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Record<string, unknown>
    const type = text(raw.type)
    switch (type) {
      case 'heading': {
        const t = text(raw.text)
        if (!t) continue
        out.push({ type: 'heading', text: t, level: raw.level === 3 ? 3 : 2 })
        break
      }
      case 'paragraph': {
        const t = text(raw.text)
        if (!t) continue
        out.push({ type: 'paragraph', text: t })
        break
      }
      case 'list': {
        const items = Array.isArray(raw.items) ? raw.items.map((i) => text(i)).filter(Boolean) : []
        if (!items.length) continue
        out.push({ type: 'list', items, ordered: Boolean(raw.ordered) })
        break
      }
      case 'quote': {
        const t = text(raw.text)
        if (!t) continue
        const block: ContentBlock = { type: 'quote', text: t }
        const cite = optionalText(raw.cite)
        if (cite) block.cite = cite
        out.push(block)
        break
      }
      case 'image': {
        const src = text(raw.src)
        if (!src) continue
        const block: ContentBlock = { type: 'image', src }
        const caption = optionalText(raw.caption)
        const alt = optionalText(raw.alt)
        if (caption) block.caption = caption
        if (alt) block.alt = alt
        out.push(block)
        break
      }
      case 'gallery': {
        const images = normalizeGallery(raw.images)
        if (!images.length) continue
        const block: ContentBlock = {
          type: 'gallery',
          images,
          columns: raw.columns === 3 ? 3 : 2,
        }
        const caption = optionalText(raw.caption)
        if (caption) block.caption = caption
        out.push(block)
        break
      }
      case 'bilibili': {
        const source: RawVideo = {
          bvid: text(raw.bvid),
          page: typeof raw.page === 'number' ? raw.page : undefined,
          title: optionalText(raw.title),
          cover: optionalText(raw.cover),
          credit: optionalText(raw.credit),
        }
        const video = buildBiliVideo(source)
        if (!video) continue
        const block: ContentBlock = { type: 'bilibili', video }
        const caption = optionalText(raw.caption)
        if (caption) block.caption = caption
        out.push(block)
        break
      }
      case 'code': {
        const code = typeof raw.code === 'string' ? raw.code : ''
        if (!code.trim()) continue
        const block: ContentBlock = { type: 'code', code }
        const language = optionalText(raw.language)
        if (language) block.language = language
        out.push(block)
        break
      }
      case 'divider':
        out.push({ type: 'divider' })
        break
      default:
        break
    }
  }
  return out
}

function normalizeDownloads(list: unknown): DownloadItem[] {
  if (!Array.isArray(list)) return []
  const out: DownloadItem[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Record<string, unknown>
    const url = text(raw.url)
    if (!url) continue
    const download: DownloadItem = {
      label: text(raw.label) || '下载',
      url,
      recommended: Boolean(raw.recommended),
    }
    const platform = optionalText(raw.platform)
    const version = optionalText(raw.version)
    const size = optionalText(raw.size)
    const format = optionalText(raw.format)
    const note = optionalText(raw.note)
    if (platform) download.platform = platform
    if (version) download.version = version
    if (size) download.size = size
    if (format) download.format = format
    if (note) download.note = note
    out.push(download)
  }
  return out
}

function normalizeLinks(list: unknown): LinkItem[] {
  if (!Array.isArray(list)) return []
  const out: LinkItem[] = []
  for (const item of list) {
    if (!item || typeof item !== 'object') continue
    const raw = item as Record<string, unknown>
    const url = text(raw.url)
    if (!url) continue
    const link: LinkItem = { label: text(raw.label) || '相关链接', url }
    const icon = optionalText(raw.icon)
    if (icon) link.icon = icon
    out.push(link)
  }
  return out
}

export function normalizeGame(rawInput: RawGame, sourceFile: string): Game {
  const raw = (rawInput || {}) as RawGame
  const cover = text(raw.cover)
  return {
    slug: text(raw.slug) || fileSlug(sourceFile),
    title: text(raw.title) || '未命名游戏',
    subtitle: text(raw.subtitle),
    summary: text(raw.summary),
    platform: text(raw.platform),
    tags: Array.isArray(raw.tags) ? raw.tags.map((t) => text(t)).filter(Boolean) : [],
    version: text(raw.version),
    releaseDate: text(raw.releaseDate),
    developer: text(raw.developer),
    size: text(raw.size),
    format: text(raw.format),
    accent: text(raw.accent) || '#66c0f4',
    cover,
    hero: text(raw.hero) || cover,
    gallery: normalizeGallery(raw.gallery),
    content: normalizeContent(raw.content),
    video: buildBiliVideo(raw.video),
    downloads: normalizeDownloads(raw.downloads),
    links: normalizeLinks(raw.links),
    sourceFile,
  }
}

const games: Game[] = Object.entries(gameModules)
  .map(([path, mod]) => normalizeGame((mod.default || {}) as RawGame, path))
  .sort((a, b) => {
    const byDate = b.releaseDate.localeCompare(a.releaseDate)
    return byDate !== 0 ? byDate : a.slug.localeCompare(b.slug)
  })

export const allGames: Game[] = games

export const gameBySlug: Record<string, Game> = Object.fromEntries(games.map((g) => [g.slug, g]))

export function getGame(slug: string): Game | undefined {
  return gameBySlug[slug]
}

function resolveSlugs(slugs: unknown, context: string, warnings: string[]): Game[] {
  if (!Array.isArray(slugs)) return []
  const out: Game[] = []
  const seen = new Set<string>()
  for (const value of slugs) {
    const slug = text(value)
    if (!slug) continue
    if (seen.has(slug)) {
      warnings.push(`${context}: slug "${slug}" 重复出现，已跳过重复项`)
      continue
    }
    seen.add(slug)
    const game = gameBySlug[slug]
    if (!game) {
      warnings.push(`${context}: 找不到 slug 为 "${slug}" 的游戏 JSON，已忽略`)
      continue
    }
    out.push(game)
  }
  return out
}

export function resolveHomepage(raw: RawHomepage): ResolvedHomepage {
  const warnings: string[] = []
  const heroSlug = text(raw.hero)
  const hero = heroSlug ? gameBySlug[heroSlug] : undefined
  if (heroSlug && !hero) {
    warnings.push(`homepage.hero: 找不到 slug 为 "${heroSlug}" 的游戏 JSON，英雄区将回退为第一款轮播游戏`)
  }
  const featured = resolveSlugs(raw.featured, 'homepage.featured', warnings)
  const tabs = (Array.isArray(raw.tabs) ? raw.tabs : []).map((tab, index) => {
    const label = text(tab?.label) || `榜单 ${index + 1}`
    return {
      label,
      games: resolveSlugs(tab?.games, `homepage.tabs[${index}] "${label}"`, warnings),
    }
  })
  return { heroSlug, hero, featured, tabs, warnings }
}

export const resolvedHomepage: ResolvedHomepage = resolveHomepage(homepage)

if (resolvedHomepage.warnings.length && typeof console !== 'undefined') {
  for (const warning of resolvedHomepage.warnings) {
    console.warn(`[homepage.json] ${warning}`)
  }
}

/** 平台字段可能是 "Windows / 网页"，拆成可筛选的平台名 */
export function platformTokens(platform: string): string[] {
  return platform
    .split(/[\/、,，|]+/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export function computeFacets(list: Game[]): Facets {
  const platforms: string[] = []
  const tags: string[] = []
  for (const game of list) {
    for (const token of platformTokens(game.platform)) {
      if (!platforms.includes(token)) platforms.push(token)
    }
    for (const tag of game.tags) {
      if (!tags.includes(tag)) tags.push(tag)
    }
  }
  return { platforms, tags }
}

export const facets: Facets = computeFacets(allGames)

/** 详情页主下载项：显式 recommended 的第一项，否则第一项 */
export function mainDownload(game: Game): DownloadItem | undefined {
  if (!game.downloads.length) return undefined
  return game.downloads.find((d) => d.recommended) || game.downloads[0]
}

export function otherDownloads(game: Game): DownloadItem[] {
  const main = mainDownload(game)
  if (!main) return []
  let skipped = false
  return game.downloads.filter((d) => {
    if (!skipped && d === main) {
      skipped = true
      return false
    }
    return true
  })
}

/** 详情页所有可放大查看的图片（去重） */
export function collectZoomImages(game: Game): GalleryImage[] {
  const out: GalleryImage[] = []
  const seen = new Set<string>()
  const push = (image: GalleryImage) => {
    if (!image.src || seen.has(image.src)) return
    seen.add(image.src)
    out.push(image)
  }
  game.gallery.forEach(push)
  for (const block of game.content) {
    if (block.type === 'image') {
      push({ src: block.src, caption: block.caption, alt: block.alt })
    } else if (block.type === 'gallery') {
      block.images.forEach(push)
    }
  }
  return out
}
