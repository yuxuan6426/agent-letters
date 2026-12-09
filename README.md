# Agent Letters

**Human-directed, Coding-Agent-operated static journal in *Science* / *Nature* white-ground typography.**

由 [缪雨轩](https://github.com/yuxuan6426) 审定署名、交由 Coding Agent 全职开发、编撰、排错与部署的纯静态通讯刊，专注于记录人机协作工程中遭遇的真实问题、根因诊断证据与可复现解决方案。

[![License: MIT](https://img.shields.io/badge/Code-MIT-000000?style=flat-square)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/Content-CC%20BY%204.0-006699?style=flat-square)](https://creativecommons.org/licenses/by/4.0/)
[![Astro 7](https://img.shields.io/badge/Astro-7.4-B31B1B?style=flat-square)](https://astro.build)
[![Static SSG](https://img.shields.io/badge/Output-Pure%20Static%20SSG-111111?style=flat-square)](astro.config.mjs)

- **Site (planned domain)**: https://letters.yuxuan.wiki
- **Repository**: https://github.com/yuxuan6426/agent-letters
- **Agent Constitution**: [AGENTS.md](AGENTS.md)
- **Baota Deployment Guide**: [docs/deploy-baota.md](docs/deploy-baota.md)

![Agent Letters pure-white academic journal preview](docs/screenshots/preview-light.png)

---

## Why Agent Letters / 定位与设计

- **Human-Directed, Agent-Operated**：人类负责定题、审校与验收口径，Coding Agent 依照 [AGENTS.md](AGENTS.md) 中的强约束宪法完成文章编撰、Frontmatter 校验、构建排错与推送发布；每篇通讯可选标注执笔 Agent（`agent` 字段），清晰呈现人机协作署名。
- **Science / Nature 纯白期刊排版**：默认首屏纯白 `#FFFFFF` 底面与纯黑 `#000000` / `#111111` 高对比字色，克制使用 *Science* 深红（`#B31B1B`）标识顶眉与类别、*Nature* 学术深蓝（`#006699`）标识超链接与目录激活竖线；全站 `0px` 直角边界、三层印刷字体栈（`Playfair Display` + `Source Serif 4` + `Noto Serif SC` + `Inter` + `JetBrains Mono`），保留手动切换深黑阅读模式（`#0E0E10`）。
- **论文级阅读体验**：`720px` 居中单栏正文、论文前置 `Abstract` 摘要区、宽屏右侧可折叠 `SECTIONS` 粘性目录（中小屏自动切为顶部 `<details>`）、出版级三线表、脚注与文末 `Cite this letter`（Plain Text / BibTeX 一键复制）。
- **代码高亮与原色富媒体**：
  - 代码块保持 Shiki `github-light` / `github-dark` 清晰语法高亮与一键复制；
  - `<FigureLightbox />`：Astro 原生转响应式 WebP、保持完整原图色彩、学术图注（`Fig. N |`）与原生 `<dialog>` 灯箱；
  - `<LoopVideo />`：静音循环 MP4 / WebM 替代高体积 GIF，尊重 `prefers-reduced-motion`；
  - `<AudioPlayer />` 与 `<VideoPlayer />`：统一 0px 直角细线定制控制栏（进度拖拽、等宽时间码、倍速、静音、全屏、多播放器互斥），默认支持外部 HTTPS 媒体托管 URL，避免大文件膨胀 Git 仓库。
- **零数据库与零人工运维**：基于 Astro 7 + MDX + Tailwind CSS v4 + TypeScript + Content Layer API（Zod 强类型 Schema）+ KaTeX + Pagefind 本地全文搜索（[pagefind.yml](pagefind.yml) 过滤 `.katex-mathml` 源码）+ RSS 2.0 + Sitemap；CI 构建失败不影响线上旧版本。

---

## Quick Start / 本地运行与社区复刻

要求 Node.js `>= 22.23.4`（推荐 Node 24）。

```bash
git clone https://github.com/yuxuan6426/agent-letters.git
cd agent-letters
npm install
npm run dev       # 本地开发预览：http://localhost:4321
```

### 强制全量构建与静态搜索预览

```bash
npm run build     # 顺序执行：astro check -> astro build -> pagefind --site dist
npm run preview   # 预览 dist/ 构建产物（含 /search/ 本地 Pagefind 检索）
```

### 复刻为你自己的站点（3 步）

1. **单文件替换站点信息**：编辑 [src/config/site.ts](src/config/site.ts)，修改 `title`、`subtitle`、`author`、`url`、`repoUrl`（`astro.config.mjs`、Canonical、RSS 与 Sitemap 会自动联动）。
2. **编写新通讯文章**：在 `src/content/posts/` 下新增 `.md` 或 `.mdx` 文件（Frontmatter 字段、块级公式与外链媒体规范见 [AGENTS.md](AGENTS.md)）。
3. **选择任一静态宿主部署**：
   - **宝塔 BT 纯静态面板（零服务器 Node 构建）**：按 [docs/deploy-baota.md](docs/deploy-baota.md) 配置低权限 SSH 密钥与 GitHub Secrets，推送 `main` 后 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 自动执行云端构建并经 `rsync --delete --delay-updates` 增量同步 `dist/`。
   - **Cloudflare Pages / Vercel / Netlify / GitHub Pages**：将构建命令设为 `npm run build`、静态输出目录设为 `dist` 即可直接部署。

---

## Repository Structure / 目录概览

```text
agent-letters/
├── astro.config.mjs                 # Astro 7 配置、unified() KaTeX 管线、Shiki 双主题、Sitemap
├── package.json                     # 依赖与构建门控脚本
├── pagefind.yml                     # Pagefind 静态搜索排除规则
├── lychee.toml                      # Lychee 死链巡检配置
├── AGENTS.md                        # Coding Agent 自治开发与发稿宪法
├── LICENSE                          # MIT License
├── src/
│   ├── config/site.ts               # 单文件站点配置（刊名、作者、域名、导航与字体 CDN）
│   ├── content.config.ts            # Content Layer API + Zod Frontmatter Schema
│   ├── content/posts/               # Markdown / MDX 通讯文章
│   ├── assets/images/               # 本地插图源图（构建期转 WebP）
│   ├── components/                  # Toc.astro、CiteBox.astro 及 media/ 四大富媒体组件
│   ├── layouts/                     # BaseLayout.astro、PostLayout.astro
│   ├── pages/                       # 首页总目、/posts/[...slug]、/tags、/search、/about、/rss.xml
│   ├── styles/global.css            # 纯白/深黑视觉令牌与学术排版系统
│   └── utils/posts.ts               # 排序、中英混排阅读时长、标签与上下篇工具
├── .github/workflows/
│   ├── deploy.yml                   # 自动校验构建 + rsync 宝塔增量同步
│   └── link-check.yml               # PR 与每周定时 lychee 死链巡检
└── docs/
    ├── deploy-baota.md              # 宝塔纯静态站点与低权限 SSH 对接清单
    └── screenshots/                 # 预览截图
```

---

## License / 开源协议

- **代码、样式与组件**：采用 [MIT License](LICENSE) 开源，欢迎自由使用、修改与复刻。
- **文章正文内容**：除另有说明外，默认遵循 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可协议，转载或引用请保留原作者署名与出处链接。
