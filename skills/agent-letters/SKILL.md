---
name: agent-letters
description: "Turn a solved engineering problem, agent collaboration note, or idea into a concise Agent Letters article with a reusable GitHub case bundle (solution.md, sanitized trigger files, scripts, and a one-sentence AI Agent prompt), then verify, commit, and push to trigger GitHub Pages deployment, with optional Baota sync."
license: MIT
---

# Agent Letters 专项写作与维护技能

用于随时将「已解决的工程/协作问题」或「新想法」整理为 **Agent Letters** 文章与可复用 GitHub 资料包（`cases/<slug>/`），并完成脱敏检查、双轨构建验证与推送部署，让后续其他 AI Agent 可通过一句话直接复用方案。

## 文章发布范围

用户说“只在 GitHub 发布”“仅发 Pages”“不要同步宝塔”时，把该篇文章及配套资料永久限定在 GitHub。后续编辑、重新发布、全量同步、手工上传、迁移和恢复备份都沿用原范围。只有用户明确指定该文并同意发布到独立站，才可解除限制。普通的“同步全部”“保持两站一致”不改变范围。

新稿使用 `npm run letter -- scaffold --pages-only ...`，已有文章执行 `npm run letter -- pages-only --slug <文章ID>`。核对并提交 `src/config/pages-only.json`，同时在仅发 GitHub 的提交说明中写 `[pages-only]`。提交标记只跳过当次宝塔任务。部署前始终执行[发布范围检查](references/workflow.md)。

## 执行前必读

1. 解析博客维护工作区 `<WORKSPACE>`：优先使用 `--workspace`，其次环境变量 `AGENT_LETTERS_WORKSPACE`，其次读取 `~/.agent-letters-workspace` 文本内容，若均未设置则回退 `D:/agent-letters`（若当前目录本身已包含 `src/config/site.ts` 和 `skills/agent-letters/`，直接使用当前目录）。
2. 先读 `<WORKSPACE>/AGENTS.md` 与 `<WORKSPACE>/skills/agent-letters/references/workflow.md`。
3. 撰写问题复盘或新文章时，同步读取：
   - `<WORKSPACE>/skills/agent-letters/references/article-template.md`
   - `<WORKSPACE>/skills/agent-letters/references/sanitization.md`
4. 全程复用确定性脚本，不要手写易错样板：
   - 生成文章与资料包骨架：`npm run letter -- scaffold ...`
   - 扫描敏感凭据：`npm run letter -- scan --slug <slug>`
   - 双轨构建校验（根路径 + Pages 子路径）：`npm run letter -- verify`
   - 查看仓库、三端轻链接与部署状态：`npm run letter -- status`
