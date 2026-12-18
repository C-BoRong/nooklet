import type { BiliVideo, RawVideo } from '@/types/content'

const BV_RE = /BV[0-9A-Za-z]{10,}/

/** 从 BV 号或 B站 URL 中提取 BV 号；提取不到返回空字符串 */
export function extractBvid(input?: string | null): string {
  const raw = String(input || '').trim()
  if (!raw) return ''
  const match = raw.match(BV_RE)
  return match ? match[0] : ''
}

export function isValidBvid(input?: string | null): boolean {
  return Boolean(extractBvid(input))
}

export function buildBiliVideo(raw?: RawVideo | null): BiliVideo | undefined {
  if (!raw) return undefined
  const bvid = extractBvid(raw.bvid)
  if (!bvid) return undefined
  const pageNum = Number(raw.page)
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? Math.floor(pageNum) : 1
  const video: BiliVideo = {
    bvid,
    page,
    url: `https://www.bilibili.com/video/${bvid}?p=${page}`,
  }
  const title = String(raw.title || '').trim()
  const cover = String(raw.cover || '').trim()
  const credit = String(raw.credit || '').trim()
  if (title) video.title = title
  if (cover) video.cover = cover
  if (credit) video.credit = credit
  return video
}

export function biliPlayerUrl(video: Pick<BiliVideo, 'bvid' | 'page'>): string {
  return `https://player.bilibili.com/player.html?bvid=${encodeURIComponent(video.bvid)}&page=${video.page}&high_quality=1&danmaku=0&autoplay=1`
}
