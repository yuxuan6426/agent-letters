# Agent Letters 技能执行流程（Workflow）

收到用户调用 `agent-letters` 后，先识别所属模式，再按对应步骤推进。

## 先确认文章允许发布到哪里

1. 检查上一版和当前工作区的 `src/config/pages-only.json`。已有登记持续有效。没有明确的逐篇解禁指令时，不得删项。工作区版本落后、缺清单、缺构建过滤或清单意外缩减时，先对齐发布规则，禁止用旧产物上传。
2. 用户指定只发 GitHub 时，新稿在下方的 `scaffold` 命令加 `--pages-only`。旧稿在工作区运行 `npm run letter -- pages-only --slug <文章ID>`。文章、清单及 GitHub 配套资料一同提交，提交说明加 `[pages-only]`。不要为受限文章生成独立站链接。改名或归档换路径时先登记新 ID，旧 ID 保留。Clash 排障文章 `clash-localhost-namespace` 已登记。
3. 受限文章的样本、图像、日志、脚本和附件仅留在 GitHub 资料包中。不要复制到 `public/`，也不要在独立站文章中嵌入或转载。检查前台导航、上一篇与下一篇、标签、分类、RSS、站点地图和 Pagefind 搜索索引。
4. 首发及改稿执行 `npm run letter -- verify`，核实 Pages 包含允许公开的受限文章，根路径不包含。只同步宝塔时执行 `npm run letter -- verify --skip-pages`，仅上传本次根路径生成、通过范围检查的 `dist/`。打包前在根路径环境执行 `npm run letter -- check-build`。不得直接镜像 GitHub Pages、回灌旧包或上传仓库目录。手动部署、定时任务、全量同步和恢复均适用。
5. 部署后逐篇检查独立站受限路径不可访问，搜索结果按目标地址核对，同时检查 RSS、站点地图、资料链接和普通文章。旧站若已有受限内容，先备份，再按授权范围清理残留和缓存。无法确认隔离时停止上传并说明原因。仅发 GitHub 时交付 Pages 和资料包链接，指出宝塔已排除。

## 模式 1：问题解决后复盘成文并发布（核心场景）

当用户在任意项目中处理完一个问题并呼出本技能时：

1. **提炼全链路证据**
   - 从当前会话、命令输出、报错日志与最终代码改动中整理 5 项事实：
     1. 问题现象与触发环境（OS、工具版本、最小复现条件）；
     2. 排查过程与关键证据（做了哪些验证、排除了什么）；
     3. 真正根因；
     4. 完整解决方案、改动片段或可复用脚本，以及验证结果；
     5. 适合放到 GitHub 仓库 `cases/<slug>/` 供其他 Agent 直接对照的文件（脱敏后的触发样本 `trigger/`、脚本或配置模板 `scripts/`）。
2. **生成文章与配套资料包骨架**
   在 `<WORKSPACE>` 执行：
   ```bash
   npm run letter -- scaffold \
     --slug "<kebab-case-slug>" \
     --title "<清晰直白的中文或中英标题>" \
     --description "<1-2 句话概括问题现象与解决方案>" \
     --category "DEBUG" \
     --tags "tag1,tag2" \
     --agent "<当前 Harness · 模型全称>" \
     --with-case
   ```
   > 分类建议：`DEBUG`（故障排查与修复）、`LETTER`（协作经验与方案）、`GUIDE`（工具/环境配置指南）、`NOTE`（短篇记录）。
3. **填充两层内容（遵循 `article-template.md`）**
   - `src/content/posts/<slug>.mdx`：写给人类快速阅读的精简正文，保留核心结论、关键命令与「给 AI Agent 的一句话接入提示词」；Frontmatter 保留 `caseDir: cases/<slug>`，页面底部会自动渲染配套资料包与一键复制卡片。
   - `cases/<slug>/solution.md`：写给 AI Agent 直接拉取阅读的完整技术文档（含全链路命令、关键 diff 与验证输出）。
   - `cases/<slug>/agent-prompt.md`：独立纯文本提示词（包含一句话快捷版与详细版）。
   - `cases/<slug>/trigger/` 与 `cases/<slug>/scripts/`：放入脱敏后的最小触发样本与可复用修复脚本；若本案例无实际脚本或触发文件，删除对应的空 `.gitkeep` 目录即可。
4. **敏感信息扫描（必须通过）**
   ```bash
   npm run letter -- scan --slug "<slug>"
   ```
   若命中 API Key、Token、私钥、密码或个人本机路径用户名，按 `sanitization.md` 脱敏至扫描 0 命中。技术排查过程、报错信息与脱敏样例本身应完整公开，方便其他 Agent 复用。
5. **双轨构建校验（必须通过）**
   ```bash
   npm run letter -- verify
   ```
   先构建 GitHub Pages，再构建独立站。两次都要通过类型检查、搜索索引和文章发布范围检查。
6. **智能双态发布**
   - **默认模式（未显式要求立即推送）**：停在推送前，向用户简明汇报：文章标题、新建/改动的文件列表、敏感信息扫描结果（0 命中）、双轨构建结果，以及「给 AI Agent 的一句话接入提示词」全文；待用户回复确认后执行第 7 步。
   - **直接发布模式（用户调用时明确说“直接发布 / 直接推送 / 直接上线”）**：跳过等待，立即执行第 7 步。
7. **提交、推送并确认 Pages 部署结果**
   - 在 `<WORKSPACE>` 执行 `git add` 与 `git commit`（提交消息写清新增文章与资料包，并显式署名当前 Harness 名称与模型全称）。
   - 执行 `git push origin main`。
   - 检查 GitHub Actions 的两条部署任务。仅发 Pages 的推送应跳过宝塔任务。后续全量构建仍要按文章清单过滤。
   - 按实际发布范围交付链接和验证结果。受限文章只给 GitHub 链接，明确说明独立站已排除。

---

## 模式 2：从临时想法或主题撰写新文章

当用户说“我想到一个主题，帮我写篇 Agent Letters 文章”时：
- 若需要核实外部事实或版本信息，先通过联网搜索或本地实测获取可靠依据；
- 若属于纯概念/随笔且没有配套代码或触发样本，执行 `scaffold` 时省略 `--with-case`；
- 其余脱敏扫描（`scan`）、双轨构建（`verify`）与智能双态发布流程与模式 1 完全一致。

---

## 模式 3：修订已有文章或维护博客代码

- 严格遵守 `<WORKSPACE>/AGENTS.md` 的约束（纯静态 SSG、不提交大体积音视频、块级公式 `$$` 独立成行）。
- 凡改动 Frontmatter Schema、脚本参数、媒体组件 Props 或部署流程，必须按 `AGENTS.md` 第 6 节对照表同步更新 `AGENTS.md`、`README.md` 或 `docs/deploy-baota.md`。
- 跑通 `npm run letter -- verify` 后提交推送。

---

## 模式 4：状态检查与轻链接修复

运行 `npm run letter -- status` 检查工作区 Git 状态、三端轻链接健康度与最近一次 CI 运行状态；若任一 Harness 轻链接缺失，运行 `npm run mount-skill` 一键自愈。
