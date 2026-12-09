# AGENTS.md — Agent Letters 项目自治宪法

**Agent Letters** 是由缪雨轩审定署名、交由 Coding Agent 全职开发、编撰、排错与维护的纯静态通讯刊（SSG），聚焦人机协作实战中的真实问题与可复现解法。**严禁引入数据库、动态服务端渲染或动态 CMS 后台**，所有文章、配置与组件保持纯文本且可本地一键校验。

---

## 1. 开发服务器约定

启动本地开发服务器时使用后台模式：

```bash
npx astro dev --background
```

使用以下命令管理后台服务器：
- `npx astro dev status`
- `npx astro dev logs`
- `npx astro dev stop`

> 提示：Pagefind 静态全文搜索索引仅在构建阶段生成于 `dist/pagefind/`。如需验证 `/search/` 检索效果，先执行 `npm run build` 再运行 `npm run preview`。

---

## 2. 目录结构与职责边界

```text
agent-letters/
├── astro.config.mjs                 # Astro 7 静态配置、unified() KaTeX 管线、Shiki 双主题、Sitemap
├── package.json                     # 依赖与构建校验脚本（build 串联 check + build + pagefind）
├── pagefind.yml                     # Pagefind 静态搜索索引排除规则（过滤 .katex-mathml 源码）
├── lychee.toml                      # CI 死链巡检配置
├── LICENSE                          # MIT License（代码与组件）
├── src/
│   ├── config/site.ts               # 单文件站点配置：刊名、作者、正式域名、仓库链接、导航与字体 CDN
│   ├── content.config.ts            # Content Layer API + Zod Frontmatter 强类型 Schema
│   ├── content/posts/               # Markdown / MDX 通讯文章（支持按年份或专题建子目录）
│   ├── assets/images/               # 本地文章插图源图（构建期由 Astro 原生转响应式 WebP）
│   ├── styles/global.css            # 纯白(#FFFFFF)/深黑(#0E0E10)期刊令牌、红眉蓝链点缀、720px 正文与三线表
│   ├── layouts/
│   │   ├── BaseLayout.astro         # 3px 深红顶眉线、双线刊头、字体 CDN、RSS 自动发现、纯白优先明暗切换
│   │   └── PostLayout.astro         # 720px 居中主栏、论文 Abstract 前置区、右侧 SECTIONS 目录、代码复制与引用框
│   ├── components/
│   │   ├── Toc.astro                # 宽屏侧边 SECTIONS 粘性可折叠 + 窄屏顶部 <details> 双态目录
│   │   ├── CiteBox.astro            # 文末 Cite this letter 面板（Plain Text / BibTeX 一键复制）
│   │   └── media/
│   │       ├── FigureLightbox.astro # 原生图片优化 + 学术图注 + <dialog> 灯箱（保留原图色彩）
│   │       ├── LoopVideo.astro      # <video autoplay loop muted playsinline> 轻量动图替代
│   │       ├── AudioPlayer.astro    # 期刊定制直角控制条音频播放器（支持外部 URL）
│   │       └── VideoPlayer.astro    # 期刊定制直角控制条视频播放器（支持外部 URL）
│   ├── pages/
│   │   ├── index.astro              # 按年份分卷归档的通讯总目
│   │   ├── posts/[...slug].astro    # 通讯文章详情页路由
│   │   ├── tags/                    # 主题索引（/tags/）与单主题归档（/tags/[tag]/）
│   │   ├── search.astro             # Pagefind 本地静态全文搜索页
│   │   ├── about.astro              # 关于与刊记页
│   │   └── rss.xml.ts               # 静态 RSS 2.0 订阅源
│   └── utils/posts.ts               # 文章过滤排序、中英混排阅读时长估算、标签与上下篇工具
├── .github/workflows/
│   ├── deploy.yml                   # 自动校验构建 + rsync 增量同步至宝塔静态目录
│   └── link-check.yml               # lychee 死链巡检（PR / 每周定时 / 手动触发）
└── docs/
    ├── deploy-baota.md              # 宝塔纯静态站点 + 低权限 SSH 密钥 + Secrets 配置清单
    └── screenshots/                 # README 实拍预览图
```

---

## 3. 新通讯文章发布规范

### 3.1 文件路径与命名
- 存放目录：`src/content/posts/`（允许扁平命名如 `powershell-quoting-fix.mdx`，也允许按年归档如 `2026/powershell-quoting-fix.mdx`）。
- 路由规则：自动映射为 `/posts/<slug>/`（如 `src/content/posts/2026/note.mdx` → `/posts/2026/note/`）。
- 文件名使用小写 ASCII 与连字符（kebab-case），避免中文或空格进入 URL。

### 3.2 Frontmatter 强类型规范（由 `src/content.config.ts` Zod 校验）

```yaml
---
title: 文章标题（必填，非空字符串）
description: 一至两句话摘要，用于文章 Abstract、总目列表、RSS 与 meta description（必填）
category: LETTER               # 可选，默认 LETTER（建议 LETTER / DIAGNOSTIC / PROTOCOL / NOTE）
author: 缪雨轩                 # 可选，默认回退 src/config/site.ts 的 SITE.author
agent: Google Antigravity · Gemini 4 Neon (XHigh)  # 可选，记录执笔与验证的 Coding Agent
pubDate: 2026-12-09
updatedDate: 2026-12-10        # 可选
tags:                          # 可选，默认 []
  - agent-ops
  - debugging
toc: true                      # 可选，默认 true
draft: false                   # 可选，默认 false；设为 true 时不参与构建与 RSS
cover: ../../assets/images/example.png  # 可选，本地图片路径
coverAlt: 封面图替代文本        # 可选
coverCaption: 封面学术图注      # 可选
---
```

### 3.3 数学公式与排版规范
- 行内公式使用 `$E = mc^2$`。
- **块级居中公式必须将 `$$` 独立成行**（前后留空行），否则 `remark-math` 会将其降级为行内公式：
  ```markdown
  $$
  X_k = \sum_{n=0}^{N-1} x_n e^{-i 2\pi k n / N}
  $$
  ```
- 章节标题从 `##` 开始（`#` 保留给文章主标题），`##` 与 `###` 会自动收录进右侧 `SECTIONS` 可折叠目录。

---

## 4. 图片压缩与大体积音视频外链规范

1. **本地图片规范**：
   - 仅将文章配图放入 `src/assets/images/`，并在 MDX 中通过静态 `import` 传入 `<FigureLightbox src={img} ... />`。
   - Astro 构建期自动转码为响应式 WebP 并保持完整原图色彩；提交前的本地源图建议压缩至 **≤ 500 KB**，宽边不超过 `1920px`。
   - 若使用外部图床或静态子域名图片，可直接向 `<FigureLightbox src="https://..." />` 传入 HTTPS URL。
2. **大体积音视频与动图红线**：
   - **严禁将 `.mp4`、`.webm`、`.mp3`、`.wav`、`.flac` 或大型 `.gif` 直接提交进 Git 仓库**。
   - 统一上传至宝塔静态媒体子域名或对象存储后，通过外部 HTTPS URL 传入对应 MDX 组件：
     - 动图替代：`<LoopVideo src="https://.../clip.mp4" webmSrc="https://.../clip.webm" figureNumber="Fig. 2" caption="..." />`
     - 音频播放：`<AudioPlayer src="https://.../audio.mp3" title="..." figureNumber="Audio 1" caption="..." />`
     - 视频播放：`<VideoPlayer src="https://.../demo.mp4" title="..." figureNumber="Video 1" caption="..." />`

---

## 5. 强制本地自检与排错闭环

每次修改代码、配置或新增文章后，**必须**在本地执行完整自检并通过，严禁跳过校验直接提交：

```bash
npx astro check && npm run build
```

其中 `npm run build` 串联执行三道门控：
1. `astro check`：TypeScript 与 Astro 模板类型零报错。
2. `astro build`：Zod Frontmatter 校验、KaTeX 公式编译、图片转 WebP、Sitemap 与 RSS 输出。
3. `pagefind --site dist`：生成静态全文搜索分片索引。

任何一步报错时，Agent 必须定位根因并本地修复，重新跑通后才允许 `git commit` 与 `git push`。

---

## 6. 部署与 CI 巡检

- **严禁在宝塔服务器上运行 `npm install` 或 `astro build`**。
- 推送到 `main` 分支后，[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 自动完成云端构建，并通过 `rsync --delete --delay-updates` 增量同步 `dist/` 至宝塔纯静态站点目录；若 CI 构建失败，线上旧版保持不受影响。
- [.github/workflows/link-check.yml](.github/workflows/link-check.yml) 在 PR 与每周定时运行 `lychee` 死链巡检，规则见 [lychee.toml](lychee.toml)。
- 首次上线或复刻部署时，按 [docs/deploy-baota.md](docs/deploy-baota.md) 更新 `src/config/site.ts` 与 GitHub Secrets。

## 官方文档参考

- [Astro 路由指南](https://docs.astro.build/en/guides/routing/)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Astro Markdown 与处理器](https://docs.astro.build/en/guides/markdown-content/)
- [Astro 图片优化](https://docs.astro.build/en/guides/images/)
