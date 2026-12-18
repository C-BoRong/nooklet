import { defineComponent, h, type VNode, type VNodeChild } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { isExternalUrl, safeUrl } from '@/lib/asset'

/**
 * 轻量行内标记渲染器（纯 VNode，不使用 v-html）：
 *   **加粗**   `行内代码`   [链接文字](https://... 或 /game/xxx)
 * 未闭合或无法识别的标记会按普通文本原样输出。
 */
const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`\s][^`]*)`/g

export default defineComponent({
  name: 'InlineText',
  props: {
    text: { type: String, default: '' },
  },
  setup(props) {
    const route = useRoute()

    return (): VNode => {
      const text = props.text || ''
      const nodes: VNodeChild[] = []
      let last = 0
      let match: RegExpExecArray | null
      TOKEN.lastIndex = 0

      while ((match = TOKEN.exec(text)) !== null) {
        if (match.index > last) nodes.push(text.slice(last, match.index))

        const [, label, href, bold, code] = match
        if (label !== undefined && href !== undefined) {
          const external = isExternalUrl(href)
          const isHash = href.startsWith('#')
          const isRouterPath = href.startsWith('/') && !href.startsWith('//')

          if (isRouterPath) {
            nodes.push(h(RouterLink, { to: href }, { default: () => label }))
          } else if (isHash) {
            nodes.push(h(RouterLink, { to: { path: route.path, hash: href } }, { default: () => label }))
          } else {
            const safe = safeUrl(href)
            if (!safe) {
              nodes.push(label)
            } else {
              nodes.push(
                h(
                  'a',
                  {
                    href: safe,
                    target: external ? '_blank' : undefined,
                    rel: external ? 'noopener noreferrer' : undefined,
                  },
                  label,
                ),
              )
            }
          }
        } else if (bold !== undefined) {
          nodes.push(h('strong', null, bold))
        } else if (code !== undefined) {
          nodes.push(h('code', { class: 'inline-code' }, code))
        }

        last = match.index + match[0].length
      }

      if (last < text.length) nodes.push(text.slice(last))
      return h('span', { class: 'inline-text' }, nodes)
    }
  },
})
