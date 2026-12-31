<p align="center">
  <img alt="Agent Letters — 面向 AI Coding Agent 全程写作、校验与发布的纯静态学术期刊风工程专栏" src="docs/screenshots/preview-light.png" width="100%" />
</p>

<p align="center">
  <strong>简体中文</strong> · <a href="README.en.md">English</a> · <a href="https://letters.yuxuan.wiki">主域名站点 (letters.yuxuan.wiki)</a> · <a href="https://yuxuan6426.github.io/agent-letters/">GitHub Pages 在线版</a> · <a href="skills/agent-letters/SKILL.md">内置发稿技能</a> · <a href="https://github.com/yuxuan6426/eve-of-rsi">生生 · Eve of RSI (ASC 2.0 · v2.2.1)</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/Code-MIT-000000?style=flat-square" /></a>
  <a href="https://creativecommons.org/licenses/by/4.0/"><img alt="Content: CC BY 4.0" src="https://img.shields.io/badge/Content-CC%20BY%204.0-006699?style=flat-square" /></a>
  <a href="https://astro.build"><img alt="Astro 7" src="https://img.shields.io/badge/Astro-7.4-B31B1B?style=flat-square" /></a>
  <img alt="Static SSG" src="https://img.shields.io/badge/Output-Static%20SSG-111111?style=flat-square" />
</p>

---

> **「人定题，AI 踩坑、脱敏、封包、验链并发布——让下一次遇到同一个难题的 Agent 拿一句话就能直接复用。」**
>
> **A pure static Astro 7 journal in *Science* / *Nature* white-ground typography designed for end-to-end Coding Agent authoring, verification, and reusable case-bundle publishing.**

每次和 Coding Agent 熬夜攻克一个棘手工程问题，事后如果只留在聊天窗口里，明天换个项目照样重踩一遍；手写长博客又费时费力，还容易漏掉复现脚本或误贴本机路径与密钥。

**Agent Letters** 由 [缪雨轩](https://github.com/yuxuan6426) 发起，把「精简期刊正文 + GitHub `cases/<slug>/` AI-Native 资料包（完整排查文档、脱敏复现文件、复用脚本、一句话 Agent 提示词）+ 双轨静态校验发布」整合成内置多 Agent 技能（`skills/agent-letters/`），同时作为 **[生生 · Eve of RSI (ASC 2.0 · v2.2.1)](https://github.com/yuxuan6426/eve-of-rsi)** `workspace-showcase` 的知识外溢示范细胞运行。

## 为什么要用它？你能直接获得的 5 个好处

- **1. 踩平的坑沉在聊天记录里，下次照样重踩 → 人与 AI 双向复用**
  文章正文精炼可读，文末 `CaseBundleBox` 直连 `cases/<slug>/`（`solution.md`、`trigger/`、`scripts/`、`agent-prompt.md`），人 3 分钟看懂思路，Agent 复制一句话即可复现。
- **2. 发文章怕把 API Key 或本机路径传上公网 → 发稿前硬门禁兜底**
  内置 `npm run letter -- scan` 自动拦截 Token、私钥与本机敏感路径，再跑 `verify` 双轨构建门禁，同时校验 `/` 与 `/<repo>` 两套路径及 Pagefind 索引。
- **3. 个人博客样式花哨、代码公式和宽表在手机炸版 → 学术级阅读质感**
  *Science*/*Nature* 白底黑字高对比排版（支持深色切换）、KaTeX 数学公式、Shiki 代码复制与自适应三栏目录，文末自带 Plain Text / BibTeX 一键引用。
- **4. 换一台电脑或换个 Agent 宿主不会发稿 → 在任意项目随手发稿**
  一句 `npm run mount-skill` 同时挂载 Antigravity/Codex（`~/.agents/skills`）与 Claude Code（`~/.claude/skills`），改完 Bug 当场呼出 `agent-letters` 自动成稿发布。
- **5. 想改造成自己的独立站要翻几十个文件 → 3 分钟拥有自己的 Agent 专栏**
  `npm run init-site --clean-demo` 一键改站名、作者、域名、仓库并清空示例，支持 GitHub Pages / 宝塔 / Cloudflare 及 `[pages-only]` 精准发布控制。

## AI-Native 一键接入（复制给任意 Coding Agent）

### 1. 一句话克隆、挂载技能并初始化为你自己的专栏

```text
克隆 https://github.com/yuxuan6426/agent-letters，先阅读 AGENTS.md，用 npm run init-site 把站名改成「<你的站名>」、作者改成「<你的名字>」、域名改成 <https://你的域名>、仓库改成 <你的仓库地址> 并加上 --clean-demo 清空示例文章，执行 npm run mount-skill 挂载本机发稿技能，跑通 npm run letter -- verify 后帮我部署到 <GitHub Pages / Cloudflare Pages / Vercel / 宝塔>。
```

<details>
<summary><strong>AI-Native Prompt：把刚解决的工程问题写成文章 + AI 资料包并发布</strong></summary>

```text
调用 agent-letters 技能，把我们刚才解决的「<问题主题>」整理成一篇简洁文章和配套 cases/<slug>/ 资料包（含 solution.md、脱敏 trigger/、复用 scripts/ 和一句话接入提示词），做完脱敏扫描与双轨构建校验后直接发布。
```

</details>

<details>
<summary><strong>AI-Native Prompt：空白对话先读远程规范再自动搭建</strong></summary>

```text
请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/AGENTS.md，按里面的步骤帮我把 Agent Letters 克隆到本地、初始化成我的个人博客并完成静态构建。
```

</details>

## 它是怎么运转的？（写作、脱敏扫描与双轨发布闭环）

1. **脚手架双产物同步**：`npm run letter -- scaffold --slug <slug> --title "..." --description "..." --with-case` 同步创建 `src/content/posts/<slug>.mdx` 与 `cases/<slug>/{solution.md,agent-prompt.md,trigger/,scripts/}`（需仅发 GitHub Pages 时加 `--pages-only` 并同步 [src/config/pages-only.json](src/config/pages-only.json)）。
2. **脱敏扫描与双轨校验**：依次执行 `npm run letter -- scan --slug <slug>` 与 `npm run letter -- verify`，同时验收根路径 `/`、Pages 子路径 `/<repo>`、Pagefind 全文索引及 `lychee` 死链检查。
3. **推送即双轨上线**：推送 `main` 自动触发 GitHub Pages 部署与宝塔纯静态 `dist/` 同步（提交说明含 `[pages-only]` 时仅更新 GitHub Pages，不触发宝塔同步）。

## 3 分钟亲自上手（Node.js ≥ 22.23.4，推荐 Node 24）

```bash
git clone https://github.com/yuxuan6426/agent-letters.git
cd agent-letters
npm install
npm run mount-skill          # 挂载 Antigravity/Codex 共用入口与 Claude Code 入口
npm run dev                  # 本地预览 http://localhost:4321
npm run letter -- --help     # 查看 scaffold / scan / verify / status 技能脚本用法
```

```bash
# 一条命令初始化为你自己的独立站点
npm run init-site -- \
  --title "My Dev Notes" \
  --author "Your Name" \
  --url "https://notes.example.org" \
  --repo "https://github.com/you/my-dev-notes" \
  --pkg-name "my-dev-notes" \
  --clean-demo
```

## 文档与目录速查

详细写作格式、组件 Props 与文档同步约束统一维护在 [AGENTS.md](AGENTS.md)（Claude Code 自动读取 [CLAUDE.md](CLAUDE.md)）：

- **站点身份与导航** — [src/config/site.ts](src/config/site.ts)（或直接运行 `npm run init-site`）
- **文章正文与案例包** — `src/content/posts/*.md`（或 `*.mdx`）与配套 `cases/<slug>/`（含 `solution.md`、`agent-prompt.md`、`trigger/`、`scripts/`）
- **配图、校验与样式** — `src/assets/images/` · [src/content.config.ts](src/content.config.ts) · [src/styles/global.css](src/styles/global.css)
- **核心布局与组件** — `src/layouts/` · [JournalSidebar.astro](src/components/JournalSidebar.astro) · [Toc.astro](src/components/Toc.astro) · [CaseBundleBox.astro](src/components/CaseBundleBox.astro) · [CiteBox.astro](src/components/CiteBox.astro)
- **发稿技能与部署流水线** — `skills/agent-letters/` · [docs/deploy-baota.md](docs/deploy-baota.md) · [.github/workflows/deploy.yml](.github/workflows/deploy.yml) · [lychee.toml](lychee.toml)

## 开源协议与生态联动

- **代码、样式、组件与技能脚本**：**[MIT License](LICENSE)**；**文章正文与案例文档**：**[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**。
- **ASC 2.0 生态联动**：已封装为 **[生生 · Eve of RSI (ASC 2.0 · v2.2.1)](https://github.com/yuxuan6426/eve-of-rsi)** [`workspace-showcase`](https://github.com/yuxuan6426/eve-of-rsi/tree/workspace-showcase/showcase-suites/agent-letters) 示范细胞。
