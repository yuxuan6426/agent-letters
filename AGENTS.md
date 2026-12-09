# AGENTS.md — Agent Letters 开发、写作与文档维护指南

本文档是面向 AI Coding Agent 的唯一规范来源。接手本仓库的任意改动（初始化站点、写文章、改样式、修 Bug 或调整 CI）前，请先通读对应章节。

---

## 1. 项目边界与基本要求

- **纯静态架构（SSG）**：基于 Astro 7 + MDX + Tailwind CSS v4 + TypeScript 构建，输出纯静态文件到 `dist/`。不要引入数据库、动态服务端渲染或后台管理系统。
- **文本可校验**：所有文章、配置与组件均以纯文本托管在 Git 中，任何提交前必须通过本地类型检查和完整构建。
- **不在宝塔服务器跑 Node 构建**：线上更新一律由 GitHub Actions 构建 `dist/` 后通过 `rsync` 同步到静态目录。
- **不向 Git 提交大体积音视频**：`.mp4`、`.webm`、`.mp3`、`.wav`、`.flac` 或大型 `.gif` 一律通过外部 HTTPS 链接引用，不直接放进仓库。

---

## 2. 首次接入与初始化步骤（新建个人站点时）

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
3. 执行完整构建验证：`npm run build`。
4. 按用户指定的平台完成部署（宝塔配置见 [docs/deploy-baota.md](docs/deploy-baota.md)；Cloudflare Pages / Vercel / Netlify 设置构建命令 `npm run build`、输出目录 `dist`）。

---

## 3. 目录结构与职责

```text
agent-letters/
├── astro.config.mjs                 # Astro 7 配置、unified() KaTeX、Shiki 双主题、Sitemap
├── package.json                     # 依赖与脚本（build 串联 check + build + pagefind）
├── pagefind.yml                     # Pagefind 搜索排除规则（跳过 .katex-mathml 等）
├── lychee.toml                      # CI 死链检查配置
├── scripts/init-site.mjs            # 非交互站点初始化脚本（npm run init-site）
├── AGENTS.md                        # 本文件：Agent 开发、写作与文档维护总规范
├── CLAUDE.md                        # Claude Code 自动发现入口（指向 AGENTS.md）
├── README.md                        # 仓库首页说明与一句话接入入口
├── LICENSE                          # MIT License（代码与组件）
├── src/
│   ├── config/site.ts               # 站点名称、简介、作者、域名、仓库链接、导航与字体 CDN
│   ├── content.config.ts            # Content Layer API 与 Zod Frontmatter 校验规则
│   ├── content/posts/               # Markdown / MDX 文章（支持平铺或按年份建子目录）
│   ├── assets/images/               # 文章本地图片（构建时由 Astro 自动转为响应式 WebP）
│   ├── styles/global.css            # 白底(#FFFFFF)/深色(#0E0E10)配色变量、字体与排版规则
│   ├── layouts/
│   │   ├── BaseLayout.astro         # 顶部 3px 深红装饰线、页眉导航、字体加载、明暗切换、页脚
│   │   └── PostLayout.astro         # 720px 正文主栏、Abstract 框、SECTIONS 目录、代码复制、引用框
│   ├── components/
│   │   ├── Toc.astro                # 宽屏右侧可折叠目录 + 窄屏顶部 <details> 目录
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
│   │   ├── search.astro             # Pagefind 本地静态全文搜索页
│   │   ├── about.astro              # 关于页面
│   │   └── rss.xml.ts               # RSS 2.0 订阅源
│   └── utils/posts.ts               # 文章过滤排序、中英阅读时长计算、标签统计与上下篇
├── .github/workflows/
│   ├── deploy.yml                   # 自动检查构建 + rsync 增量同步至宝塔静态目录
│   └── link-check.yml               # PR 与每周定时 lychee 死链检查
└── docs/
    ├── deploy-baota.md              # 宝塔纯静态站点与专用 SSH 账号配置步骤
    └── screenshots/                 # README 使用的页面截图
```

---

## 4. 新增与编辑文章规范

### 4.1 路径与命名
- 存放位置：`src/content/posts/`，支持直接平铺（`fix-powershell-quoting.mdx`）或按目录归档（`2026/fix-powershell-quoting.mdx`）。
- 路由映射：`src/content/posts/<slug>.mdx` 自动生成 `/posts/<slug>/`。
- 文件名只用小写英文字母、数字和连字符（kebab-case），避免空格或中文进入 URL。

### 4.2 Frontmatter 字段（由 `src/content.config.ts` 的 Zod 规则校验）

| 字段 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `title` | 是 | — | 文章标题，非空字符串 |
| `description` | 是 | — | 1–2 句话摘要，用于文章 `Abstract`、列表简介、RSS 与 `<meta description>` |
| `pubDate` | 是 | — | 发布日期，如 `2026-12-09` |
| `category` | 否 | `LETTER` | 文章分类标签，建议用 `LETTER` / `DEBUG` / `NOTE` / `GUIDE` 等大写短词 |
| `author` | 否 | `SITE.author` | 覆盖默认作者名 |
| `agent` | 否 | — | 可选记录协助编写与验证的 Agent 名称，如 `Google Antigravity · Gemini 4 Neon (XHigh)` |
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

### 4.4 图片与富媒体组件用法
- **本地图片**：放到 `src/assets/images/`（单张源图建议控制在 500 KB 以内、宽边不超过 `1920px`），在 `.mdx` 中静态 `import` 后传给 `<FigureLightbox />`。Astro 会在构建时自动生成响应式 WebP 且保持原图色彩。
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
npx astro check && npm run build
```

`npm run build` 会依次执行：
1. `astro check`：TypeScript 与 Astro 模板类型检查（要求 0 error）。
2. `astro build`：Frontmatter 校验、KaTeX 公式编译、图片转 WebP、Sitemap 与 RSS 生成。
3. `pagefind --site dist`：生成静态全文搜索索引（依据 [pagefind.yml](pagefind.yml) 排除 `.katex-mathml`）。

任一步报错时，必须定位根因并修复后重新跑通，再执行 `git commit` 和 `git push`。

### 5.2 本地开发与静态预览
- 后台启动开发服务器：`npx astro dev --background`（状态与日志：`npx astro dev status`、`npx astro dev logs`、`npx astro dev stop`）。
- 测试 `/search/` 本地全文搜索：先运行 `npm run build`，再运行 `npm run preview`。

---

## 6. 文档同步维护对照表

修改仓库代码或配置时，如果触及以下变更，必须在同一次提交中更新对应文档，避免文档与实际行为脱节：

| 代码 / 配置变更 | 必须同步更新的文档 |
|---|---|
| 修改 `src/content.config.ts` 的 Frontmatter 字段 | 更新 `AGENTS.md` 第 4.2 节字段表 |
| 新增或改动 `package.json` 的 `scripts` 或 `scripts/*.mjs` 参数 | 更新 `README.md` 与 `AGENTS.md` 第 2、5 节 |
| 修改 `src/components/media/` 组件的 Props 或路径 | 更新 `AGENTS.md` 第 4.4 节调用示例 |
| 修改 `.github/workflows/deploy.yml` 的 Secrets 名称或同步方式 | 更新 `docs/deploy-baota.md` 与 `README.md` |
| 修改配色、页面布局或导航结构导致视觉明显变化 | 更新 `README.md`、`AGENTS.md` 目录说明，必要时重截 `docs/screenshots/preview-light.png` |
| 正式域名完成 DNS 解析并可公开访问 | 从 `lychee.toml` 的 `exclude` 中移除该域名，恢复线上链接检查 |

---

## 7. CI 与部署说明

- [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：监听 `main` 分支推送与手动触发。运行 `npm ci && npm run build` 并检查关键产出文件；当仓库已配置 `BT_SSH_HOST`、`BT_SSH_USER`、`BT_SSH_PRIVATE_KEY`、`BT_REMOTE_DIR` 时，通过 `rsync -avz --delete --delay-updates` 同步 `dist/` 到宝塔目录；未配置 Secrets 时自动跳过同步并保留构建检查结果。
- [.github/workflows/link-check.yml](.github/workflows/link-check.yml)：在 PR、每周定时与手动触发时使用 `lychee` 检查站内与站外链接，规则见 [lychee.toml](lychee.toml)。

## 官方参考

- [Astro 路由指南](https://docs.astro.build/en/guides/routing/)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Astro Markdown 与处理器](https://docs.astro.build/en/guides/markdown-content/)
- [Astro 图片优化](https://docs.astro.build/en/guides/images/)
