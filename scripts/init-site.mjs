#!/usr/bin/env node
/**
 * Non-interactive site initialization helper for Agent Letters.
 * Designed for Coding Agents and humans to customize site metadata in one command.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const HELP_TEXT = `Usage:
  npm run init-site -- [options]

Options:
  --title <text>        Site title (updates src/config/site.ts)
  --subtitle <text>     Header subtitle (pass "" to leave blank)
  --tagline <text>      Homepage short description
  --description <text>  HTML meta and RSS description
  --author <text>       Default author name (updates site.ts and package.json)
  --url <https://...>   Production site URL (updates site.ts, package.json, lychee.toml)
  --repo <https://...>  GitHub repository URL (updates site.ts and package.json)
  --pkg-name <slug>     package.json "name" field (kebab-case)
  --lang <code>         HTML lang attribute (e.g. zh-CN, en)
  --clean-demo          Remove sample post and sample image
  --dry-run             Preview planned changes without writing files
  --root <dir>          Target project root (default: current working directory)
  -h, --help            Show this help message

Example:
  npm run init-site -- \\
    --title "My Dev Notes" \\
    --author "Alice" \\
    --url "https://notes.alice.dev" \\
    --repo "https://github.com/alice/my-dev-notes" \\
    --pkg-name "my-dev-notes" \\
    --clean-demo
`;

function validateHttpUrl(value, flagName) {
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    throw new Error(`Invalid URL for ${flagName}: ${value}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`${flagName} must use http:// or https://: ${value}`);
  }
  return value.replace(/\/+$/, '');
}

function replaceTsStringProp(source, key, nextValue) {
  const pattern = new RegExp(
    `(^\\s*${key}:)(?:\\s*\\n\\s*|\\s+)(?:'(?:\\\\.|[^'\\\\])*'|"(?:\\\\.|[^"\\\\])*")(,)`,
    'm'
  );
  if (!pattern.test(source)) {
    throw new Error(`Could not locate string property "${key}" in src/config/site.ts`);
  }
  return source.replace(pattern, `$1 ${JSON.stringify(nextValue)}$2`);
}

function updateLycheeExclude(source, urlStr) {
  const { protocol, hostname } = new URL(urlStr);
  const escapedHost = hostname.replace(/\./g, '\\.');
  const newRule = `^${protocol}//${escapedHost}`;
  const existingHttpRule = /"\^https?:\/\/(?!localhost|127\\\.0\\\.0\\\.1)[^"]+"/;
  if (existingHttpRule.test(source)) {
    return source.replace(existingHttpRule, JSON.stringify(newRule));
  }
  return source.replace(
    /exclude\s*=\s*\[/,
    `exclude = [\n  ${JSON.stringify(newRule)},`
  );
}

function main() {
  const { values } = parseArgs({
    options: {
      title: { type: 'string' },
      subtitle: { type: 'string' },
      tagline: { type: 'string' },
      description: { type: 'string' },
      author: { type: 'string' },
      url: { type: 'string' },
      repo: { type: 'string' },
      'pkg-name': { type: 'string' },
      lang: { type: 'string' },
      'clean-demo': { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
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
  const dryRun = Boolean(values['dry-run']);

  const siteUrl = values.url ? validateHttpUrl(values.url, '--url') : undefined;
  const repoUrl = values.repo ? validateHttpUrl(values.repo, '--repo') : undefined;

  const siteFieldUpdates = {
    ...(values.title !== undefined ? { title: values.title } : {}),
    ...(values.subtitle !== undefined ? { subtitle: values.subtitle } : {}),
    ...(values.tagline !== undefined ? { tagline: values.tagline } : {}),
    ...(values.description !== undefined ? { description: values.description } : {}),
    ...(values.author !== undefined ? { author: values.author } : {}),
    ...(siteUrl !== undefined ? { url: siteUrl } : {}),
    ...(repoUrl !== undefined ? { repoUrl } : {}),
    ...(values.lang !== undefined ? { lang: values.lang } : {}),
  };

  const hasAnyAction =
    Object.keys(siteFieldUpdates).length > 0 ||
    values['pkg-name'] !== undefined ||
    values['clean-demo'];

  if (!hasAnyAction) {
    process.stdout.write(HELP_TEXT);
    process.exitCode = 1;
    return;
  }

  const changes = [];

  // 1. Update src/config/site.ts
  if (Object.keys(siteFieldUpdates).length > 0) {
    const sitePath = path.join(rootDir, 'src', 'config', 'site.ts');
    let content = fs.readFileSync(sitePath, 'utf8');
    for (const [key, val] of Object.entries(siteFieldUpdates)) {
      content = replaceTsStringProp(content, key, val);
    }
    if (!dryRun) {
      fs.writeFileSync(sitePath, content, 'utf8');
    }
    changes.push({
      file: 'src/config/site.ts',
      action: 'update',
      fields: Object.keys(siteFieldUpdates),
    });
  }

  // 2. Update package.json
  const pkgUpdates = [];
  const pkgPath = path.join(rootDir, 'package.json');
  if (
    fs.existsSync(pkgPath) &&
    (values['pkg-name'] !== undefined ||
      values.author !== undefined ||
      siteUrl !== undefined ||
      repoUrl !== undefined)
  ) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    if (values['pkg-name'] !== undefined) {
      pkg.name = values['pkg-name'];
      pkgUpdates.push('name');
    }
    if (values.author !== undefined) {
      pkg.author = values.author;
      pkgUpdates.push('author');
    }
    if (siteUrl !== undefined) {
      pkg.homepage = siteUrl;
      pkgUpdates.push('homepage');
    }
    if (repoUrl !== undefined) {
      pkg.repository = {
        type: 'git',
        url: repoUrl.endsWith('.git') ? repoUrl : `${repoUrl}.git`,
      };
      pkgUpdates.push('repository');
    }
    if (!dryRun) {
      fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
    }
    changes.push({ file: 'package.json', action: 'update', fields: pkgUpdates });
  }

  // 3. Update lychee.toml domain exclude rule when --url changes
  const lycheePath = path.join(rootDir, 'lychee.toml');
  if (siteUrl !== undefined && fs.existsSync(lycheePath)) {
    const original = fs.readFileSync(lycheePath, 'utf8');
    const updated = updateLycheeExclude(original, siteUrl);
    if (updated !== original) {
      if (!dryRun) {
        fs.writeFileSync(lycheePath, updated, 'utf8');
      }
      changes.push({ file: 'lychee.toml', action: 'update', fields: ['exclude'] });
    }
  }

  // 4. Optional --clean-demo
  if (values['clean-demo']) {
    const demoTargets = [
      path.join('src', 'content', 'posts', 'inaugural-specimen.mdx'),
      path.join('src', 'assets', 'images', 'agent-letters-plate.png'),
    ];
    for (const rel of demoTargets) {
      const abs = path.join(rootDir, rel);
      if (fs.existsSync(abs)) {
        if (!dryRun) {
          fs.unlinkSync(abs);
        }
        changes.push({ file: rel.replace(/\\/g, '/'), action: 'delete' });
      }
    }
  }

  const summary = {
    mode: dryRun ? 'dry-run' : 'applied',
    root: rootDir,
    changes,
    nextStep: 'Run "npm run build" to verify types, static output, and Pagefind search index.',
  };

  process.stdout.write(`${JSON.stringify(summary, null, 2)}\n`);
}

try {
  main();
} catch (err) {
  process.stderr.write(`Error: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
