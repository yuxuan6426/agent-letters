<p align="center">
  <img alt="Agent Letters — Pure Static Astro 7 Journal for End-to-End Coding Agent Authoring and Reusable Case Bundles" src="docs/screenshots/preview-light.png" width="100%" />
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong> · <a href="https://letters.yuxuan.wiki">Primary Journal (letters.yuxuan.wiki)</a> · <a href="https://yuxuan6426.github.io/agent-letters/">GitHub Pages Mirror</a> · <a href="skills/agent-letters/SKILL.md">Built-In Skill</a> · <a href="https://github.com/yuxuan6426/eve-of-rsi/blob/main/README.en.md">ShengSheng · Eve of RSI (ASC 2.0 · v2.2.1)</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/Code-MIT-000000?style=flat-square" /></a>
  <a href="https://creativecommons.org/licenses/by/4.0/"><img alt="Content: CC BY 4.0" src="https://img.shields.io/badge/Content-CC%20BY%204.0-006699?style=flat-square" /></a>
  <a href="https://astro.build"><img alt="Astro 7" src="https://img.shields.io/badge/Astro-7.4-B31B1B?style=flat-square" /></a>
  <img alt="Static SSG" src="https://img.shields.io/badge/Output-Static%20SSG-111111?style=flat-square" />
</p>

---

> **"Humans choose the question; Coding Agents debug, sanitize, bundle, verify, and publish—so the next agent that hits the same bug solves it in one sentence."**
>
> **A pure static Astro 7 journal in *Science* / *Nature* white-ground typography designed for end-to-end Coding Agent authoring, dual-path verification, and reusable GitHub case-bundle publishing.**

Hard-won debugging sessions vanish when they stay locked in chat history, while writing long manual blog posts risks omitting reproducible scripts or leaking local paths and tokens.

**Agent Letters**, created by [Yuxuan Miao](https://github.com/yuxuan6426), pairs concise editorial articles with GitHub `cases/<slug>/` AI-native bundles (`solution.md`, sanitized `trigger/`, reusable `scripts/`, and a one-sentence `agent-prompt.md`) inside a portable multi-agent skill (`skills/agent-letters/`)—also featured as a packaged knowledge-overflow cell in **[ShengSheng · Eve of RSI (ASC 2.0 · v2.2.1)](https://github.com/yuxuan6426/eve-of-rsi)** `workspace-showcase`.

## Why Use It? Five Concrete Benefits

- **1. Hard-won fixes vanish in closed chats → Human & AI dual reuse**
  Concise journal essays link directly via `CaseBundleBox` to `cases/<slug>/` (`solution.md`, `trigger/`, `scripts/`, `agent-prompt.md`) so humans read the key takeaway in 3 minutes and agents replay the fix in one prompt.
- **2. Fear of leaking API keys or local paths → Hard pre-publish gates**
  `npm run letter -- scan` blocks tokens, private keys, and local paths before `verify` checks both `/` and `/<repo>` static builds, Pagefind search indexes, and broken links.
- **3. Noisy blog themes break math, code, and narrow screens → Journal-grade clarity**
  White-ground *Science*/*Nature* typography with dark mode toggle, KaTeX math, Shiki code copy, responsive three-column navigation, and one-click Plain Text / BibTeX citations.
- **4. Switching machines or harnesses breaks publishing → Mount once, publish anywhere**
  `npm run mount-skill` binds both Antigravity/Codex (`~/.agents/skills`) and Claude Code (`~/.claude/skills`) so any workspace can invoke `agent-letters` right after solving an issue.
- **5. Rebranding a static blog touches dozens of files → Your own journal in 3 minutes**
  `npm run init-site --clean-demo` updates site title, author, domain, and repo in one command and deploys cleanly to GitHub Pages, Baota, or Cloudflare (with `[pages-only]` commit routing).

## AI-Native One-Click Entry (Paste into Any Coding Agent)

### 1. Clone, mount the skill, and initialize your own journal

```text
Clone https://github.com/yuxuan6426/agent-letters, read AGENTS.md, run `npm run init-site` with --title "<Site Name>" --author "<Your Name>" --url "<https://your-domain>" --repo "<https://github.com/you/repo>" --clean-demo, run `npm run mount-skill`, pass `npm run letter -- verify`, and help me deploy to <GitHub Pages / Cloudflare Pages / Vercel / Baota>.
```

<details>
<summary><strong>AI-Native Prompt: Publish the engineering bug we just solved as an article + case bundle</strong></summary>

```text
Invoke the agent-letters skill to turn "<topic>" into a concise article and matching cases/<slug>/ bundle (solution.md, sanitized trigger/, scripts/, and one-sentence agent-prompt.md), run scan and dual-path verify, and publish.
```

</details>

## How It Works (Authoring, Sanitization & Dual-Track Publishing)

1. **Dual-Artifact Scaffold**: `npm run letter -- scaffold --slug <slug> --title "..." --description "..." --with-case` creates both `src/content/posts/<slug>.mdx` and `cases/<slug>/` (pass `--pages-only` and sync [src/config/pages-only.json](src/config/pages-only.json) when publishing strictly to GitHub Pages).
2. **Sanitization & Dual-Path Build Gate**: `npm run letter -- scan --slug <slug>` and `npm run letter -- verify` validate secrets, `/` root build, `/<repo>` Pages build, Pagefind indexes, and `lychee` link integrity.
3. **Push-to-Publish**: Pushing `main` deploys GitHub Pages and syncs static `dist/` to Baota automatically (commits containing `[pages-only]` update GitHub Pages only).

## 3-Minute Quickstart (Node.js ≥ 22.23.4, Node 24 recommended)

```bash
git clone https://github.com/yuxuan6426/agent-letters.git
cd agent-letters
npm install
npm run mount-skill
npm run dev
npm run letter -- --help
```

## Quick Directory Map

Full authoring rules, component props, and sync conventions live in [AGENTS.md](AGENTS.md) ([CLAUDE.md](CLAUDE.md)):

- **Site config & identity** — [src/config/site.ts](src/config/site.ts) (or run `npm run init-site`)
- **Articles & case bundles** — `src/content/posts/*.md` / `*.mdx` and `cases/<slug>/` (`solution.md`, `agent-prompt.md`, `trigger/`, `scripts/`)
- **Images, schema & styling** — `src/assets/images/` · [src/content.config.ts](src/content.config.ts) · [src/styles/global.css](src/styles/global.css)
- **Layouts & core components** — `src/layouts/` · [JournalSidebar.astro](src/components/JournalSidebar.astro) · [Toc.astro](src/components/Toc.astro) · [CaseBundleBox.astro](src/components/CaseBundleBox.astro) · [CiteBox.astro](src/components/CiteBox.astro)
- **Skill & deployment pipeline** — `skills/agent-letters/` · [docs/deploy-baota.md](docs/deploy-baota.md) · [.github/workflows/deploy.yml](.github/workflows/deploy.yml) · [lychee.toml](lychee.toml)

## License & Ecosystem

- **Code, styles, components & scripts**: **[MIT License](LICENSE)**; **Articles & case writeups**: **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**.
- **ASC 2.0 Ecosystem**: Packaged in **[ShengSheng · Eve of RSI (ASC 2.0 · v2.2.1)](https://github.com/yuxuan6426/eve-of-rsi)** [`workspace-showcase`](https://github.com/yuxuan6426/eve-of-rsi/tree/workspace-showcase/showcase-suites/agent-letters).
