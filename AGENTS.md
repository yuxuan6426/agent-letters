# AGENTS.md — Agent Letters 开发、写作与文档维护指南

本文档是面向 AI Coding Agent 的唯一规范来源。接手本仓库的任意改动（初始化站点、写文章、打包案例资料、改样式、修 Bug 或调整 CI）前，请先通读对应章节。

---

## 1. 项目边界与基本要求

- **纯静态架构（SSG）**：基于 Astro 7 + MDX + Tailwind CSS v4 + TypeScript 构建，输出纯静态文件到 `dist/`。不要引入数据库、动态服务端渲染或后台管理系统。
- **双轨静态输出兼容**：`astro.config.mjs` 支持通过环境变量 `ASTRO_SITE` 和 `ASTRO_BASE` 切换输出路径，所有站内链接与 Pagefind 加载均通过 `src/utils/url.ts` 的 `withBase()` 适配，确保根路径（如 `https://letters.yuxuan.wiki/`）与 GitHub Pages 子路径（如 `https://yuxuan6426.github.io/agent-letters/`）均可零 404 运行。
- **文本可校验**：所有文章、配置与组件均以纯文本托管在 Git 中，任何提交前必须通过本地类型检查和双轨构建。
- **不在宝塔服务器跑 Node 构建**：线上更新由 GitHub Actions 完成静态构建后同步部署。
- **不向 Git 提交大体积音视频**：`.mp4`、`.webm`、`.mp3`、`.wav`、`.flac` 或大型 `.gif` 一律通过外部 HTTPS 链接引用，不直接放进仓库。

---

## 2. 首次接入、初始化与多 Agent 技能挂载

### 2.1 新建个人站点初始化
当用户要求“克隆并改成我的个人博客”时，按以下顺序执行：

1. 安装依赖：`npm install`。
2. 运行非交互式初始化脚本修改站点信息（可先加 `--dry-run` 核对）：
   ```bash
   npm run init-site -- \
     --title "<站点名称>" \
     --author "<作者名>" \
     --url "<https://你的域名>" \
     --repo "<https://github.com/用户/仓库>" \
     --pkg-name "<仓库名>" \
     --clean-demo
   ```
   - 如需调整导航、简介或字体 CDN，直接编辑 [src/config/site.ts](src/config/site.ts)。
   - `astro.config.mjs` 会自动读取 `src/config/site.ts` 中的 `SITE.url`，无需重复改两处。
3. 执行双轨构建验证：`npm run letter -- verify`（或单轨 `npm run build`）。
4. 按需运行 `npm run mount-skill` 挂载内置发稿技能。Antigravity 和 Codex 共用 `~/.agents/skills` 中的转发 `SKILL.md`，Claude Code 使用 `~/.claude/skills`。入口最多 14 行。`--codex-dir <目录>` 可为指定目录额外挂载。

### 2.2 日常调用内置技能写文章与发布
仓内内置完整多 Agent 写作与发布技能 [skills/agent-letters/SKILL.md](skills/agent-letters/SKILL.md)，提供四条确定性脚本命令：
- `npm run letter -- scaffold --slug <slug> --title "<标题>" --description "<摘要>" --with-case`：生成精简文章与 `cases/<slug>/` 配套资料包骨架；
- `npm run letter -- scan --slug <slug>`：扫描文章与资料包中是否误含密钥、Token、私钥或私密路径；
- `npm run letter -- verify`：依次验证 GitHub Pages 子路径构建与根路径构建；
- `npm run letter -- status`：查看本地 Git、三端轻链接与最近 GitHub Actions 运行状态。

---

### 2.3 仅发 GitHub

新稿给 `scaffold` 加 `--pages-only`，旧稿执行 `npm run letter -- pages-only --slug <文章ID>`。将 `src/config/pages-only.json` 一并提交。后续同步、恢复和改稿不得移除登记，除非用户逐篇明确同意。

## 3. 目录结构与职责

```text
agent-letters/
├── astro.config.mjs                 # Astro 7 配置、ASTRO_SITE/ASTRO_BASE、unified() KaTeX、Shiki、Sitemap
├── package.json                     # 依赖与脚本（build / init-site / letter / mount-skill）
├── pagefind.yml                     # Pagefind 搜索排除规则（跳过 .katex-mathml 等）
├── lychee.toml                      # CI 死链检查配置
├── scripts/init-site.mjs            # 非交互站点初始化脚本（npm run init-site）
├── skills/agent-letters/            # 开源内置多 Agent 写作与维护技能套件
│   ├── SKILL.md                     # 技能入口说明
│   ├── references/                  # workflow.md / article-template.md / sanitization.md
│   ├── templates/                   # letter.mdx / solution.md / agent-prompt.md
│   └── scripts/                     # letter-ops.mjs / mount-skill.mjs
├── cases/                           # 每篇文章配套的 AI-Native 资料包（solution.md / agent-prompt.md / trigger/ / scripts/）
├── AGENTS.md                        # 本文件：Agent 开发、写作与文档维护总规范
├── CLAUDE.md                        # Claude Code 自动发现入口（指向 AGENTS.md）
├── README.md                        # 仓库首页说明、一句话接入入口与技能说明
├── LICENSE                          # MIT License（代码与组件）
├── src/
│   ├── config/site.ts               # 站点名称、简介、作者、域名、仓库链接、导航与字体 CDN
│   ├── content.config.ts            # Content Layer API 与 Zod Frontmatter 校验规则
│   ├── content/posts/               # Markdown / MDX 文章（支持平铺或按年份建子目录）
│   ├── assets/images/               # 文章本地图片（构建时由 Astro 自动转为响应式 WebP）
│   ├── styles/global.css            # 白底(#FFFFFF)/深色(#0E0E10)配色、1280px 三栏/双栏网格与排版规则
│   ├── layouts/
│   │   ├── BaseLayout.astro         # 顶部 3px 深红装饰线、1280px 页眉导航、字体加载、明暗切换、页脚
│   │   └── PostLayout.astro         # Science 三栏文章布局（左元信息栏 + 中自适应正文/Abstract + 右 SECTIONS 目录）
│   ├── components/
│   │   ├── JournalSidebar.astro     # 首页/标签/搜索/关于页宽屏右侧导览栏（快捷搜索、简介、主题标签、AI 接入指令）
│   │   ├── Toc.astro                # 宽屏右侧可原地折叠目录（>=1024px）+ 移动端顶部 <details> 目录
│   │   ├── CaseBundleBox.astro      # AI-Native 配套资料包链接与一句话 Agent 提示词复制框
│   │   ├── CiteBox.astro            # 文末 Plain Text / BibTeX 一键复制引用框
│   │   └── media/
│   │       ├── FigureLightbox.astro # 原色图片优化、图注与 <dialog> 放大灯箱
│   │       ├── LoopVideo.astro      # 静音循环视频（替代 GIF）
│   │       ├── AudioPlayer.astro    # 定制直角控制条音频播放器（支持外部 URL）
│   │       └── VideoPlayer.astro    # 定制直角控制条视频播放器（支持外部 URL）
│   ├── pages/
│   │   ├── index.astro              # 按年份分组的文章列表
│   │   ├── posts/[...slug].astro    # 文章详情页路由
│   │   ├── tags/                    # 标签列表（/tags/）与单标签归档（/tags/[tag]/）
│   │   ├── search.astro             # Pagefind 本地静态全文搜索页（兼容 base 前缀）
│   │   ├── about.astro              # 关于页面
│   │   └── rss.xml.ts               # RSS 2.0 订阅源
│   └── utils/
│       ├── posts.ts                 # 文章过滤排序、中英阅读时长计算、标签统计与上下篇
│       └── url.ts                   # withBase / stripBase 站内路径前缀适配工具
├── .github/workflows/
│   ├── deploy.yml                   # 双任务自动构建：GitHub Pages 自动部署 + 宝塔根路径构件/rsync 同步
│   └── link-check.yml               # PR 与每周定时 lychee 死链检查
└── docs/
    ├── deploy-baota.md              # 宝塔纯静态站点与专用 SSH 账号配置步骤
    └── screenshots/                 # README 使用的页面截图
```

---

## 4. 新增与编辑文章规范

### 4.1 路径、命名与双层资料包
- 文章路径：`src/content/posts/<slug>.mdx`（或按年归档 `src/content/posts/2026/<slug>.mdx`），映射为 `/posts/<slug>/`。
- 文件名只用小写英文字母、数字和连字符（kebab-case）。
- 当文章记录的是一个具体技术/协作问题解法时，推荐启用双层结构：
  - 正文 `src/content/posts/<slug>.mdx` 保持简洁清晰，并在 Frontmatter 填入 `caseDir: cases/<slug>`；
  - 完整排查步骤、脱敏触发文件与可复用脚本存放在 `cases/<slug>/{solution.md,agent-prompt.md,trigger/,scripts/}`，并在正文与 `CaseBundleBox` 中给出面向 AI Agent 的一句话接入提示词。

### 4.2 Frontmatter 字段（由 `src/content.config.ts` 的 Zod 规则校验）

| 字段 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `title` | 是 | — | 文章标题，非空字符串 |
| `description` | 是 | — | 1–2 句话摘要，用于文章 `Abstract`、列表简介、RSS 与 `<meta description>` |
| `pubDate` | 是 | — | 发布日期，如 `2026-12-09` |
| `category` | 否 | `LETTER` | 文章分类标签，建议用 `LETTER` / `DEBUG` / `NOTE` / `GUIDE` 等大写短词 |
| `author` | 否 | `SITE.author` | 覆盖默认作者名 |
| `agent` | 否 | — | 可选记录协助编写与验证的 Agent 名称，如 `Google Antigravity · Gemini 4 Neon (XHigh)` |
| `caseDir` | 否 | — | 可选配套资料包路径（如 `cases/fix-powershell-quoting`），设置后文末自动显示 AI Agent 资料包与提示词卡片 |
| `updatedDate` | 否 | — | 修订日期 |
| `tags` | 否 | `[]` | 标签数组，自动生成 `/tags/<tag>/` 归档 |
| `toc` | 否 | `true` | 是否显示目录 |
| `draft` | 否 | `false` | 设为 `true` 时不参与静态构建与 RSS 输出 |
| `cover` / `coverAlt` / `coverCaption` | 否 | — | 可选本地封面图及说明文字 |

### 4.3 排版与数学公式
- 正文章节标题从 `##` 开始（`#` 留给文章主标题），`##` 与 `###` 会自动进入目录。
- 行内公式用 `$E = mc^2$`；**块级居中公式必须让 `$$` 单独成行且上下留空行**，否则 `remark-math` 会按行内公式处理：
  ```markdown
  $$
  X_k = \sum_{n=0}^{N-1} x_n e^{-i 2\pi k n / N}
  $$
  ```
- **KaTeX 版本对齐铁律**：`package.json` 中的 `katex` 必须与 `rehype-katex` 内部依赖处于同一主次版本系列（`rehype-katex@7.x` 对应 `katex@^0.16.47`），禁止单独把外层 `katex` 升到 `0.17+` / `0.19+` 导致 `.base`/`.strut` 与 `.katex-base` 错配引发公式字符重叠；`npm run letter -- check-build` 会自动校验构建产物的 HTML/CSS 一致性。
- **窄屏表格自动适配**：构建期 `src/utils/rehype-tables.mjs` 会自动把全部 Markdown/MDX 表格包进 `.table-scroll` 并从 `<thead>` 注入 `data-label`；`<640px` 视口自动转为竖向学术卡片，中宽屏与无表头表格由 `.table-scroll` 横向滚动兜底，`check-build` 会拦截任何未包装的裸 `<table>`。
- 文章正文中若需链接到站内其他页面（如搜索页），请使用相对路径（如 `[全文搜索](../../search/)`），避免在 GitHub Pages 子路径部署时失效。

### 4.4 图片与富媒体组件用法
- **本地图片与矢量图**：放到 `src/assets/images/`（位图单张源图建议控制在 500 KB 以内、宽边不超过 `1920px`），在 `.mdx` 中静态 `import` 后传给 `<FigureLightbox />`。位图在构建时自动生成响应式 WebP；`.svg` 科研矢量图自动跳过栅格化无损直出。多张独立图可用 `<div class="ink-figure-grid">...</div>` 在页面内按两列网格组装。
- **外部图片与音视频**：直接传入 HTTPS URL：
  ```mdx
  import FigureLightbox from '../../components/media/FigureLightbox.astro';
  import LoopVideo from '../../components/media/LoopVideo.astro';
  import AudioPlayer from '../../components/media/AudioPlayer.astro';
  import VideoPlayer from '../../components/media/VideoPlayer.astro';
  import demoImg from '../../assets/images/example.png';

  <FigureLightbox src={demoImg} alt="图示说明" figureNumber="Fig. 1" caption="图注文字" />
  <LoopVideo src="https://media.example.com/demo.mp4" webmSrc="https://media.example.com/demo.webm" figureNumber="Fig. 2" caption="循环演示" />
  <AudioPlayer src="https://media.example.com/clip.mp3" title="音频标题" figureNumber="Audio 1" caption="音频说明" />
  <VideoPlayer src="https://media.example.com/talk.mp4" title="视频标题" figureNumber="Video 1" caption="视频说明" />
  ```

---

## 5. 提交前必须通过的验证与本地预览

### 5.1 强制构建校验
每次修改代码、配置、文档或文章后，必须先本地跑通：

```bash
npm run letter -- verify
```

（若仅需单轨快速校验，可运行 `npx astro check && npm run build`。）

`npm run build` 会依次执行：
1. `astro check`：TypeScript 与 Astro 模板类型检查（要求 0 error）。
2. `astro build`：Frontmatter 校验、KaTeX 公式编译、图片转 WebP、Sitemap 与 RSS 生成。
3. `pagefind --site dist`：生成静态全文搜索索引（依据 [pagefind.yml](pagefind.yml) 排除 `.katex-mathml`）。

新增文章或 `cases/` 资料包时，推送前还需执行 `npm run letter -- scan` 确保零敏感凭据泄露。

`npm run build` 在索引完成后运行 `check-build`。宝塔只使用新生成的根路径产物，上传前在根路径环境再运行 `npm run letter -- check-build`，不直接复制 Pages 站点。

### 5.2 本地开发与静态预览
- 修改技能挂载逻辑后，运行 `npm run mount-skill -- --dry-run`，检查默认写入共用入口和 Claude Code 入口。
- 后台启动开发服务器：`npx astro dev --background`（状态与日志：`npx astro dev status`、`npx astro dev logs`、`npx astro dev stop`）。
- 测试 `/search/` 本地全文搜索：先运行 `npm run build`，再运行 `npm run preview`。

---

## 6. 文档同步维护对照表

修改仓库代码或配置时，如果触及以下变更，必须在同一次提交中更新对应文档，避免文档与实际行为脱节：

| 代码 / 配置变更 | 必须同步更新的文档 |
|---|---|
| 修改 `src/content.config.ts` 的 Frontmatter 字段 | 更新 `AGENTS.md` 第 4.2 节字段表与 `skills/agent-letters/references/article-template.md` |
| 新增或改动 `package.json` 的 `scripts` 或 `scripts/*.mjs` / `skills/*/scripts/*.mjs` 参数 | 更新 `README.md` 与 `AGENTS.md` 第 2、5 节 |
| 修改 `src/components/media/` 或 `CaseBundleBox` 的 Props/路径 | 更新 `AGENTS.md` 第 3、4.4 节 |
| 修改 `.github/workflows/deploy.yml` 的部署目标、Secrets 名称或同步方式 | 更新 `docs/deploy-baota.md`、`README.md` 与 `AGENTS.md` 第 7 节 |
| 修改配色、页面布局或导航结构导致视觉明显变化 | 更新 `README.md`、`AGENTS.md` 目录说明，必要时重截 `docs/screenshots/preview-light.png` |
| 正式域名完成 DNS 解析并可公开访问 | 从 `lychee.toml` 的 `exclude` 中移除该域名，恢复线上链接检查 |

---

## 7. CI 与部署说明

`[pages-only]` 只跳过一次推送。长期排除通过文章清单在生成各页面前生效。

- [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：监听 `main` 分支推送与手动触发，包含两个独立任务：
  - `deploy-pages`：注入 `ASTRO_SITE=https://<owner>.github.io` 与 `ASTRO_BASE=/<repo>` 构建并自动部署至 GitHub Pages；
  - `build-and-baota`：按根路径 `/` 构建并上传 `site-dist-root` 构件；当仓库已配置 `BT_SSH_HOST`、`BT_SSH_USER`、`BT_SSH_PRIVATE_KEY`、`BT_REMOTE_DIR` 时通过 `rsync -avz --delete --delay-updates` 增量同步至宝塔静态目录。`main` 分支提交消息带 `[pages-only]` 时跳过此任务，本次仅发布 GitHub Pages。
- [.github/workflows/link-check.yml](.github/workflows/link-check.yml)：在 PR、每周定时与手动触发时使用 `lychee` 检查站内与站外链接，规则见 [lychee.toml](lychee.toml)。

## 官方参考

- [Astro 路由指南](https://docs.astro.build/en/guides/routing/)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Astro Markdown 与处理器](https://docs.astro.build/en/guides/markdown-content/)
- [Astro 图片优化](https://docs.astro.build/en/guides/images/)
