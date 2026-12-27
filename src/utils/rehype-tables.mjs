/**
 * Rehype plugin: wrap every Markdown/MDX <table> inside a scrollable `.table-scroll`
 * container and annotate each tbody <td> with `data-label` extracted from <thead><th>`,
 * enabling zero-overflow horizontal scroll on medium viewports and accessible vertical
 * record cards on narrow (<640px) screens without editing any article prose.
 */

function extractText(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value || '';
  if (Array.isArray(node.children)) {
    return node.children.map(extractText).join('');
  }
  return '';
}

function normalizeLabel(raw) {
  return raw.replace(/\s+/g, ' ').trim();
}

function getElementsByTag(node, tagName) {
  if (!node || !Array.isArray(node.children)) return [];
  return node.children.filter((c) => c && c.type === 'element' && c.tagName === tagName);
}

function hasClass(node, cls) {
  const cn = node?.properties?.className;
  if (Array.isArray(cn)) return cn.includes(cls);
  if (typeof cn === 'string') return cn.split(/\s+/).includes(cls);
  return false;
}

function enhanceTable(tableNode) {
  const props = (tableNode.properties = tableNode.properties || {});
  const theads = getElementsByTag(tableNode, 'thead');
  const tbodies = getElementsByTag(tableNode, 'tbody');

  const headers = [];
  if (theads.length > 0) {
    const headerRows = getElementsByTag(theads[0], 'tr');
    if (headerRows.length > 0) {
      for (const cell of headerRows[0].children || []) {
        if (cell && cell.type === 'element' && (cell.tagName === 'th' || cell.tagName === 'td')) {
          headers.push(normalizeLabel(extractText(cell)));
        }
      }
    }
  }

  let maxCols = headers.length;
  const rows = [];
  if (tbodies.length > 0) {
    for (const tb of tbodies) {
      rows.push(...getElementsByTag(tb, 'tr'));
    }
  } else {
    const directRows = getElementsByTag(tableNode, 'tr');
    rows.push(...(headers.length > 0 ? directRows.slice(1) : directRows));
  }

  for (const row of rows) {
    const cells = (row.children || []).filter(
      (c) => c && c.type === 'element' && (c.tagName === 'td' || c.tagName === 'th')
    );
    if (cells.length > maxCols) maxCols = cells.length;
    if (headers.length > 0) {
      cells.forEach((cell, idx) => {
        const label = headers[idx];
        if (label) {
          cell.properties = cell.properties || {};
          if (!cell.properties['data-label']) {
            cell.properties['data-label'] = label;
          }
        }
      });
    }
  }

  const hasHead = headers.length > 0 && headers.some(Boolean);
  const isWide = maxCols >= 5;
  props['data-has-head'] = hasHead ? 'true' : 'false';
  props['data-cols'] = String(maxCols);
  if (isWide) props['data-wide'] = 'true';

  return {
    type: 'element',
    tagName: 'div',
    properties: {
      className: ['table-scroll'],
      tabIndex: 0,
      role: 'region',
      'aria-label': '数据表',
      'data-cols': String(maxCols),
      ...(isWide ? { 'data-wide': 'true' } : {}),
    },
    children: [tableNode],
  };
}

function walk(node) {
  if (!node || !Array.isArray(node.children)) return;
  const alreadyWrapped = node.type === 'element' && hasClass(node, 'table-scroll');
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (!child || child.type !== 'element') continue;
    if (child.tagName === 'table' && !alreadyWrapped) {
      node.children[i] = enhanceTable(child);
    } else {
      walk(child);
    }
  }
}

export default function rehypeResponsiveTables() {
  return (tree) => {
    walk(tree);
  };
}
