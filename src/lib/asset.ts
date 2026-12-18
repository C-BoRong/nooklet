/**
 * 把 JSON 里的资源路径转换成适配 GitHub Pages base path 的地址。
 * - 外部链接（https://、//、data: 等）原样返回
 * - 站内路径（/images/a.png、images/a.png、./images/a.png）自动拼接 BASE_URL
 */
export function resolveAsset(src?: string | null): string {
  if (!src) return ''
  const raw = String(src).trim()
  if (!raw) return ''
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) return raw
  if (raw.startsWith('#')) return raw
  const base = import.meta.env.BASE_URL || '/'
  const path = raw.replace(/^\.?\//, '')
  return `${base.replace(/\/?$/, '/')}${path}`
}

export function isExternalUrl(url?: string | null): boolean {
  return /^(?:https?:)?\/\//i.test(String(url || '').trim())
}

/** 只允许 http(s)、站内绝对/相对路径、mailto；拦截 javascript: 等危险协议 */
export function safeUrl(url?: string | null): string {
  const raw = String(url || '').trim()
  if (!raw) return ''
  if (/^(?:https?:|mailto:|tel:)/i.test(raw) || raw.startsWith('//')) return raw
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return ''
  return resolveAsset(raw)
}

export function isUsableUrl(url?: string | null): boolean {
  const raw = String(url || '').trim()
  if (!raw) return false
  return /^https?:\/\//i.test(raw) || raw.startsWith('/') || raw.startsWith('./') || raw.startsWith('//')
}
