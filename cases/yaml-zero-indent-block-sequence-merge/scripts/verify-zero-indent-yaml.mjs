#!/usr/bin/env node
/**
 * Standalone zero-dependency verification script reproducing the YAML 1.2
 * 0-indented block sequence boundary bug and verifying the fixed implementation.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const fixturePath = join(__dirname, '..', 'trigger', 'zero-indent-runtime.yaml');
const sampleYaml = readFileSync(fixturePath, 'utf8');

function stripYamlScalar(raw) {
  let v = String(raw || '').trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    v = v.slice(1, -1);
  }
  return v;
}

function findListenersBlockBounds(lines) {
  const startIdx = lines.findIndex(l => /^listeners:\s*(#.*)?$/.test(l));
  if (startIdx < 0) return { startIdx: -1, endIdx: -1 };
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === '' || /^\s*#/.test(line)) continue;
    if (!/^\s/.test(line) && !/^-(?:\s|$)/.test(line)) {
      endIdx = i;
      break;
    }
  }
  return { startIdx, endIdx };
}

function parseListenersFromYaml(yamlText) {
  const lines = String(yamlText || '').split(/\r?\n/);
  const { startIdx, endIdx } = findListenersBlockBounds(lines);
  if (startIdx < 0) return [];
  const entries = [];
  let current = null;
  for (let i = startIdx + 1; i < endIdx; i += 1) {
    const line = lines[i];
    if (line.trim() === '' || /^\s*#/.test(line)) continue;
    const itemStart = line.match(/^\s*-\s+([A-Za-z0-9_-]+):\s*(.*)$/);
    if (itemStart) {
      if (current) entries.push(current);
      current = {};
      current[itemStart[1]] = stripYamlScalar(itemStart[2]);
      continue;
    }
    const kv = line.match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv && current) current[kv[1]] = stripYamlScalar(kv[2]);
  }
  if (current) entries.push(current);
  return entries.map(e => ({
    name: e.name || '',
    type: e.type || 'mixed',
    port: e.port ? Number(e.port) : null,
    listen: e.listen || '127.0.0.1',
    proxy: e.proxy || ''
  }));
}

function formatListenersBlock(listeners) {
  const lines = ['listeners:'];
  for (const item of listeners) {
    const escapedProxy = String(item.proxy || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    lines.push(`  - name: ${item.name}`);
    lines.push(`    type: ${item.type || 'mixed'}`);
    lines.push(`    port: ${Number(item.port)}`);
    lines.push(`    listen: ${item.listen || '127.0.0.1'}`);
    lines.push(`    proxy: "${escapedProxy}"`);
  }
  return lines.join('\n');
}

function upsertListenersInYaml(yamlText, newListeners) {
  const existing = parseListenersFromYaml(yamlText);
  const merged = [...existing];
  for (const next of newListeners) {
    const idx = merged.findIndex(e => (next.name && e.name === next.name) || (next.port && e.port === Number(next.port)));
    const normalized = {
      name: next.name,
      type: next.type || 'mixed',
      port: Number(next.port),
      listen: next.listen || '127.0.0.1',
      proxy: next.proxy
    };
    if (idx >= 0) merged[idx] = normalized;
    else merged.push(normalized);
  }
  const block = formatListenersBlock(merged);
  const lines = String(yamlText || '').split(/\r?\n/);
  const { startIdx, endIdx } = findListenersBlockBounds(lines);
  if (startIdx < 0) return `${String(yamlText || '').replace(/\s*$/, '')}\n\n${block}\n`;
  return `${[...lines.slice(0, startIdx), ...block.split('\n'), ...lines.slice(endIdx)].join('\n').replace(/\s*$/, '')}\n`;
}

// 1. Parse 0-indented trigger fixture
const parsed = parseListenersFromYaml(sampleYaml);
assert.equal(parsed.length, 2, 'Should parse both 0-indented listener entries');
assert.deepEqual(parsed.map(x => x.port), [7898, 7899]);

// 2. Upsert 3rd listener without losing existing entries or creating mixed indentation
const updated = upsertListenersInYaml(sampleYaml, [
  { name: 'my-cloud-slot4', type: 'mixed', port: 7900, listen: '127.0.0.1', proxy: 'Node-C' }
]);
const reparsed = parseListenersFromYaml(updated);
assert.equal(reparsed.length, 3);
assert.deepEqual(reparsed.map(x => x.port), [7898, 7899, 7900]);
assert.ok(updated.includes('\nproxies:\n- name: Node-A'), 'Following proxies: block must stay intact');
const listenersSlice = updated.slice(updated.indexOf('listeners:'), updated.indexOf('\nproxies:'));
assert.ok(!/\n- name:/.test(listenersSlice), 'Listeners block must have uniform indentation');

console.log(JSON.stringify({ ok: true, parsedPorts: reparsed.map(x => x.port), mixedIndentFound: false }, null, 2));
