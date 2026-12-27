import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

const registry = 'src/config/pages-only.json';
const valid = slug => typeof slug === 'string' && /^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(slug);
const file = (root, slug) => ['mdx','md'].map(ext =>
  path.join(root, 'src/content/posts', slug + '.' + ext)).find(p => fs.existsSync(p));

export function pagesOnly(root) {
  const items = JSON.parse(fs.readFileSync(path.join(root, registry), 'utf8'));
  if (!Array.isArray(items) || !items.every(valid) || new Set(items).size !== items.length)
    throw new Error('Invalid publication policy: ' + registry);
  return items;
}

// Register first. An interrupted scaffold must never leave an unrestricted article.
export function restrict(root, slug, creating = false) {
  if (!valid(slug)) throw new Error('Expected a post ID such as 2026/example-post');
  if (!creating && !file(root, slug)) throw new Error('Unknown article: ' + slug);
  const ids = pagesOnly(root);
  if (ids.includes(slug)) return;
  const name = path.join(root, registry);
  const tmp = name + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify([...ids, slug].sort(), null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(tmp, name);
}

export function checkBuild(root, pages, log = console.log) {
  const ids = pagesOnly(root);
  const dist = path.join(root, 'dist');
  for (const name of ['index.html','rss.xml','sitemap-index.xml','pagefind/pagefind-entry.json'])
    if (!fs.existsSync(path.join(dist, name))) throw new Error('Incomplete output: ' + name);
  if (pages) {
    for (const id of ids) {
      const src = file(root, id);
      if (!src) continue; // Keep reservations for old slugs after a rename.
      const front = fs.readFileSync(src, 'utf8').split(/^---\s*$/m)[1] || '';
      if (!/^draft:\s*true\s*(?:#.*)?$/m.test(front) &&
          !fs.existsSync(path.join(dist,'posts',id,'index.html')))
        throw new Error('Missing GitHub Pages article: ' + id);
    }
  } else {
    const needles = new Set();
    const homepage = fs.readFileSync(path.join(dist,'index.html'),'utf8');
    if (/<link\b[^>]*rel="canonical"[^>]*href="https:\/\/yuxuan6426\.github\.io\/agent-letters\//i.test(homepage) ||
        homepage.includes('href="/agent-letters/posts/'))
      throw new Error('Refusing to sync a GitHub Pages build to the standalone site');
    for (const id of ids) {
      needles.add('posts/' + id + '/');
      needles.add('posts/' + id + '.html');
      needles.add('cases/' + id.replaceAll('/', '-'));
      const src = file(root, id);
      if (src) {
        const front = fs.readFileSync(src,'utf8').split(/^---\s*$/m)[1] || '';
        const bundle = front.match(/^caseDir:\s*['"]?(cases\/[a-zA-Z0-9/_-]+)/m);
        if (bundle) needles.add(bundle[1]);
      }
    }
    for (const entry of fs.readdirSync(dist, { recursive: true, withFileTypes: true })) {
      const p = path.join(entry.parentPath, entry.name);
      const rel = path.relative(dist,p).split(path.sep).join('/');
      if (entry.isSymbolicLink()) throw new Error('Refusing symlink in dist: ' + rel);
      if (!entry.isFile()) continue;
      let text = rel;
      if (/\.(html|xml|json|js|css|txt|mdx?|pf_fragment|pf_meta)$/i.test(rel)) {
        const bytes = fs.readFileSync(p);
        const raw = bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes;
        text += '\n' + raw.toString('utf8');
      }
      for (const needle of needles)
        if (text.includes(needle)) throw new Error('GitHub-only reference in ' + rel + ': ' + needle);
    }
  }
  checkTypographyIntegrity(dist);
  log('Publication check passed (' + (pages ? 'GitHub Pages' : 'standalone') + '): ' + ids.length + ' restricted IDs');
}

function checkTypographyIntegrity(dist) {
  let bundledCss = '';
  const htmlFiles = [];
  for (const entry of fs.readdirSync(dist, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const p = path.join(entry.parentPath, entry.name);
    const rel = path.relative(dist, p).split(path.sep).join('/');
    if (rel.endsWith('.css')) bundledCss += '\n' + fs.readFileSync(p, 'utf8');
    else if (rel.endsWith('.html')) htmlFiles.push({ rel, text: fs.readFileSync(p, 'utf8') });
  }

  let usesLegacyBase = false;
  let usesPrefixedBase = false;
  let usesStrut = false;
  let hasKatexHtml = false;

  for (const { rel, text } of htmlFiles) {
    if (text.includes('class="katex-html"')) {
      hasKatexHtml = true;
      if (/<span class="base"/.test(text)) usesLegacyBase = true;
      if (/<span class="katex-base"/.test(text)) usesPrefixedBase = true;
      if (/<span class="strut"/.test(text)) usesStrut = true;
    }

    if (rel.startsWith('posts/') && text.includes('<table')) {
      const stripped = text.replace(/<div class="table-scroll"[^>]*>\s*<table\b/g, '<div class="table-scroll-ok">');
      if (/<table\b/i.test(stripped)) {
        throw new Error('Unwrapped <table> without .table-scroll container in ' + rel);
      }
    }
  }

  if (hasKatexHtml) {
    if (!bundledCss.includes('.katex-mathml')) {
      throw new Error('KaTeX HTML rendered but KaTeX stylesheet (.katex-mathml) is missing from dist CSS');
    }
    if (usesLegacyBase && !/\.katex\s+\.base\b/.test(bundledCss)) {
      throw new Error('KaTeX HTML/CSS mismatch: HTML emits .base (katex 0.16) but CSS lacks ".katex .base" (likely katex 0.17+/0.19 CSS)');
    }
    if (usesPrefixedBase && !/\.katex\s+\.katex-base\b/.test(bundledCss)) {
      throw new Error('KaTeX HTML/CSS mismatch: HTML emits .katex-base but CSS lacks ".katex .katex-base"');
    }
    if (usesStrut && !/\.katex\s+\.strut\b/.test(bundledCss)) {
      throw new Error('KaTeX HTML/CSS mismatch: HTML emits .strut but CSS lacks ".katex .strut"');
    }
  }
}
