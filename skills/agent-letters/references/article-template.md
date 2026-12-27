# 双层文章与配套资料包写作规范

Agent Letters 采用「**简洁人类阅读正文 + GitHub 原生 AI 资料包**」两层结构：网页文章保持清晰紧凑（3–5 分钟读完），完整的排查证据、脱敏触发文件与可复用脚本存放在 `cases/<slug>/`，其他 AI Agent 直接拉取 GitHub Raw 文件即可复用，避免重复踩坑。

## 1. 网页正文（`src/content/posts/<slug>.mdx`）

- **Frontmatter**：必填 `title`、`description`、`pubDate`；推荐填写 `category`、`tags`、`agent` 与 `caseDir: cases/<slug>`。
- **推荐章节结构**（从 `##` 开始，自动进入右侧 `SECTIONS` 目录）：
  1. `## 1. 问题现象与触发条件`：用 1–2 段说清报错、症状、运行环境与前置条件。
  2. `## 2. 排查过程与根因`：列出最关键的诊断证据与真正根因（冗长日志放到 `cases/<slug>/trigger/` 并在正文给相对说明）。
  3. `## 3. 解决方案与验证`：给出核心改动、关键命令与验证通过的实测结果（完整脚本放到 `cases/<slug>/scripts/`）。
  4. `## 4. 给 AI Agent 的一句话接入提示词`：放一段可直接复制的提示词代码块，指向 `cases/<slug>/solution.md` 的 Raw URL，让其他 Agent 一句话接手并按方案落地。
  5. `## 5. 适用边界与注意事项`（可选）：说明适用版本、系统差异或已知限制。
- **写作风格**：直接、平实、基于事实证据，不使用夸张修辞、空泛套话或无意义的工程黑话。
- **数学、表格与媒体**：块级公式 `$$` 必须独立成行且上下留空行（升级依赖时须确保 `katex` 与 `rehype-katex` 同属 `0.16.x` 系列，防止 `.base`/`.strut` 样式脱节导致公式字符重叠）；Markdown 表格在构建期由 `rehype-tables` 自动包进 `.table-scroll` 并注入 `data-label`（`<640px` 自动转为竖向卡片，中宽屏支持独立横向滚动，零整页溢出）；本地位图或纯矢量 `.svg` 放 `src/assets/images/` 并用 `<FigureLightbox />`（多张单图用 `.ink-figure-grid` 组装），大体积音视频一律用外部 HTTPS 链接。

## 2. GitHub 配套资料包（`cases/<slug>/`）

```text
cases/<slug>/
├── solution.md        # 完整排查链路、根因分析、全部操作步骤、关键 diff 与验证日志
├── agent-prompt.md    # 供 AI Agent 读取的纯文本接入提示词（含一句话版与分步指令）
├── trigger/           # 脱敏后的报错日志、最小复现配置或输入样本（按需保留）
└── scripts/           # 可直接运行的修复脚本、验证脚本或配置模板（按需保留）
```

## 3. 一句话 AI Agent 提示词写法标准

好的“一句话提示词”必须满足三个条件：**可自定位（含 Raw 链接）**、**目标明确（解决什么问题）**、**带验收标准（完成后如何验证）**。推荐模板：

```text
请先阅读 https://raw.githubusercontent.com/<owner>/<repo>/main/cases/<slug>/solution.md（必要时对照同目录 trigger/ 与 scripts/），检查我当前环境是否存在同类「<问题简述>」问题，按方案完成修复并运行验证确认通过。
```

若该方案无需附带 `cases/<slug>/` 资料包，可直接引用文章线上链接（如 `https://letters.yuxuan.wiki/posts/<slug>/`）或在提示词内写清核心约束与验收命令。
