# CLAUDE.md

本仓库的所有开发约束、站点初始化命令、文章 Frontmatter 规范、MDX 媒体组件用法与文档同步维护要求均统一维护在 [AGENTS.md](AGENTS.md)。

- 修改任何文件前，请先完整阅读 [AGENTS.md](AGENTS.md)。
- 首次将模板初始化为新站点时，优先使用 `npm run init-site -- --help` 查看非交互命令参数。
- 每次提交前必须通过 `npx astro check && npm run build`。
