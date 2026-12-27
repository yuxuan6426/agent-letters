#!/usr/bin/env node
/**
 * Mount thin (<= 14-line) forwarding SKILL.md entries for agent-letters
 * for Antigravity and Codex (~/.agents/skills) and Claude Code (~/.claude/skills),
 * and write the ~/.agent-letters-workspace pointer file.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';

const HELP_TEXT = `Usage:
  npm run mount-skill -- [options]

Options:
  --root <dir>             Agent Letters workspace root (default: current working directory)
  --antigravity-dir <dir>  Override shared Antigravity/Codex skills root (~/.agents/skills)
  --codex-dir <dir>        Also mount into an explicitly requested Codex skills root
  --claude-dir <dir>       Override Claude Code skills root (~/.claude/skills)
  --pointer <file>         Override pointer file (~/.agent-letters-workspace)
  --dry-run                Preview files without writing
  -h, --help               Show this help message
`;

function toPosixPath(p) {
  return path.resolve(p).replace(/\\/g, '/');
}

function buildThinForwarder(workspacePosix) {
  return `---
name: agent-letters
description: "Turn a solved engineering problem, agent collaboration note, or idea into a concise Agent Letters article with a reusable GitHub case bundle (solution.md, sanitized trigger files, scripts, and a one-sentence AI Agent prompt), then verify, commit, and push to trigger GitHub Pages / Baota deployment."
license: MIT
---

# Agent Letters Publisher

1. Resolve workspace \`<WORKSPACE>\` (\`--workspace\` -> \`AGENT_LETTERS_WORKSPACE\` -> \`~/.agent-letters-workspace\` -> \`${workspacePosix}\`).
2. Read \`<WORKSPACE>/skills/agent-letters/SKILL.md\`, \`<WORKSPACE>/AGENTS.md\`, and \`<WORKSPACE>/skills/agent-letters/references/workflow.md\` before acting.
3. Run \`npm run letter -- scaffold|scan|verify|status\` inside \`<WORKSPACE>\` for deterministic drafting, secret scanning, and dual-target build checks.
`;
}

function main() {
  const { values } = parseArgs({
    options: {
      root: { type: 'string' },
      'antigravity-dir': { type: 'string' },
      'codex-dir': { type: 'string' },
      'claude-dir': { type: 'string' },
      pointer: { type: 'string' },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
    strict: true,
    allowPositionals: false,
  });

  if (values.help) {
    process.stdout.write(HELP_TEXT);
    return;
  }

  const home = os.homedir();
  const rootDir = path.resolve(values.root ?? process.cwd());
  const workspacePosix = toPosixPath(rootDir);
  const dryRun = Boolean(values['dry-run']);

  const authSkill = path.join(rootDir, 'skills', 'agent-letters', 'SKILL.md');
  if (!fs.existsSync(authSkill)) {
    throw new Error(`Authoritative skill not found: ${authSkill}`);
  }

  const pointerPath = path.resolve(values.pointer ?? path.join(home, '.agent-letters-workspace'));
  const targets = [
    {
      harness: 'antigravity',
      skillFile: path.join(
        path.resolve(values['antigravity-dir'] ?? path.join(home, '.agents', 'skills')),
        'agent-letters',
        'SKILL.md'
      ),
    },
    {
      harness: 'claude-code',
      skillFile: path.join(
        path.resolve(values['claude-dir'] ?? path.join(home, '.claude', 'skills')),
        'agent-letters',
        'SKILL.md'
      ),
    },
  ];
  if (values['codex-dir']) {
    const skillFile = path.resolve(values['codex-dir'], 'agent-letters', 'SKILL.md');
    if (!targets.some((target) => target.skillFile === skillFile)) {
      targets.push({ harness: 'codex', skillFile });
    }
  }

  const thinContent = buildThinForwarder(workspacePosix);
  const lineCount = thinContent.trimEnd().split('\n').length;
  if (lineCount > 14) {
    throw new Error(`Thin forwarder exceeded 14-line budget (${lineCount} lines)`);
  }

  if (!dryRun) {
    fs.writeFileSync(pointerPath, `${workspacePosix}\n`, 'utf8');
    for (const target of targets) {
      fs.mkdirSync(path.dirname(target.skillFile), { recursive: true });
      fs.writeFileSync(target.skillFile, thinContent, 'utf8');
    }
  }

  process.stdout.write(
    `${JSON.stringify(
      {
        mode: dryRun ? 'dry-run' : 'mounted',
        workspace: workspacePosix,
        pointerFile: pointerPath,
        thinLineCount: lineCount,
        mounted: targets,
      },
      null,
      2
    )}\n`
  );
}

try {
  main();
} catch (err) {
  process.stderr.write(`Error: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
