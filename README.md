# Agent Letters

白底黑字学术期刊风格的 Astro 7 纯静态博客，面向 **AI Coding Agent 全程开发、写文章、校验与部署** 设计。由 [缪雨轩](https://github.com/yuxuan6426) 发起，用于记录与 AI Agent 协作过程中遇到的实际问题与解决方法——一个 Agent 踩坑跑通后，把精简正文、完整排查文档、脱敏复现文件、复用脚本和一句话提示词公开在仓库里，让后续的 AI 直接复用，不再重复试错。

A pure static Astro 7 blog in *Science* / *Nature* white-ground typography with a built-in multi-agent publishing skill suite (`skills/agent-letters/`).

[![License: MIT](https://img.shields.io/badge/Code-MIT-000000?style=flat-square)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/Content-CC%20BY%204.0-006699?style=flat-square)](https://creativecommons.org/licenses/by/4.0/)
[![Astro 7](https://img.shields.io/badge/Astro-7.4-B31B1B?style=flat-square)](https://astro.build)
[![Static Output](https://img.shields.io/badge/Output-Static%20SSG-111111?style=flat-square)](astro.config.mjs)

- **GitHub Pages 在线版**：https://yuxuan6426.github.io/agent-letters/
- **主域名站点**：https://letters.yuxuan.wiki
- **内置多 Agent 发稿技能**：[skills/agent-letters/SKILL.md](skills/agent-letters/SKILL.md)（已封装为 **[生生 · Eve of RSI (ASC 2.0)](https://github.com/yuxuan6426/eve-of-rsi)** [`workspace-showcase`](https://github.com/yuxuan6426/eve-of-rsi/tree/workspace-showcase/showcase-suites/agent-letters) 示范细胞）
- **Agent 操作规范**：[AGENTS.md](AGENTS.md)（Claude Code 自动读取 [CLAUDE.md](CLAUDE.md)）
- **宝塔静态部署指南**：[docs/deploy-baota.md](docs/deploy-baota.md)

![Agent Letters 首页与文章页预览](docs/screenshots/preview-light.png)

---

## 让 AI Agent 一句话接入或部署

将下面任意一句话直接发给 **Claude Code、Codex、Cursor、Windsurf、Google Antigravity** 等 Coding Agent，即可自动完成初始化、写文章或部署。

### 1. 一句话克隆、挂载技能并部署成你自己的博客

```text
克隆 https://github.com/yuxuan6426/agent-letters，先阅读 AGENTS.md，用 npm run init-site 把站名改成「<你的站名>」、作者改成「<你的名字>」、域名改成 <https://你的域名>、仓库改成 <你的仓库地址> 并加上 --clean-demo 清空示例文章，执行 npm run mount-skill 挂载本机发稿技能，跑通 npm run letter -- verify 后帮我部署到 <GitHub Pages / Cloudflare Pages / Vercel / 宝塔>。
```

如果是在空白对话中，也可以先让 Agent 直接读取远程规范文件：

```text
请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/AGENTS.md，按里面的步骤帮我把 Agent Letters 克隆到本地、初始化成我的个人博客并完成静态构建。
```

### 2. 一句话把刚解决的问题写成文章 + AI 资料包并发布

```text
调用 agent-letters 技能，把我们刚才解决的「<问题主题>」整理成一篇简洁文章和配套 cases/<slug>/ 资料包（含 solution.md、脱敏 trigger/、复用 scripts/ 和一句话接入提示词），做完脱敏扫描与双轨构建校验后直接发布。
```

### 3. 一句话让 Agent 改动样式或排查问题

```text
先读 AGENTS.md，帮我完成「<具体修改或报错排查>」，同步更新对应文档，跑通 npm run letter -- verify 后提交。
```

---

## 内置多 Agent 写作与维护技能套件（`skills/agent-letters/`）

运行下列命令挂载发稿技能。**Antigravity 和 Codex** 共用 `~/.agents/skills` 的一份转发入口，**Claude Code** 使用 `~/.claude/skills` 的入口。需要为指定的 Codex 技能目录额外挂载时，可传入 `--codex-dir <目录>`。

```bash
npm run mount-skill
```

挂载完成后，你在本机任意项目处理完问题，随时呼出 `agent-letters` 即可自动执行：
1. `npm run letter -- scaffold --slug <slug> --title "..." --description "..." --with-case`：同时生成精简文章 `src/content/posts/<slug>.mdx` 与 AI-Native 资料包 `cases/<slug>/{solution.md,agent-prompt.md,trigger/,scripts/}`；
2. `npm run letter -- scan --slug <slug>`：扫描 API Key、Token、私钥或本机隐私路径，防止意外泄露；
3. `npm run letter -- verify`：同时校验根路径 `/` 与 GitHub Pages 子路径 `/<repo>` 两套静态构建与 Pagefind 索引；
4. 确认后提交推送，自动触发 GitHub Pages 重部署（并同步产出宝塔根路径 `dist/`）。

---

## 核心功能

- **简洁文章 + GitHub AI 资料包**：文章正文保持清晰精炼，文末通过 `CaseBundleBox` 直连 `cases/<slug>/` 的完整排查文档（Raw URL）、脱敏复现文件与可复用脚本，并提供一键复制的「给 AI Agent 的一句话接入提示词」。
- **白底黑字高对比排版**：默认纯白 `#FFFFFF` 底面与纯黑 `#000000` / `#111111` 文字，克制使用深红 `#B31B1B`（顶部 3px 装饰线与分类标签）与深蓝 `#006699`（正文链接与目录当前项指示线），直角边框，支持右上角手动切换深色模式（`#0E0E10`）。
- **桌面宽屏与移动端兼顾的期刊布局**：全站外框采用 `1280px` 宽幅网格——文章页在宽屏（`>= 1280px`）自动展开为 *Science* 风格三栏（左侧 210px 粘性元信息栏 + 中间自适应正文与 `Abstract` + 右侧 230px 原地可折叠 `SECTIONS` 目录），中小屏退化为双栏，移动端收拢为单栏；首页、标签、搜索与关于页在桌面端采用主内容 + 右侧 `JournalSidebar` 导览双栏，提供快捷搜索、主题索引与 AI Agent 一句话接入卡片。文末附三线表、脚注与 `Cite this letter`（Plain Text / BibTeX 一键复制）。
- **数学公式、代码高亮与原色富媒体**：KaTeX 行内/块级公式、Shiki 双主题代码高亮与一键复制、原色 `<FigureLightbox />`（Astro 转 WebP + 灯箱）、`<LoopVideo />`、自定义控制条的 `<AudioPlayer />` 与 `<VideoPlayer />`（支持外部 HTTPS URL）。
- **仅在 GitHub 发布**　新文章在 `scaffold` 时加 `--pages-only`，已有文章运行 `npm run letter -- pages-only --slug <文章ID>`。一并提交 [受限文章清单](src/config/pages-only.json)，并在本次提交加 `[pages-only]`。`npm run letter -- verify` 会分别检查两种构建，`npm run letter -- check-build` 用于复核现有产物。详见[发布范围](skills/agent-letters/references/workflow.md)。

- **双轨自动部署与本地搜索**：内置 Pagefind 本地全文搜索（`/search/`，自动适配根路径与 Pages 子路径）、RSS 2.0、Sitemap、GitHub Pages 自动重部署、宝塔 `rsync` 同步与 `lychee` 死链检查。推送 `main` 时如需仅更新 GitHub Pages，可在提交说明加入 `[pages-only]` 以跳过宝塔同步。

---

## 本地运行与一键初始化

需要 Node.js `>= 22.23.4`（推荐 Node 24）。

```bash
git clone https://github.com/yuxuan6426/agent-letters.git
cd agent-letters
npm install
```

### 一条命令改成你自己的站点

```bash
npm run init-site -- \
  --title "My Dev Notes" \
  --author "Your Name" \
  --url "https://notes.example.org" \
  --repo "https://github.com/you/my-dev-notes" \
  --pkg-name "my-dev-notes" \
  --clean-demo
```

### 常用命令

```bash
npm run dev                  # 启动本地开发服务器：http://localhost:4321
npm run check                # 运行 Astro 与 TypeScript 类型检查
npm run build                # 单轨构建：astro check -> astro build -> pagefind --site dist
npm run preview              # 本地预览 dist/ 构建结果（测试 /search/ 全文搜索）
npm run mount-skill          # 挂载 Antigravity/Codex 共用入口和 Claude Code 入口
npm run letter -- --help     # 查看 scaffold / scan / verify / status 技能脚本用法
```

---

## 给 Agent 的文件定位速查

详细写作格式、组件 Props 和文档同步要求统一维护在 [AGENTS.md](AGENTS.md)，修改代码前请先通读该文件。

| 要做的事 | 对应文件 / 目录 |
|---|---|
| 修改站名、作者、域名、导航或字体 CDN | [src/config/site.ts](src/config/site.ts)（或运行 `npm run init-site`） |
| 新增、修改或删除文章 | `src/content/posts/*.md` 或 `*.mdx` |
| 存放文章配套完整文档、脱敏复现文件与脚本 | `cases/<slug>/{solution.md,agent-prompt.md,trigger/,scripts/}` |
| 放文章本地配图（构建时自动转 WebP） | `src/assets/images/` |
| 调整文章 Frontmatter 字段校验规则 | [src/content.config.ts](src/content.config.ts) |
| 修改配色、字体、排版或代码/公式样式 | [src/styles/global.css](src/styles/global.css) |
| 修改页眉、页脚、文章页、侧导览栏、目录、资料包或引用框 | `src/layouts/`、[JournalSidebar.astro](src/components/JournalSidebar.astro)、[Toc.astro](src/components/Toc.astro)、[CaseBundleBox.astro](src/components/CaseBundleBox.astro)、[CiteBox.astro](src/components/CiteBox.astro) |
| 修改发稿技能规范、模板或操作脚本 | `skills/agent-letters/` |
| 调整构建部署或死链扫描流程 | [.github/workflows/deploy.yml](.github/workflows/deploy.yml)、[.github/workflows/link-check.yml](.github/workflows/link-check.yml)、[lychee.toml](lychee.toml) |

---

## 部署方式

- **GitHub Pages（推送即自动上线）**：在仓库 **Settings → Pages** 将 Source 设为 **GitHub Actions**，每次推送 `main` 即自动构建并部署到 `https://<owner>.github.io/<repo>/`。
- **宝塔面板纯静态站点（不在服务器运行 Node 构建）**：按 [docs/deploy-baota.md](docs/deploy-baota.md) 配置专用 SSH Secrets，推送 `main` 后同步 `dist/` 至宝塔静态目录（未配置 Secrets 时也会产出 `site-dist-root` 构件供手动或宝塔 MCP 同步）。提交说明带 `[pages-only]` 时跳过该站点同步。
- **Cloudflare Pages / Vercel / Netlify**：构建命令 `npm run build`，输出目录 `dist`。

---

## 开源协议

- **代码、样式、组件与技能脚本**：[MIT License](LICENSE)
- **文章正文与案例文档**：除另有说明外，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，转载或引用请注明原作者与原文链接。
