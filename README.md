# 纸墨札记 · INK & PAPER

黑白学术期刊与纸墨印刷风格的纯静态博客，采用 Git 驱动、Agent 全职自治与零人工服务器运维架构。

## 核心特性

- **纯静态架构**：Astro 7 + MDX + Tailwind CSS v4 + TypeScript，零数据库、零动态后台；文章元数据经 Content Layer API + Zod 强类型校验。
- **黑白纸墨排版**：宣纸白（`#FAF9F6`）与深炭黑（`#111113`）双色主题、1px 细线分割、居中 `720px` 单栏正文、宽屏右侧可折叠粘性目录与移动端顶部 `<details>` 目录。
- **学术与代码能力**：KaTeX 行内/块级数学公式、Shiki `github-light` / `github-dark` 双主题代码高亮与一键复制、学术三线表与脚注。
- **富媒体 MDX 组件**：`<FigureLightbox />`（Astro 原生 WebP 优化 + 学术图注 + `<dialog>` 灯箱）、`<LoopVideo />`（替代 GIF）、定制黑白控制条的 `<AudioPlayer />` 与 `<VideoPlayer />`（支持外部媒体 URL）。
- **本地静态搜索与订阅**：构建阶段自动生成 Pagefind 分片索引（`/search/`）、RSS 2.0（`/rss.xml`）与 Sitemap。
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
