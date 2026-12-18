<script setup lang="ts">
import { computed } from 'vue'
import AsciiHeading from '@/components/AsciiHeading.vue'
import { allGames, resolvedHomepage, site } from '@/lib/content'

const issuesUrl = computed(() => (site.repoUrl ? `${site.repoUrl.replace(/\/+$/, '')}/issues` : ''))
const guideUrl = `${import.meta.env.BASE_URL}guide.html`

const pipeline = [
  'src/content/games/*.json ----+',
  '                             +--> npm run check --> vite build --> dist/ --> GitHub Pages',
  'src/content/homepage.json ---+',
].join('\n')

const editorFlow = '#/editor --> copy / download JSON --> src/content/ --> git push --> GitHub Actions --> GitHub Pages'
</script>

<template>
  <div class="container container--narrow">
    <header class="page-head">
      <p class="page-head__eyebrow"><span class="prompt-sign" aria-hidden="true">$</span> cat about.md</p>
      <h1 class="page-head__title">关于 {{ site.name }} · {{ site.nameCn }}</h1>
      <p class="page-head__sub">
        {{ site.tagline }}。这是一个纯静态的小游戏展示站：没有后端、没有数据库、没有登录，所有内容都来自仓库里的 JSON 文件。
      </p>
    </header>

    <section class="about-section" aria-labelledby="how-title">
      <AsciiHeading id="how-title" label="这个站点怎么运转" meta="01" />
      <p class="about-text">{{ site.description }}</p>
      <p class="about-text">
        当前一共有 <strong>{{ allGames.length }}</strong> 款游戏，主页的
        <code>homepage.json</code> 编排了 {{ resolvedHomepage.featured.length }} 个精选轮播位和
        {{ resolvedHomepage.tabs.length }} 个榜单 Tab。修改任意 JSON 后推送到 GitHub，工作流会自动校验内容、打包并部署到 GitHub Pages。
      </p>

      <figure class="ascii-figure">
        <pre class="ascii-art ascii-art--block" aria-label="从 JSON 到 GitHub Pages 的构建流程">{{ pipeline }}</pre>
        <pre class="ascii-art ascii-art--block" aria-label="编辑器发布流程">{{ editorFlow }}</pre>
        <figcaption>Fig 0. 从 JSON 到 GitHub Pages 的构建流程</figcaption>
      </figure>
    </section>

    <section class="about-section" aria-labelledby="features-title">
      <AsciiHeading id="features-title" label="站点特点" meta="02" />
      <div class="feature-list">
        <div class="feature-row">
          <div class="feature-row__label">一份 JSON = 一款游戏</div>
          <p class="feature-row__desc">
            在 <code>src/content/games/</code> 下新增 <code>&lt;slug&gt;.json</code>，站点自动收录：封面、截图、图文介绍、B站视频、下载链接都在这一份文件里。
          </p>
        </div>
        <div class="feature-row">
          <div class="feature-row__label">homepage.json 决定主页</div>
          <p class="feature-row__desc">
            只写 slug 不写文案：<code>featured</code> 每 3 个分一页做精选轮播，<code>tabs</code> 手排每个榜单的名称、数量与顺序。没被引用的游戏照样出现在「全部游戏」页。
          </p>
        </div>
        <div class="feature-row">
          <div class="feature-row__label">不写 JSON 也能发布</div>
          <p class="feature-row__desc">
            游戏编辑器和主页编排器把 JSON 变成表单：实时预览、校验、复制或下载文件，再手动放进仓库即可。纯前端运行，不保存任何内容到服务器。
          </p>
        </div>
        <div class="feature-row">
          <div class="feature-row__label">纯静态部署在 GitHub Pages</div>
          <p class="feature-row__desc">
            Vue 3 + Vite + TypeScript，hash 路由让分享与刷新深层链接都不会 404；构建前自动校验 JSON，字段填错会直接报错并指出来源文件。
          </p>
        </div>
      </div>
    </section>

    <section class="about-section" aria-labelledby="editor-entry-title">
      <div class="editor-entry">
        <div>
          <h2 id="editor-entry-title" class="editor-entry__title">
            <span class="ascii-heading__marker" aria-hidden="true">[+]</span> 游戏编辑器与主页编排器
          </h2>
          <p class="editor-entry__desc">
            填写游戏信息、增删图文区块与下载链接，或者排主页的精选轮播与榜单 Tab。生成后的 JSON 用复制或下载保存，放到
            <code>src/content/</code> 对应的位置并 push，重新部署后生效。
          </p>
          <p class="editor-entry__desc">
            <span class="prompt-sign" aria-hidden="true">$</span> nooklet edit game.json &nbsp;·&nbsp;
            <span class="prompt-sign" aria-hidden="true">$</span> nooklet edit homepage.json
          </p>
          <p class="editor-entry__desc">
            不知道怎么改内容？<a :href="guideUrl" target="_blank" rel="noopener noreferrer">内容修改指南（public/guide.html）</a>
            里有改站点信息、添加游戏、更换图片、编排主页与发布上线的完整步骤。
          </p>
        </div>
        <div class="editor-entry__actions">
          <RouterLink to="/editor" class="btn btn-primary btn-lg">&gt; 打开游戏编辑器 →</RouterLink>
          <RouterLink :to="{ path: '/editor', query: { mode: 'homepage' } }" class="btn btn-secondary btn-lg">
            主页编排器
          </RouterLink>
          <a :href="guideUrl" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-lg">
            内容修改指南
          </a>
        </div>
      </div>
    </section>

    <section class="about-section" aria-labelledby="steps-title">
      <AsciiHeading id="steps-title" label="三步发布一款新游戏" meta="03" />
      <ol class="steps">
        <li>把封面（460:215 横图）、主视觉图和截图放进 <code>public/images/games/&lt;slug&gt;/</code>。</li>
        <li>
          打开「游戏编辑器」填写信息并导出 <code>&lt;slug&gt;.json</code>，放到 <code>src/content/games/</code>；也可以导入已有 JSON 修改后重新导出。
        </li>
        <li>
          想让游戏上主页：用「主页编排器」或手改 <code>src/content/homepage.json</code>，然后 <code>git push</code>；GitHub Actions 会校验内容并自动重新部署。
        </li>
      </ol>
    </section>

    <section class="about-section" aria-labelledby="site-info-title">
      <AsciiHeading id="site-info-title" label="站点信息" meta="04" />
      <dl class="info-list">
        <div class="info-list__row">
          <dt>站点名</dt>
          <dd>{{ site.name }} · {{ site.nameCn }}</dd>
        </div>
        <div class="info-list__row">
          <dt>标语</dt>
          <dd>{{ site.tagline }}</dd>
        </div>
        <div class="info-list__row">
          <dt>游戏数量</dt>
          <dd>{{ allGames.length }} 款</dd>
        </div>
        <div class="info-list__row">
          <dt>技术栈</dt>
          <dd>Vue 3 · Vite · TypeScript</dd>
        </div>
        <div class="info-list__row">
          <dt>页面地址</dt>
          <dd>GitHub Pages（hash 路由）</dd>
        </div>
      </dl>
    </section>

    <section class="about-section" aria-labelledby="repo-title">
      <AsciiHeading id="repo-title" label="仓库与链接" meta="05" />
      <div v-if="site.repoUrl" class="link-list">
        <a :href="site.repoUrl" target="_blank" rel="noopener noreferrer">
          <span><span class="link-list__mark" aria-hidden="true">&gt;</span> GitHub 仓库</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a v-if="issuesUrl" :href="issuesUrl" target="_blank" rel="noopener noreferrer">
          <span><span class="link-list__mark" aria-hidden="true">&gt;</span> 问题反馈</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a :href="guideUrl" target="_blank" rel="noopener noreferrer">
          <span><span class="link-list__mark" aria-hidden="true">&gt;</span> 内容修改指南（HTML）</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
      <p v-else class="about-text">
        仓库地址还是占位状态。部署到 GitHub Pages 后，把仓库地址填进 <code>src/content/site.json</code> 的
        <code>repoUrl</code>，导航栏、页脚和这里就会显示 GitHub 链接。
      </p>
    </section>

    <div class="page-foot-space"></div>
  </div>
</template>
