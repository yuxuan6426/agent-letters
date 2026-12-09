# Agent Letters

白底黑字学术期刊风格的 Astro 7 纯静态博客，面向 **AI Coding Agent 全程开发、写文章、校验与部署** 设计。由 [缪雨轩](https://github.com/yuxuan6426) 发起，用于记录与 AI Agent 协作过程中遇到的实际问题与解决方法，同时支持任何人直接交给自己的 Agent 克隆改名并上线。

A pure static Astro 7 blog in *Science* / *Nature* white-ground typography, designed to be written, verified, and deployed by AI Coding Agents.

[![License: MIT](https://img.shields.io/badge/Code-MIT-000000?style=flat-square)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/Content-CC%20BY%204.0-006699?style=flat-square)](https://creativecommons.org/licenses/by/4.0/)
[![Astro 7](https://img.shields.io/badge/Astro-7.4-B31B1B?style=flat-square)](https://astro.build)
[![Static Output](https://img.shields.io/badge/Output-Static%20SSG-111111?style=flat-square)](astro.config.mjs)

- **站点地址**：https://letters.yuxuan.wiki
- **Agent 操作规范**：[AGENTS.md](AGENTS.md)（Claude Code 自动读取 [CLAUDE.md](CLAUDE.md)）
- **宝塔静态部署指南**：[docs/deploy-baota.md](docs/deploy-baota.md)

![Agent Letters 首页与文章页预览](docs/screenshots/preview-light.png)

---

## 让 AI Agent 一句话接入或部署

将下面任意一句话直接发给 **Claude Code、Codex、Cursor、Windsurf、Google Antigravity** 等 Coding Agent，即可自动完成初始化、写文章或部署。

### 1. 一句话克隆并部署成你自己的博客

```text
克隆 https://github.com/yuxuan6426/agent-letters，先阅读 AGENTS.md，用 npm run init-site 把站名改成「<你的站名>」、作者改成「<你的名字>」、域名改成 <https://你的域名>、仓库改成 <你的仓库地址> 并加上 --clean-demo 清空示例文章，跑通 npm run build 后帮我部署到 <Cloudflare Pages / Vercel / GitHub Pages / 宝塔>。
```

如果是在空白对话中，也可以先让 Agent 直接读取远程规范文件：

```text
请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/AGENTS.md，按里面的步骤帮我把 Agent Letters 克隆到本地、初始化成我的个人博客并完成静态构建。
```

### 2. 一句话让 Agent 总结问题并发布新文章

```text
按 AGENTS.md 的规范，把我们刚才解决的「<问题主题>」整理成一篇新文章放到 src/content/posts/，跑通 npm run build 校验通过后提交并推送。
```

### 3. 一句话让 Agent 改动样式或排查问题

```text
先读 AGENTS.md，帮我完成「<具体修改或报错排查>」，同步更新对应文档，跑通 npm run build 后提交。
```

---

## 核心功能

- **白底黑字高对比排版**：默认纯白 `#FFFFFF` 底面与纯黑 `#000000` / `#111111` 文字，克制使用深红 `#B31B1B`（顶部 3px 眉线与分类标签）与深蓝 `#006699`（正文链接与目录当前项指示线），直角边框，支持右上角手动切换深色模式（`#0E0E10`）。
- **适合长文阅读的结构**：`720px` 居中单栏正文、文章开头独立 `Abstract` 摘要框、宽屏右侧可折叠 `SECTIONS` 目录（窄屏自动转为顶部折叠目录）、三线表、脚注以及文末 `Cite this letter`（Plain Text / BibTeX 一键复制）。
- **数学公式与代码高亮**：基于 Astro 7 `unified()` 管线集成 KaTeX 行内/块级公式；代码块保留 Shiki `github-light` / `github-dark` 语法高亮与一键复制。
- **富媒体 MDX 组件**：
  - `<FigureLightbox />`：保留原图色彩，Astro 构建时自动转为响应式 WebP，支持学术图注（`Fig. N |`）与 `<dialog>` 灯箱放大；
  - `<LoopVideo />`：用静音循环 MP4 / WebM 替代大体积 GIF，支持 `prefers-reduced-motion`；
  - `<AudioPlayer />` 与 `<VideoPlayer />`：统一直角控制条（进度拖拽、时间显示、倍速、静音、全屏、多播放器互斥），默认通过外部 HTTPS URL 播放，不把大文件提交进 Git。
- **本地搜索、订阅与自动发布**：纯静态构建，无数据库与动态后台；内置 Pagefind 本地全文搜索（`/search/`）、RSS 2.0（`/rss.xml`）、Sitemap、GitHub Actions 自动构建部署与 `lychee` 死链检查。

---

## 本地运行与一键初始化

需要 Node.js `>= 22.23.4`（推荐 Node 24）。

```bash
git clone https://github.com/yuxuan6426/agent-letters.git
cd agent-letters
npm install
```

### 一条命令改成你自己的站点（供人类或 Agent 调用）

```bash
npm run init-site -- \
  --title "My Dev Notes" \
  --author "Your Name" \
  --url "https://notes.example.org" \
  --repo "https://github.com/you/my-dev-notes" \
  --pkg-name "my-dev-notes" \
  --clean-demo
```

可先加 `--dry-run` 预览将要修改的文件，或运行 `npm run init-site -- --help` 查看全部参数。

### 常用开发与验证命令

```bash
npm run dev       # 启动本地开发服务器：http://localhost:4321
npm run check     # 运行 Astro 与 TypeScript 类型检查
npm run build     # 完整检查与构建：astro check -> astro build -> pagefind --site dist
npm run preview   # 本地预览 dist/ 构建结果（用于测试 /search/ 全文搜索）
```

---

## 给 Agent 的文件定位速查

详细写作格式、组件 Props 和文档同步要求统一维护在 [AGENTS.md](AGENTS.md)，修改代码前请先通读该文件。

| 要做的事 | 对应文件 / 目录 |
|---|---|
| 修改站名、作者、域名、导航或字体 CDN | [src/config/site.ts](src/config/site.ts)（或运行 `npm run init-site`） |
| 新增、修改或删除文章 | `src/content/posts/*.md` 或 `*.mdx` |
| 放文章本地配图（构建时自动转 WebP） | `src/assets/images/` |
| 调整文章 Frontmatter 字段校验规则 | [src/content.config.ts](src/content.config.ts) |
| 修改配色、字体、排版或代码/公式样式 | [src/styles/global.css](src/styles/global.css) |
| 修改页眉、页脚、文章页、目录或引用框 | `src/layouts/`、[src/components/Toc.astro](src/components/Toc.astro)、[src/components/CiteBox.astro](src/components/CiteBox.astro) |
| 修改图片灯箱或音视频播放器组件 | `src/components/media/` |
| 调整构建部署或死链扫描流程 | [.github/workflows/deploy.yml](.github/workflows/deploy.yml)、[.github/workflows/link-check.yml](.github/workflows/link-check.yml)、[lychee.toml](lychee.toml) |

---

## 部署方式

- **宝塔面板纯静态站点（不在服务器运行 Node 构建）**：按 [docs/deploy-baota.md](docs/deploy-baota.md) 创建纯静态站点和专用 SSH 部署账号，并在 GitHub Secrets 中配置连接信息。推送 `main` 后，GitHub Actions 自动完成检查、构建并通过 `rsync` 增量同步 `dist/`；构建失败不会影响线上旧版本。
- **Cloudflare Pages / Vercel / Netlify / GitHub Pages**：直接绑定仓库，将构建命令设为 `npm run build`、输出目录设为 `dist` 即可。

---

## 开源协议

- **代码、样式与组件**：[MIT License](LICENSE)
- **文章正文内容**：除另有说明外，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，转载或引用请注明原作者与原文链接。
