#!/usr/bin/env node
/**
 * 构建前内容校验：读取 src/content/ 下的 site.json、homepage.json 与 games/*.json。
 * 有错误（exit 1）会中断 `npm run build`；只有警告（exit 0）时照常构建。
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const contentDir = join(root, 'src', 'content')
const gamesDir = join(contentDir, 'games')

const errors = []
const warnings = []
const err = (msg) => errors.push(msg)
const warn = (msg) => warnings.push(msg)

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/
const BV_RE = /BV[0-9A-Za-z]{10,}/
const BLOCK_TYPES = ['heading', 'paragraph', 'list', 'quote', 'image', 'gallery', 'bilibili', 'code', 'divider']

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0
}

function isUsableUrl(url) {
  const raw = typeof url === 'string' ? url.trim() : ''
  return /^https?:\/\//i.test(raw) || raw.startsWith('/') || raw.startsWith('./') || raw.startsWith('//')
}

function readJson(file, label) {
  try {
    // 兼容 Windows 编辑器保存的 UTF-8 BOM
    return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
  } catch (e) {
    err(`${label}: JSON 解析失败 —— ${e.message}`)
    return null
  }
}

// ---------- site.json ----------
const siteFile = join(contentDir, 'site.json')
if (!existsSync(siteFile)) {
  err('缺少 src/content/site.json')
} else {
  const site = readJson(siteFile, 'site.json')
  if (site) {
    if (!isNonEmptyString(site.name)) err('site.json: 缺少必填字段 "name"')
  }
}

// ---------- games/*.json ----------
const gameSlugs = new Set()
const gameFiles = existsSync(gamesDir)
  ? readdirSync(gamesDir).filter((f) => f.toLowerCase().endsWith('.json')).sort()
  : []
if (!gameFiles.length) warn('src/content/games/ 下还没有任何游戏 JSON，站点将显示为空')

for (const file of gameFiles) {
  const label = `games/${file}`
  const raw = readJson(join(gamesDir, file), label)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    if (raw !== null) err(`${label}: 顶层必须是一个 JSON 对象`)
    continue
  }
  const fileSlug = file.replace(/\.json$/i, '')
  const slug = isNonEmptyString(raw.slug) ? raw.slug.trim() : fileSlug
  if (!SLUG_RE.test(slug)) err(`${label}: slug "${slug}" 不合法，只能包含小写字母、数字和连字符，且以字母或数字开头`)
  if (raw.slug !== undefined && raw.slug !== slug) err(`${label}: "slug" 字段必须是字符串`)
  if (gameSlugs.has(slug)) err(`${label}: slug "${slug}" 与其它游戏 JSON 重复`)
  gameSlugs.add(slug)

  if (!isNonEmptyString(raw.title)) err(`${label}: 缺少必填字段 "title"（游戏名）`)
  if (!isNonEmptyString(raw.cover)) err(`${label}: 缺少必填字段 "cover"（封面图路径）`)
  if (raw.slug !== undefined && !isNonEmptyString(raw.slug)) err(`${label}: "slug" 不能是空字符串`)

  if (!Array.isArray(raw.downloads) || raw.downloads.length === 0) {
    err(`${label}: 缺少必填字段 "downloads"，且至少要有 1 个下载项`)
  } else {
    raw.downloads.forEach((d, i) => {
      if (!d || typeof d !== 'object') {
        err(`${label}: downloads[${i}] 必须是对象`)
        return
      }
      if (!isNonEmptyString(d.url)) err(`${label}: downloads[${i}].url 缺失`)
      else if (!isUsableUrl(d.url)) err(`${label}: downloads[${i}].url "${d.url}" 不是合法网址（需 http(s):// 或站内 / 路径）`)
      if (d.label !== undefined && typeof d.label !== 'string') err(`${label}: downloads[${i}].label 必须是字符串`)
    })
    const recommended = raw.downloads.filter((d) => d && d.recommended === true).length
    if (recommended > 1) warn(`${label}: 有 ${recommended} 个下载项标了 recommended，详情页主按钮只会取第一个`)
  }

  if (raw.tags !== undefined && (!Array.isArray(raw.tags) || raw.tags.some((t) => typeof t !== 'string'))) {
    err(`${label}: "tags" 必须是字符串数组`)
  }
  if (raw.gallery !== undefined) {
    if (!Array.isArray(raw.gallery)) err(`${label}: "gallery" 必须是数组`)
    else
      raw.gallery.forEach((g, i) => {
        if (typeof g === 'string') {
          if (!g.trim()) err(`${label}: gallery[${i}] 不能为空`)
        } else if (!g || typeof g !== 'object' || !isNonEmptyString(g.src)) {
          err(`${label}: gallery[${i}] 需要 "src" 字段（字符串路径或 { src, caption?, alt? }）`)
        }
      })
  }
  if (raw.video !== undefined && raw.video !== null) {
    if (typeof raw.video !== 'object') err(`${label}: "video" 必须是对象`)
    else if (!isNonEmptyString(raw.video.bvid) || !BV_RE.test(raw.video.bvid)) {
      err(`${label}: video.bvid 必须是 BV 号（如 BV1xxxxxxxxx）`)
    }
  }
  if (raw.links !== undefined) {
    if (!Array.isArray(raw.links)) err(`${label}: "links" 必须是数组`)
    else
      raw.links.forEach((l, i) => {
        if (!l || !isNonEmptyString(l.url)) err(`${label}: links[${i}].url 缺失`)
        else if (!isUsableUrl(l.url)) err(`${label}: links[${i}].url 不是合法网址`)
      })
  }
  if (raw.content !== undefined) {
    if (!Array.isArray(raw.content)) err(`${label}: "content" 必须是区块数组`)
    else
      raw.content.forEach((block, i) => {
        const where = `${label}: content[${i}]`
        if (!block || typeof block !== 'object') {
          err(`${where} 必须是对象`)
          return
        }
        if (!BLOCK_TYPES.includes(block.type)) {
          err(`${where}.type "${block.type}" 不支持，可选：${BLOCK_TYPES.join(' / ')}`)
          return
        }
        switch (block.type) {
          case 'heading':
          case 'paragraph':
          case 'quote':
            if (!isNonEmptyString(block.text)) err(`${where}（${block.type}）缺少 "text"`)
            break
          case 'list':
            if (!Array.isArray(block.items) || block.items.length === 0) err(`${where}（list）需要非空 "items" 数组`)
            break
          case 'image':
            if (!isNonEmptyString(block.src)) err(`${where}（image）缺少 "src"`)
            break
          case 'gallery':
            if (!Array.isArray(block.images) || block.images.length === 0) err(`${where}（gallery）需要非空 "images" 数组`)
            else
              block.images.forEach((img, j) => {
                if (typeof img === 'string' ? !img.trim() : !img || !isNonEmptyString(img.src)) {
                  err(`${where}.images[${j}] 缺少 "src"`)
                }
              })
            break
          case 'bilibili':
            if (!isNonEmptyString(block.bvid) || !BV_RE.test(block.bvid)) err(`${where}（bilibili）缺少合法 "bvid"`)
            break
          case 'code':
            if (typeof block.code !== 'string' || !block.code.trim()) err(`${where}（code）缺少非空 "code"`)
            break
          case 'divider':
            break
        }
      })
  }
}

// ---------- homepage.json ----------
const homepageFile = join(contentDir, 'homepage.json')
if (!existsSync(homepageFile)) {
  err('缺少 src/content/homepage.json')
} else {
  const hp = readJson(homepageFile, 'homepage.json')
  if (hp && typeof hp === 'object' && !Array.isArray(hp)) {
    if (hp.hero !== undefined && typeof hp.hero !== 'string') err('homepage.json: "hero" 必须是 slug 字符串')
    if (hp.hero && !gameSlugs.has(hp.hero)) {
      warn(`homepage.json: hero 指向的 "${hp.hero}" 找不到对应游戏 JSON，英雄区将回退为第一款轮播游戏`)
    }
    if (hp.featured !== undefined && !Array.isArray(hp.featured)) err('homepage.json: "featured" 必须是 slug 数组')
    if (Array.isArray(hp.featured)) {
      hp.featured.forEach((s, i) => {
        if (typeof s !== 'string' || !s.trim()) err(`homepage.json: featured[${i}] 必须是非空 slug 字符串`)
        else if (!gameSlugs.has(s.trim())) warn(`homepage.json: featured[${i}] "${s}" 找不到对应游戏 JSON，渲染时会被忽略`)
      })
    }
    if (hp.tabs !== undefined && !Array.isArray(hp.tabs)) err('homepage.json: "tabs" 必须是数组')
    if (Array.isArray(hp.tabs)) {
      hp.tabs.forEach((tab, ti) => {
        if (!tab || typeof tab !== 'object') {
          err(`homepage.json: tabs[${ti}] 必须是对象 { label, games }`)
          return
        }
        if (tab.label !== undefined && typeof tab.label !== 'string') err(`homepage.json: tabs[${ti}].label 必须是字符串`)
        if (!isNonEmptyString(tab.label)) warn(`homepage.json: tabs[${ti}] 没有 label，将显示为「榜单 ${ti + 1}」`)
        if (!Array.isArray(tab.games)) {
          err(`homepage.json: tabs[${ti}].games 必须是 slug 数组`)
          return
        }
        tab.games.forEach((s, gi) => {
          if (typeof s !== 'string' || !s.trim()) err(`homepage.json: tabs[${ti}].games[${gi}] 必须是非空 slug 字符串`)
          else if (!gameSlugs.has(s.trim())) {
            warn(`homepage.json: tabs[${ti}]「${tab.label || `榜单 ${ti + 1}`}」里的 "${s}" 找不到对应游戏 JSON，渲染时会被忽略`)
          }
        })
      })
    }
  } else if (hp !== null) {
    err('homepage.json: 顶层必须是一个 JSON 对象')
  }
}

// ---------- 输出 ----------
if (warnings.length) {
  console.log(`\n⚠ 内容警告 (${warnings.length})：`)
  for (const w of warnings) console.log(`  - ${w}`)
}
if (errors.length) {
  console.error(`\n✖ 内容校验失败，共 ${errors.length} 处错误：`)
  for (const e of errors) console.error(`  - ${e}`)
  console.error('')
  process.exit(1)
}
console.log(`\n✔ 内容校验通过：${gameFiles.length} 个游戏 JSON，${warnings.length} 条警告。\n`)
