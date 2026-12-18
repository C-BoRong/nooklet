export type ContentBlockType =
  | 'heading'
  | 'paragraph'
  | 'list'
  | 'quote'
  | 'image'
  | 'gallery'
  | 'bilibili'
  | 'code'
  | 'divider'

export interface SiteConfig {
  name: string
  nameCn: string
  tagline: string
  description: string
  repoUrl: string
  author?: string
}

export interface GalleryImage {
  src: string
  caption?: string
  alt?: string
}

export interface BiliVideo {
  bvid: string
  page: number
  title?: string
  cover?: string
  credit?: string
  url: string
}

export interface HeadingBlock {
  type: 'heading'
  text: string
  level: 2 | 3
}

export interface ParagraphBlock {
  type: 'paragraph'
  text: string
}

export interface ListBlock {
  type: 'list'
  items: string[]
  ordered: boolean
}

export interface QuoteBlock {
  type: 'quote'
  text: string
  cite?: string
}

export interface ImageBlock {
  type: 'image'
  src: string
  caption?: string
  alt?: string
}

export interface GalleryBlock {
  type: 'gallery'
  images: GalleryImage[]
  columns: 2 | 3
  caption?: string
}

export interface BilibiliBlock {
  type: 'bilibili'
  video: BiliVideo
  caption?: string
}

export interface CodeBlock {
  type: 'code'
  code: string
  language?: string
}

export interface DividerBlock {
  type: 'divider'
}

export type ContentBlock =
  | HeadingBlock
  | ParagraphBlock
  | ListBlock
  | QuoteBlock
  | ImageBlock
  | GalleryBlock
  | BilibiliBlock
  | CodeBlock
  | DividerBlock

export interface DownloadItem {
  label: string
  url: string
  platform?: string
  version?: string
  size?: string
  format?: string
  note?: string
  recommended: boolean
}

export interface LinkItem {
  label: string
  url: string
  icon?: string
}

export interface Game {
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
  gallery: GalleryImage[]
  content: ContentBlock[]
  video?: BiliVideo
  downloads: DownloadItem[]
  links: LinkItem[]
  sourceFile: string
}

export interface RawVideo {
  bvid?: string
  page?: number
  title?: string
  cover?: string
  credit?: string
}

export interface RawDownload {
  label?: string
  url?: string
  platform?: string
  version?: string
  size?: string
  format?: string
  note?: string
  recommended?: boolean
}

export interface RawLink {
  label?: string
  url?: string
  icon?: string
}

export interface RawGame {
  slug?: string
  title?: string
  subtitle?: string
  summary?: string
  platform?: string
  tags?: string[]
  version?: string
  releaseDate?: string
  developer?: string
  size?: string
  format?: string
  accent?: string
  cover?: string
  hero?: string
  gallery?: Array<string | Partial<GalleryImage>>
  content?: Array<Record<string, unknown>>
  video?: RawVideo | null
  downloads?: RawDownload[]
  links?: RawLink[]
}

export interface RawHomepageTab {
  label?: string
  games?: string[]
}

export interface RawHomepage {
  hero?: string
  featured?: string[]
  tabs?: RawHomepageTab[]
}

export interface ResolvedTab {
  label: string
  games: Game[]
}

export interface ResolvedHomepage {
  heroSlug: string
  hero?: Game
  featured: Game[]
  tabs: ResolvedTab[]
  warnings: string[]
}

export interface Facets {
  platforms: string[]
  tags: string[]
}
