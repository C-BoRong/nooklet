<script setup lang="ts">
import BiliPlayer from '@/components/BiliPlayer.vue'
import CodeBlock from '@/components/CodeBlock.vue'
import InlineText from '@/components/InlineText'
import { resolveAsset } from '@/lib/asset'
import type { ContentBlock } from '@/types/content'

defineProps<{
  blocks: ContentBlock[]
}>()

defineEmits<{
  (e: 'zoom', src: string): void
}>()

function imgAlt(alt?: string, caption?: string): string {
  return alt || caption || '游戏介绍图片'
}
</script>

<template>
  <div class="prose">
    <template v-for="(block, index) in blocks" :key="index">
      <component :is="block.level === 3 ? 'h3' : 'h2'" v-if="block.type === 'heading'">
        {{ block.text }}
      </component>

      <p v-else-if="block.type === 'paragraph'">
        <InlineText :text="block.text" />
      </p>

      <component :is="block.ordered ? 'ol' : 'ul'" v-else-if="block.type === 'list'">
        <li v-for="(item, i) in block.items" :key="i">
          <InlineText :text="item" />
        </li>
      </component>

      <blockquote v-else-if="block.type === 'quote'">
        <InlineText :text="block.text" />
        <cite v-if="block.cite">—— {{ block.cite }}</cite>
      </blockquote>

      <figure v-else-if="block.type === 'image'">
        <button
          type="button"
          class="prose-image"
          :aria-label="`放大查看图片：${imgAlt(block.alt, block.caption)}`"
          @click="$emit('zoom', block.src)"
        >
          <img :src="resolveAsset(block.src)" :alt="imgAlt(block.alt, block.caption)" loading="lazy" />
        </button>
        <figcaption v-if="block.caption">{{ block.caption }}</figcaption>
      </figure>

      <figure v-else-if="block.type === 'gallery'">
        <div class="content-gallery" :class="`content-gallery--${block.columns}`">
          <figure v-for="(img, i) in block.images" :key="i" class="shot-figure">
            <button
              type="button"
              class="gallery-shot"
              :aria-label="`放大查看图片：${imgAlt(img.alt, img.caption)}`"
              @click="$emit('zoom', img.src)"
            >
              <img :src="resolveAsset(img.src)" :alt="imgAlt(img.alt, img.caption)" loading="lazy" />
            </button>
            <figcaption v-if="img.caption">Fig {{ i + 1 }}. {{ img.caption }}</figcaption>
          </figure>
        </div>
        <figcaption v-if="block.caption" class="figure-caption" style="margin-top: 8px">{{ block.caption }}</figcaption>
      </figure>

      <BiliPlayer v-else-if="block.type === 'bilibili'" :video="block.video" :caption="block.caption" />

      <CodeBlock v-else-if="block.type === 'code'" :code="block.code" :language="block.language" />

      <hr v-else-if="block.type === 'divider'" />
    </template>
  </div>
</template>
