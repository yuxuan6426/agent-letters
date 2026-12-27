#!/usr/bin/env node
/**
 * Deterministic operations CLI for the agent-letters multi-agent skill suite.
 * Subcommands: scaffold | pages-only | check-build | scan | verify | status
 */
import fs from 'node:fs';
import { pagesOnly, restrict, checkBuild } from './publication.mjs';
import os from 'node:os';
import path from 'node:path';
import { execSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.resolve(SCRIPT_DIR, '..', 'templates');

const HELP_TEXT = `Usage:
  npm run letter -- <subcommand> [options]

Subcommands:
  scaffold   Create a new post (and optional cases/<slug>/ AI-Native bundle)
  pages-only --slug <id>  Persist a GitHub-only restriction on an existing post
  check-build             Check the output for the current target (standalone by default)
  scan       Scan posts and cases/ for accidental secrets, tokens, or private keys
  verify     Run dual-target verification builds (root '/' and GitHub Pages '/<repo>')
  status     Inspect git status, harness thin-links, and recent GitHub Actions runs

Scaffold options:
  --slug <kebab-case>    Required URL slug (lowercase ASCII, digits, hyphens)
  --title <text>         Required article title
  --description <text>   Required 1-2 sentence summary
  --category <word>      Category label (default: DEBUG)
  --author <text>        Override default author from site.ts
  --agent <text>         Optional Coding Agent name (e.g. "Google Antigravity · Gemini 4 Neon")
  --tags <a,b,c>         Comma-separated tags (default: agent-ops)
  --date <YYYY-MM-DD>    Publish date (default: today)
  --with-case            Also scaffold cases/<slug>/{solution.md,agent-prompt.md,trigger/,scripts/}
  --pages-only           Restrict this article and its case to GitHub across future syncs
  --force                Overwrite existing target files
  --root <dir>           Workspace root (default: current working directory)

Scan options:
  --slug <slug>          Scan only the given post and cases/<slug>/ (omit to scan all)
  --root <dir>           Workspace root

Verify options:
  --skip-pages           Only run root build (skip GitHub Pages base build)
  --root <dir>           Workspace root

Status options:
  --root <dir>           Workspace root
`;

function readSiteMeta(rootDir) {
  const sitePath = path.join(rootDir, 'src', 'config', 'site.ts');
  const fallback = {
    author: 'Author',
    url: 'https://example.com',
    repoUrl: 'https://github.com/yuxuan6426/agent-letters',
  };
  if (!fs.existsSync(sitePath)) return fallback;
  const text = fs.readFileSync(sitePath, 'utf8');
  const pick = (key) => {
    const m = text.match(
      new RegExp(`^\\s*${key}:(?:\\s*\\n\\s*|\\s+)(?:'((?:\\\\.|[^'\\\\])*)'|"((?:\\\\.|[^"\\\\])*)")`, 'm')
    );
    return m ? (m[1] ?? m[2]) : undefined;
  };
  return {
    author: pick('author') || fallback.author,
    url: (pick('url') || fallback.url).replace(/\/+$/, ''),
    repoUrl: (pick('repoUrl') || fallback.repoUrl).replace(/\/+$/, '').replace(/\.git$/, ''),
  };
}

function getRepoSlug(repoUrl) {
  const m = repoUrl.match(/github\.com\/([^/]+\/[^/]+)/i);
  return m ? m[1] : 'yuxuan6426/agent-letters';
}

function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function renderTemplate(templateName, replacements) {
  let content = fs.readFileSync(path.join(TEMPLATES_DIR, templateName), 'utf8');
  for (const [key, value] of Object.entries(replacements)) {
    content = content.replaceAll(`{{${key}}}`, value);
  }
  return content;
}

function yamlScalar(value) {
  if (/[:#[\]{}&*!|>'"%@`]/.test(value) || value.trim() !== value) {
    return JSON.stringify(value);
  }
  return value;
}

function cmdScaffold(rawArgs) {
  const { values } = parseArgs({
    args: rawArgs,
    options: {
      slug: { type: 'string' },
      title: { type: 'string' },
      description: { type: 'string' },
      category: { type: 'string', default: 'DEBUG' },
      author: { type: 'string' },
      agent: { type: 'string' },
      tags: { type: 'string', default: 'agent-ops' },
      date: { type: 'string' },
      'pages-only': { type: 'boolean', default: false },
      'with-case': { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      root: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  const slug = values.slug?.trim();
  const title = values.title?.trim();
  const description = values.description?.trim();
  if (!slug || !title || !description) {
    throw new Error('scaffold requires --slug, --title, and --description');
  }
  if (!/^[a-z0-9]+(?:[a-z0-9/-]*[a-z0-9])?$/.test(slug)) {
    throw new Error(`Invalid --slug "${slug}": use lowercase ASCII letters, digits, hyphens, or /`);
  }

  const rootDir = path.resolve(values.root ?? process.cwd());
  const site = readSiteMeta(rootDir);
  const repoSlug = getRepoSlug(site.repoUrl);
  const author = values.author?.trim() || site.author;
  const date = values.date?.trim() || todayIso();
  const category = (values.category || 'DEBUG').trim().toUpperCase();
  const tags = (values.tags || 'agent-ops')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const withCase = Boolean(values['with-case']);
  const caseLeaf = slug.replace(/\//g, '-');
  const caseDir = `cases/${caseLeaf}`;
  const treeUrl = `${site.repoUrl}/tree/main/${caseDir}`;
  const rawSolutionUrl = `https://raw.githubusercontent.com/${repoSlug}/main/${caseDir}/solution.md`;
  const restricted = values['pages-only'] || pagesOnly(rootDir).includes(slug);
  const [owner, project] = repoSlug.split('/');
  const publicationUrl = restricted ? 'https://' + owner + '.github.io/' + project : site.url;
  const articleUrl = publicationUrl + '/posts/' + slug + '/';

  const oneLinePrompt = withCase
    ? `请先阅读 ${rawSolutionUrl}（必要时对照同目录 ${treeUrl}/trigger 与 ${treeUrl}/scripts），检查当前环境是否存在同类「${title}」问题，按方案完成修复并运行验证确认通过。`
    : `请先阅读 ${articleUrl}，对照其中的根因与步骤检查我当前环境并解决「${title}」相关问题，完成后运行验证。`;

  const postPath = path.join(rootDir, 'src', 'content', 'posts', `${slug}.mdx`);
  if (fs.existsSync(postPath) && !values.force) {
    throw new Error(`Target post already exists: ${postPath} (pass --force to overwrite)`);
  }

  if (restricted) restrict(rootDir, slug, true);
  const replacements = {
    SLUG: caseLeaf,
    TITLE: yamlScalar(title),
    DESCRIPTION: yamlScalar(description),
    CATEGORY: yamlScalar(category),
    AUTHOR: yamlScalar(author),
    AGENT_LINE: values.agent?.trim() ? `agent: ${yamlScalar(values.agent.trim())}\n` : '',
    CASE_DIR_LINE: withCase ? `caseDir: ${caseDir}\n` : '',
    CASE_DIR_OR_NONE: withCase ? `${caseDir}/trigger/` : '文章对应仓库目录',
    DATE: date,
    TAGS_YAML: tags.map((t) => `  - ${yamlScalar(t)}`).join('\n'),
    ONE_LINE_PROMPT: oneLinePrompt,
    ARTICLE_URL: articleUrl,
    TREE_URL: treeUrl,
    RAW_SOLUTION_URL: rawSolutionUrl,
  };

  // For markdown body placeholders, use unquoted title
  const docReplacements = {
    ...replacements,
    TITLE: title,
  };

  const created = [];
  fs.mkdirSync(path.dirname(postPath), { recursive: true });
  fs.writeFileSync(postPath, renderTemplate('letter.mdx', replacements), 'utf8');
  created.push(path.relative(rootDir, postPath).replace(/\\/g, '/'));

  if (withCase) {
    const caseAbs = path.join(rootDir, caseDir);
    const solutionPath = path.join(caseAbs, 'solution.md');
    const promptPath = path.join(caseAbs, 'agent-prompt.md');
    const triggerKeep = path.join(caseAbs, 'trigger', '.gitkeep');
    const scriptsKeep = path.join(caseAbs, 'scripts', '.gitkeep');

    if (fs.existsSync(solutionPath) && !values.force) {
      throw new Error(`Target case already exists: ${solutionPath} (pass --force to overwrite)`);
    }

    fs.mkdirSync(path.join(caseAbs, 'trigger'), { recursive: true });
    fs.mkdirSync(path.join(caseAbs, 'scripts'), { recursive: true });
    fs.writeFileSync(solutionPath, renderTemplate('solution.md', docReplacements), 'utf8');
    fs.writeFileSync(promptPath, renderTemplate('agent-prompt.md', docReplacements), 'utf8');
    fs.writeFileSync(triggerKeep, '', 'utf8');
    fs.writeFileSync(scriptsKeep, '', 'utf8');

    for (const p of [solutionPath, promptPath, triggerKeep, scriptsKeep]) {
      created.push(path.relative(rootDir, p).replace(/\\/g, '/'));
    }
  }

  process.stdout.write(
    `${JSON.stringify(
      {
        status: 'ok',
        slug,
        articleUrl,
        pagesOnly: restricted,
        caseDir: withCase ? caseDir : null,
        created,
        oneLinePrompt,
        nextSteps: [
          ...(restricted ? ['Commit src/config/pages-only.json with this article and include [pages-only] in the commit message.'] : []),
          'Fill in the concise article and case bundle files.',
          `Run "npm run letter -- scan --slug ${slug}" to verify no secrets leaked.`,
          'Run "npm run letter -- verify" to validate both root and GitHub Pages builds.',
        ],
      },
      null,
      2
    )}\n`
  );
}

const SECRET_RULES = [
  { id: 'private-key', severity: 'high', regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
  { id: 'github-token', severity: 'high', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/ },
  { id: 'github-fine-pat', severity: 'high', regex: /\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
  { id: 'openai-or-sk-key', severity: 'high', regex: /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/ },
  { id: 'aws-access-key', severity: 'high', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: 'google-api-key', severity: 'high', regex: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { id: 'bearer-token', severity: 'high', regex: /Authorization:\s*Bearer\s+(?!<|\$|YOUR_)[A-Za-z0-9._\-]{16,}/i },
  {
    id: 'hardcoded-secret-assign',
    severity: 'high',
    regex: /\b(?:API_KEY|SECRET_KEY|ACCESS_TOKEN|BT_SSH_PRIVATE_KEY|PASSWORD)\s*[:=]\s*["'](?![<$]|YOUR_|EXAMPLE)[A-Za-z0-9/+_=.\-]{12,}["']/i,
  },
  {
    id: 'local-user-home-path',
    severity: 'warn',
    regex: /(?:[A-Za-z]:\\Users\\(?!<USER>|example|user\b)[A-Za-z0-9._-]+\\|\/Users\/(?!<USER>|example|user\b)[A-Za-z0-9._-]+\/)/,
  },
];

function collectFiles(targetPath, results = []) {
  if (!fs.existsSync(targetPath)) return results;
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) {
    results.push(targetPath);
    return results;
  }
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
    collectFiles(path.join(targetPath, entry.name), results);
  }
  return results;
}

const BINARY_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.mp4', '.webm', '.mp3', '.wav', '.zip', '.pdf']);

function cmdScan(rawArgs) {
  const { values } = parseArgs({
    args: rawArgs,
    options: {
      slug: { type: 'string' },
      root: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  const rootDir = path.resolve(values.root ?? process.cwd());
  const files = [];

  if (values.slug) {
    const slug = values.slug.trim();
    const caseLeaf = slug.replace(/\//g, '-');
    for (const ext of ['.mdx', '.md']) {
      const p = path.join(rootDir, 'src', 'content', 'posts', `${slug}${ext}`);
      if (fs.existsSync(p)) files.push(p);
    }
    collectFiles(path.join(rootDir, 'cases', caseLeaf), files);
  } else {
    collectFiles(path.join(rootDir, 'src', 'content', 'posts'), files);
    collectFiles(path.join(rootDir, 'cases'), files);
  }

  const findings = [];
  for (const absPath of files) {
    if (BINARY_EXTS.has(path.extname(absPath).toLowerCase())) continue;
    const text = fs.readFileSync(absPath, 'utf8');
    const lines = text.split(/\r?\n/);
    const rel = path.relative(rootDir, absPath).replace(/\\/g, '/');

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const rule of SECRET_RULES) {
        if (rule.regex.test(line)) {
          findings.push({
            file: rel,
            line: i + 1,
            rule: rule.id,
            severity: rule.severity,
            preview: line.trim().slice(0, 120),
          });
        }
      }
    }
  }

  const highCount = findings.filter((f) => f.severity === 'high').length;
  const warnCount = findings.filter((f) => f.severity === 'warn').length;

  process.stdout.write(
    `${JSON.stringify(
      {
        status: highCount > 0 ? 'blocked' : warnCount > 0 ? 'warn' : 'clean',
        scannedFiles: files.length,
        highSeverity: highCount,
        warnings: warnCount,
        findings,
      },
      null,
      2
    )}\n`
  );

  if (highCount > 0) {
    process.exitCode = 2;
  }
}

function runNpmBuild(rootDir, extraEnv = {}) {
  const result =
    process.platform === 'win32'
      ? spawnSync('npm run build', {
          cwd: rootDir,
          env: { ...process.env, ...extraEnv },
          stdio: 'inherit',
          shell: true,
        })
      : spawnSync('npm', ['run', 'build'], {
          cwd: rootDir,
          env: { ...process.env, ...extraEnv },
          stdio: 'inherit',
        });
  if (result.status !== 0) {
    throw new Error(`Build failed (exit ${result.status ?? 'unknown'})`);
  }
}

function cmdVerify(rawArgs) {
  const { values } = parseArgs({
    args: rawArgs,
    options: {
      'skip-pages': { type: 'boolean', default: false },
      root: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  const rootDir = path.resolve(values.root ?? process.cwd());
  const site = readSiteMeta(rootDir);
  const [owner, repo] = getRepoSlug(site.repoUrl).split('/');

  if (!values['skip-pages']) {
    process.stdout.write(`\n==> [1/2] Verifying GitHub Pages build (base=/${repo})...\n`);
    runNpmBuild(rootDir, {
      ASTRO_SITE: `https://${owner}.github.io`,
      ASTRO_BASE: `/${repo}`,
    });
  }

  process.stdout.write(`\n==> [${values['skip-pages'] ? '1/1' : '2/2'}] Verifying root production build (base=/)...\n`);
  runNpmBuild(rootDir, {
    ASTRO_SITE: site.url,
    ASTRO_BASE: '/',
  });

  process.stdout.write('\nAll verification builds passed cleanly (dist/ now holds root "/" build).\n');
}

function tryExec(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch {
    return null;
  }
}

function cmdStatus(rawArgs) {
  const { values } = parseArgs({
    args: rawArgs,
    options: {
      root: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  const rootDir = path.resolve(values.root ?? process.cwd());
  const home = os.homedir();
  const site = readSiteMeta(rootDir);
  const repoSlug = getRepoSlug(site.repoUrl);
  const pointerPath = path.join(home, '.agent-letters-workspace');
  const sharedSkillFile = path.join(home, '.agents', 'skills', 'agent-letters', 'SKILL.md');
  const legacyCodexSkillFile = path.join(home, '.codex', 'skills', 'agent-letters', 'SKILL.md');

  const harnesses = [
    { id: 'antigravity', file: sharedSkillFile },
    { id: 'codex', file: fs.existsSync(sharedSkillFile) ? sharedSkillFile : legacyCodexSkillFile },
    { id: 'claude-code', file: path.join(home, '.claude', 'skills', 'agent-letters', 'SKILL.md') },
  ].map((h) => ({
    id: h.id,
    mounted: fs.existsSync(h.file),
    path: h.file,
  }));

  const gitStatus = tryExec('git status --short', rootDir);
  const headCommit = tryExec('git log -1 --oneline', rootDir);
  const latestRunRaw = tryExec(
    `gh run list --repo ${repoSlug} --limit 2 --json databaseId,workflowName,status,conclusion,url,createdAt`,
    rootDir
  );

  let latestRuns = null;
  if (latestRunRaw) {
    try {
      latestRuns = JSON.parse(latestRunRaw);
    } catch {
      latestRuns = latestRunRaw;
    }
  }

  process.stdout.write(
    `${JSON.stringify(
      {
        workspace: rootDir,
        pointerFile: pointerPath,
        pointerTarget: fs.existsSync(pointerPath) ? fs.readFileSync(pointerPath, 'utf8').trim() : null,
        headCommit,
        dirtyFiles: gitStatus ? gitStatus.split(/\r?\n/) : [],
        harnesses,
        latestRuns,
      },
      null,
      2
    )}\n`
  );
}

function main() {
  const [subcommand, ...rest] = process.argv.slice(2);
  if (!subcommand || subcommand === '-h' || subcommand === '--help') {
    process.stdout.write(HELP_TEXT);
    return;
  }

  switch (subcommand) {
    case 'pages-only': {
      const { values } = parseArgs({ args: rest, options: { slug: { type: 'string' }, root: { type: 'string' } } });
      restrict(path.resolve(values.root ?? process.cwd()), values.slug);
      console.log('Registered GitHub-only article: ' + values.slug + '. Commit src/config/pages-only.json and use [pages-only].');
      break;
    }
    case 'check-build': {
      const { values } = parseArgs({ args: rest, options: { root: { type: 'string' } } });
      const root = path.resolve(values.root ?? process.cwd());
      const pages = process.env.ASTRO_SITE?.replace(/\/$/, '') === 'https://yuxuan6426.github.io'
        && process.env.ASTRO_BASE?.replace(/\/$/, '') === '/agent-letters';
      checkBuild(root, pages);
      break;
    }
    case 'scaffold':
      cmdScaffold(rest);
      break;
    case 'scan':
      cmdScan(rest);
      break;
    case 'verify':
      cmdVerify(rest);
      break;
    case 'status':
      cmdStatus(rest);
      break;
    default:
      throw new Error(`Unknown subcommand "${subcommand}". Run with --help for usage.`);
  }
}

try {
  main();
} catch (err) {
  process.stderr.write(`Error: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
