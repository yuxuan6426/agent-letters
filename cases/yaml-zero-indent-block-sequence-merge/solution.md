# Solution: YAML 1.2 0-Indent Block Sequence Parsing & Dual-File Port Deduplication

## 1. Incident Summary

- **Affected Component**: Zero-dependency YAML `listeners:` section parser/updater (`domain/lib/clash-egress.mjs` in [yuxuan6426/compute-fleet](https://github.com/yuxuan6426/compute-fleet)).
- **Trigger**: Adding a new local listener port when the runtime YAML file (`clash-verge.yaml` / similar Go `yaml.v3` or Rust `serde_yaml` generated config) serializes sequence items directly under `listeners:` with **0 leading spaces** (`- name: ...`).
- **Observed Error**:
  ```text
  Hot-reload failed with HTTP 400: {"message":"yaml: line 2: did not find expected key"}
  ```
- **Secondary Impact**: Because existing listeners were parsed as `[]`, port allocation restarted from `basePort` (`7898`), overwriting an already active listener port in `Merge.yaml`.

## 2. Root Cause Analysis

In YAML 1.2 (Section 8.2.1), block sequence entries directly nested under a block mapping key are valid with **zero extra indentation**:

```yaml
listeners:
- name: provider-slot2
  type: mixed
  port: 7898
  listen: 127.0.0.1
  proxy: "Node-A"
proxies:
- name: Node-A
  type: vless
```

The previous boundary scanner terminated the `listeners:` section using:

```js
if (!/^\s/.test(line)) break;
```

1. On line `- name: provider-slot2`, column 0 is `-` (not whitespace), so `parseListenersFromYaml` broke immediately and returned `[]`.
2. `upsertListenersInYaml` stopped at the first `- name:` line and spliced a 2-space indented block (`  - name: provider-slot4`) directly above the existing 0-indent `- name: provider-slot2` entries, producing **invalid mixed-indentation YAML**.
3. `ensureClashEgress` evaluated `parseListenersFromYaml(runtimeText || mergeText)` instead of combining both files plus active slot `proxyUrl` loopback ports, allowing port reuse whenever `runtimeText` parsed empty.

## 3. Complete Fix

### 3.1 Unified `findListenersBlockBounds(lines)` Helper

Treat both indented lines (`/^\s/`) and 0-indented block sequence items (`/^-(?:\s|$)/`) as belonging to the active `listeners:` block; stop only at the next top-level mapping key:

```js
function findListenersBlockBounds(lines) {
  const startIdx = lines.findIndex(l => /^listeners:\s*(#.*)?$/.test(l));
  if (startIdx < 0) return { startIdx: -1, endIdx: -1 };
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === '' || /^\s*#/.test(line)) continue;
    // YAML 1.2 allows 0-indented block sequence items ("- name: ...") directly under a mapping key
    if (!/^\s/.test(line) && !/^-(?:\s|$)/.test(line)) {
      endIdx = i;
      break;
    }
  }
  return { startIdx, endIdx };
}
```

Use `findListenersBlockBounds(lines)` consistently in:
- `parseListenersFromYaml(yamlText)`
- `upsertListenersInYaml(yamlText, newListeners)`
- `removeListenersFromYaml(yamlText, opts)`

### 3.2 Dual-File & Active-Slot Port Deduplication

Combine listeners from both the template file and the runtime file, plus any loopback port already configured on active slots:

```js
const existingListeners = [
  ...parseListenersFromYaml(mergeText),
  ...parseListenersFromYaml(runtimeText)
];
const usedPorts = new Set(existingListeners.map(l => l.port).filter(Boolean));
for (const s of slots) {
  const p = parseLoopbackPort(s.proxyUrl);
  if (p) usedPorts.add(p);
}
const usedNodes = new Set(existingListeners.map(l => l.proxy).filter(Boolean));
```

## 4. Verification

1. Run the standalone reproduction and regression script in this bundle:
   ```bash
   node cases/yaml-zero-indent-block-sequence-merge/scripts/verify-zero-indent-yaml.mjs
   ```
2. In a `compute-fleet` installation (`v1.0.1+`), update in-place and run full acceptance tests:
   ```bash
   git pull --ff-only
   node asc.mjs pulse
   node asc.mjs audit
   ```
3. Confirm:
   - `parseListenersFromYaml` returns all 0-indented items (`[7898, 7899]`);
   - `upsertListenersInYaml` preserves existing entries, appends `7900` with uniform indentation, and leaves the following `proxies:` block untouched;
   - `removeListenersFromYaml` removes only the targeted listener while keeping sibling entries and `proxies:` intact;
   - Live hot-reload returns `HTTP 204` and `probe` reports `collisions: []`.
