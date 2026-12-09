# 纸墨札记 · INK & PAPER

*Science* / *Nature* 风格纯白高对比学术期刊纯静态博客，采用 Git 驱动、Agent 全职自治与零人工服务器运维架构。

## 核心特性

- **纯静态架构**：Astro 7 + MDX + Tailwind CSS v4 + TypeScript，零数据库、零动态后台；文章元数据经 Content Layer API + Zod 强类型校验（支持 `category`、`author`、`cover` 等期刊字段）。
- **Science / Nature 纯白排版**：默认首屏纯白 `#FFFFFF` 底面与纯黑 `#000000` / `#111111` 高对比字体，辅以克制的 *Science* 深红顶眉/类别（`#B31B1B`）与 *Nature* 学术深蓝链接（`#006699`）；`0px` 锐利直角控件、三层印刷字体栈（`Playfair Display` + `Source Serif 4` + `Noto Serif SC` + `Inter` + `JetBrains Mono`），保留手动暗色切换（`#0E0E10`）。
- **期刊论文结构**：红眉粗黑双线刊头、期刊目录页首页、论文前置区（`ARTICLE` 眉标 + `Abstract` 摘要块 + `2px` 粗黑分隔线）、右侧 `SECTIONS` 可折叠目录、出版级三线表与文末 `Cite this article`（Plain Text / BibTeX 一键复制）。
- **代码与原色富媒体**：Shiki `github-light` / `github-dark` 清晰语法高亮代码块（冷灰 `#F7F7F7` 直角容器 + 一键复制）；`<FigureLightbox />`（保持原图色彩、Astro 原生转 WebP + `Fig. N |` 粗黑图注 + `<dialog>` 灯箱）、`<LoopVideo />`、定制直角控制条的 `<AudioPlayer />` 与 `<VideoPlayer />`（支持外部媒体 URL）。
- **本地静态搜索与订阅**：构建阶段自动生成 Pagefind 分片索引（`/search/`，已排除 `.katex-mathml` 与引用区）、RSS 2.0（`/rss.xml`）与 Sitemap。
- **云端构建与宝塔增量发布**：GitHub Actions 自动校验构建并经 `rsync` 增量同步 `dist/` 至宝塔纯静态站点，另配 `lychee` 定期死链巡检。

## 常用命令

```bash
npm install      # 安装依赖
npm run dev      # 启动本地开发服务器（http://localhost:4321）
npm run check    # 执行 Astro + TypeScript 静态类型检查
npm run build    # 全量门控：astro check -> astro build -> pagefind --site dist
npm run preview  # 预览 dist/ 静态构建产物（支持验证 /search/ Pagefind 检索）
```

## 文档索引

- Agent 自治宪法与发稿规范：[AGENTS.md](AGENTS.md)
- 宝塔纯静态站点与低权限 SSH 对接清单：[docs/deploy-baota.md](docs/deploy-baota.md)
- 站点名称、作者、域名与字体配置：[src/config/site.ts](src/config/site.ts)
