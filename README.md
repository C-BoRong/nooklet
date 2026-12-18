# NOOKLET · 小游戏窝

一个采用 **opencode.ai 设计系统**的**小游戏展示站**：暖白奶油画布、近黑墨水、全等宽字体、ASCII 块状字标与 `[+]`/`[x]` 方括号标记、1px 发丝线分节、无阴影、无渐变。**没有商业信息**——没有价格、折扣、促销、登录、购物车或搜索框。

- 纯静态站点：Vue 3 + Vite 5 + TypeScript + Vue Router 4（hash 路由），无后端、无数据库
- 内容完全由 JSON 驱动：**一份 JSON = 一款游戏**，新增文件即自动收录；**`homepage.json` 只写 slug**，决定主页展示哪些游戏、按什么顺序排
- 自带浏览器内的**游戏编辑器**与**主页编排器**（`#/editor`，从「关于」进入）：表单生成 JSON、实时预览与校验、复制或下载文件
- 视觉遵循 `docs/DESIGN-opencode.md`（来源：`VoltAgent/awesome-design-md` 的 `design-md/opencode.ai`）：画布 `#fdfcfc`、墨水 `#201d1d`、`@fontsource/jetbrains-mono` 自托管等宽字体（Berkeley Mono 的开源替代；中文回退系统 CJK 字体）、ASCII 字标、交互元素 4px 圆角、容器 0 圆角；占位品牌 **NOOKLET · 小游戏窝** 改 `site.json` 一处即可换名
- 推送到 GitHub `main` 自动校验内容、构建并部署到 GitHub Pages（项目仓库子路径）

> 仓库里自带 1 个占位游戏《星尘跳跃》：封面、英雄图、3 张截图均为原创占位 SVG，下载与相关链接均为 `https://example.com/...` 占位外链。正式发布时替换成你自己的游戏即可。

---

## 快速开始

需要 Node.js 18 及以上（推荐 20 / 22）。

```bash
npm install
npm run dev        # 本地开发 http://127.0.0.1:5173
npm run check      # 只校验 src/content 下的 JSON（构建前会自动执行）
npm run typecheck  # vue-tsc 类型检查
npm run build      # 内容校验 + 类型检查 + 打包到 dist/
npm run preview    # 预览构建产物 http://127.0.0.1:4173
```

---

## 页面一览

| 路由 | 页面 | 内容 |
| --- | --- | --- |
| `#/` | 主页 | `[+] 精选推荐` 3 列轮播（`featured` 每 3 个一页）+ `[+] 热门榜单`（`tabs` 手排，列表行带游戏缩略图；鼠标悬停 / 键盘聚焦条目时弹出详情卡，移开即消失，无右侧常驻预览面板）；主页直接从精选推荐开始，不放标题区或深色卡片 |
| `#/games` | 全部游戏 | 4 列平铺游戏卡 + ASCII 复选筛选 `[x] 全部 [ ] Windows`（平台 / 类型标签） |
| `#/game/<slug>` | 游戏详情 | 文档式单栏：标题与元信息、**深色主下载按钮**、`Fig 1.` 主视觉、`[+] 游戏截图`（点击灯箱）、`[+] 游戏视频`（B站，点击后加载）、`[+] 游戏介绍`、`[+] 游戏信息`、`[+] 更多下载`、`[+] 相关链接` |
| `#/about` | 关于 | 站点说明、站点特点列表、游戏编辑器入口、三步发布指南、站点信息、仓库链接 |
| `#/editor` | 编辑器 | 「游戏 JSON 编辑器」与「主页编排器」（`#/editor?mode=homepage`） |

导航栏只有：主页 / 全部游戏 / 关于 / GitHub（`site.json` 的 `repoUrl` 为空时自动隐藏 GitHub）；当前页用方括号标记（如 `[ 主页 ]`）。手机端为 `[≡]` / `[x]` 抽屉菜单。

---

## 添加一款新游戏（两种方式）

### 方式 A：用站内编辑器（推荐新手）

1. 打开站点「关于 → 打开游戏编辑器」（`#/editor`）。
2. 用表单填写信息：基础信息、平台与标签、封面/英雄图/截图（填路径并实时预览）、图文介绍区块、B站视频、下载链接、相关链接。
3. 右侧实时显示 JSON 并列出校验错误；可随时「复制 JSON」或「下载 `<slug>.json`」。
4. 把下载的文件放到 `src/content/games/<slug>.json`，图片放到 `public/images/games/<slug>/`。
5. 想让游戏上主页：到「主页编排器」（`#/editor?mode=homepage`）添加它，导出 `homepage.json` 覆盖 `src/content/homepage.json`。
6. `git add . && git commit -m "add game" && git push`，等待 GitHub Actions 部署完成。

也可以在编辑器里「导入 JSON 文件 / 粘贴 JSON / 载入站内已有游戏」，改完再重新导出。

### 方式 B：直接写 JSON

1. 复制 `docs/templates/game.template.json` 为 `src/content/games/<slug>.json`（或复制 `stardust-hop.json` 修改）。
2. 封面、英雄图、截图放到 `public/images/games/<slug>/`。
3. 运行 `npm run check` 本地校验，`npm run dev` 预览。
4. 需要上主页时修改 `src/content/homepage.json` 的 `featured` / `tabs`。

详细字段说明见 [`docs/添加游戏.md`](docs/添加游戏.md)，完整需求见 [`docs/需求确认.md`](docs/需求确认.md)，opencode.ai 设计规范存档见 [`docs/DESIGN-opencode.md`](docs/DESIGN-opencode.md)。

> 图文版教程：[`public/guide.html`](public/guide.html)（部署后在线访问 `https://c-borong.github.io/nooklet/guide.html`，也可直接双击本地文件打开），从改站点信息、加游戏、换图片、排主页到发布上线都有一步步说明。

---

## 目录结构

```text
nooklet/
├─ src/
│  ├─ content/
│  │  ├─ site.json                  # 站点名称、标语、仓库地址（占位，记得改 repoUrl）
│  │  ├─ homepage.json              # 主页编排：featured / tabs（只写 slug）
│  │  └─ games/<slug>.json          # 每款游戏一份 JSON
│  ├─ components/                   # ASCII 字标、头部、页脚、游戏卡、轮播、榜单、B站播放器、灯箱、正文渲染…
│  ├─ editor/                       # GameEditor（游戏 JSON 编辑器）、HomepageBuilder（主页编排器）
│  ├─ views/                        # 主页 / 全部游戏 / 详情 / 关于 / 编辑器 / 404
│  ├─ lib/                          # content（加载与解析）、asset（子路径）、bilibili、io
│  ├─ router/index.ts               # hash 路由
│  ├─ styles/main.css               # opencode.ai 设计 tokens 与全部样式
│  └─ types/content.ts              # JSON 结构类型
├─ public/
│  ├─ images/games/stardust-hop/    # 占位游戏的原创 SVG（cover / hero / 01–03）
│  ├─ images/placeholder.svg        # 图片加载失败占位图（奶油底墨字）
│  ├─ guide.html                    # 内容修改指南（独立 HTML，自带样式与复制按钮）
│  ├─ favicon.svg
│  └─ .nojekyll
├─ docs/
│  ├─ DESIGN-opencode.md            # opencode.ai DESIGN.md 原文存档（视觉唯一依据）
│  ├─ 需求确认.md                    # 需求确认单 + 第 8 节视觉系统变更
│  ├─ 添加游戏.md                    # JSON 字段与发布指南
│  └─ templates/game.template.json  # 游戏 JSON 模板
├─ scripts/validate-content.mjs     # 构建前内容校验（出错中断构建，缺失 slug 只警告）
└─ .github/workflows/deploy.yml     # GitHub Pages 自动部署
```

---

## 数据契约

### `src/content/games/<slug>.json`

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `slug` | 否 | 唯一标识；省略时取文件名；只能小写字母、数字、连字符 |
| `title` | 是 | 游戏名 |
| `subtitle` / `summary` | 否 | 副标题 / 一句话简介 |
| `platform` | 否 | 独立短字段，显示在**卡片标题下方的平台 / 版本行**，如 `"Windows / 网页"`（全部游戏页按 `/` 拆分筛选） |
| `tags` | 否 | 类型标签数组，卡片下方以 `[标签]` 展示，也用于筛选 |
| `version` / `releaseDate` / `developer` / `size` / `format` | 否 | 基础信息与详情页元信息 |
| `accent` | 否 | 十六进制颜色，用作详情页 `[+] 游戏详情 / slug` 标签行末尾的强调色色块 |
| `cover` | 是 | 封面图（460:215），站内路径或 `https://` |
| `hero` | 否 | 详情页顶部主视觉（Fig 1）；缺省用 `cover` |
| `gallery` | 否 | 截图数组：路径字符串或 `{ src, caption?, alt? }` |
| `video` | 否 | `{ bvid, page?, title?, cover?, credit? }`，B站视频（点击后加载） |
| `content` | 否 | 图文介绍区块数组（见下） |
| `downloads` | 是（≥1） | `{ label, url, platform?, version?, size?, format?, note?, recommended? }`；深色主按钮取第一个 `recommended: true`，没有则取第一项；全部在新标签页打开 |
| `links` | 否 | 相关链接 `{ label, url, icon? }` |

`content[]` 支持 9 种区块：`heading`（`text`, `level: 2|3`）、`paragraph`（`text`）、`list`（`items[]`, `ordered?`）、`quote`（`text`, `cite?`）、`image`（`src`, `caption?`, `alt?`）、`gallery`（`images[]`, `columns: 2|3`, `caption?`）、`bilibili`（`bvid`, `page?`, `title?`, `cover?`, `credit?`, `caption?`）、`code`（`code`, `language?`）、`divider`。段落、列表、引用支持轻量标记：`**加粗**`、`` `行内代码` ``、`[文字](https://...)`。

### `src/content/homepage.json`

```json
{
  "featured": ["stardust-hop"],
  "tabs": [
    { "label": "编辑推荐", "games": ["stardust-hop"] },
    { "label": "新游上架", "games": ["stardust-hop"] }
  ]
}
```

- **只写 slug，不写任何文案**；标题、副标题、简介、标签全部来自游戏 JSON。
- `featured`：顺序即轮播顺序，每 3 个自动分一页（3 列精选）。
- `tabs`：任意数量、任意名称、每个 tab 的 slug 顺序完全手排。
- 没被引用的游戏**不上主页**，但仍在「全部游戏」页，详情页可直接访问。
- 引用了不存在的 slug：运行时自动忽略 + 构建输出/控制台给出警告，不会让构建失败或页面崩溃。
- 旧的 `hero` 字段已不再使用（主页不放标题区与深色卡片）；若旧文件里仍有该字段，构建与渲染会忽略它，不报错。

---

## 设计系统（opencode.ai · 摘要）

完整规范存档在 [`docs/DESIGN-opencode.md`](docs/DESIGN-opencode.md)，本项目的落地细节见 `docs/需求确认.md` 第 8 节。

- **色彩**：画布 `#fdfcfc`、墨水 `#201d1d`、正文 `#424245`、弱化 `#646262`、浅底 `#f8f7f7`、卡片底 `#f1eeee`、发丝线 `rgba(15,0,0,.12)`；语义色（`#ff9f0a` 橙 / `#ff3b30` 红）只用于校验提醒的左描边与状态标识，界面主体保持黑白灰。
- **字体**：全站等宽。`Berkeley Mono` 为商业字体，改用开源 `JetBrains Mono`（`@fontsource` 自托管 400/500/700），中文回退系统 CJK 字体。
- **层级**：页面标题 38px/700（手机 28px）、分区标题 16px/700、正文 16px/400、说明 14px/400；按钮 16px/500、高 36px。
- **形状**：交互元素 4px 圆角，容器 0 圆角；1px 发丝线分节；**零阴影、零渐变**；区块间距 96px（平板 64px / 手机 48px）。
- **ASCII 点缀 + 清晰层级**：ASCII 退为点缀而非主体——块状像素 `NOOKLET` 字标 + 闪烁光标 `█`、小号弱化的 `[+]` 分区标记、`$ ls games/ --all` / `$ cat about.md` / `$ nooklet edit` 终端命令行页眉、`~ > games > slug` 面包屑、`Fig N.` 图注、页脚 `+====+` 分隔线、关于页构建流程图字符画、404 ASCII 报错框。主次由字号 / 字重 / 留白与浅灰面板建立：页面标题 40px/700 → 分区标题 24px/700 → 正文 16px/1.8 → 元信息 14px；榜单、预览、筛选、详情信息卡、站点特点、步骤与编辑器分区用 `#f8f7f7` / `#f1eeee` 浅底 4px 圆角面板分组；标签为轻量 chip。已移除点状引导线、首页状态条、榜单反色块、卡片编号与冗余括号。
- **单色扁平界面**：整站都在奶油画布上用墨色文字与发丝线组织；深色填充只出现在主按钮上，不放深色 hero 卡片、标题区或装饰背景。
- **内容图片**：游戏封面 / 主视觉 / 截图是内容而非装饰，统一放在 1px 发丝线矩形框内并配 `Fig N.` 说明，不叠加遮罩、不加圆角与阴影。
- **自动黑暗模式**：跟随系统 `prefers-color-scheme: dark` 自动切换，无需手动开关。暖黑画布 `#141212` + 奶油文字 `#f3f0f0`，面板（`#1c1a1a` / `#262323`）提亮一档区分层次，主按钮反转为奶油底墨字；`index.html` 带明暗两套 `theme-color`，表单控件启用 `color-scheme: dark`，图片占位图也会跟随主题变色。
- **无障碍**：正文 16px；`:focus-visible` 2px 墨色焦点环；所有图片带 `alt`；灯箱支持 Esc / ← / → 并聚焦关闭按钮；遵循 `prefers-reduced-motion`。

---

## 部署到 GitHub Pages

1. 把 `nooklet/` 作为仓库根目录推送到 GitHub 的 `main` 分支。
2. 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。
3. 推送后 `.github/workflows/deploy.yml` 自动执行 `npm ci`、`npm run build`（注入 `VITE_BASE: ${{ steps.pages.outputs.base_path }}/`）并部署 `dist/`。
4. 把仓库地址填进 `src/content/site.json` 的 `repoUrl`（当前留空为占位），导航栏、页脚、关于页就会出现 GitHub 链接；再按需修改 `name` / `nameCn` / `tagline` / `author`（`NOOKLET` 字标在 `AsciiWordmark.vue` 的 `FONT` 里可增删字母）。
5. 站点地址形如 `https://<用户名>.github.io/<仓库名>/`，页面地址形如 `https://<用户名>.github.io/<仓库名>/#/game/stardust-hop`（hash 路由，刷新和分享深层链接都不会 404）。

本地验证子路径构建：

```powershell
# PowerShell
$env:VITE_BASE="/my-repo/"; npm run build; npm run preview
```

```bash
# bash / zsh
VITE_BASE=/my-repo/ npm run build && npm run preview
```

---

## 替换为你的正式内容清单

- [ ] 修改 `src/content/site.json`：`name` / `nameCn` / `tagline` / `description` / `repoUrl` / `author`
- [ ] 用你自己的游戏替换 `src/content/games/stardust-hop.json`（或删除它并新增 `<slug>.json`）
- [ ] 用真实封面（460:215）、主视觉（1920×780 以上）与截图替换 `public/images/games/<slug>/` 下的占位 SVG；`favicon.svg` 已换成奶油底墨色像素 N
- [ ] 把占位外链 `https://example.com/nooklet/...` 换成你的网盘 / GitHub Release / itch.io / 站内下载地址
- [ ] 修改 `src/content/homepage.json`（或用主页编排器导出）编排 `featured` 与 `tabs`
- [ ] 需要 B站视频时，在游戏 JSON 的 `video` 或 `content` 里填 `bilibili` 区块的 BV 号

## 技术栈

Vue 3.5 · Vite 5 · TypeScript 5.6 · Vue Router 4（hash）· JetBrains Mono（`@fontsource/jetbrains-mono`）· vue-tsc。无 UI 框架、无运行时外部依赖；编辑器与校验脚本不依赖任何第三方库。
