# AI Agent Prompt — YAML 0-Indent Block Sequence Fix & In-Place Upgrade

## One-Sentence Prompt (Audit & Fix Any Repo)

```text
请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/yaml-zero-indent-block-sequence-merge/solution.md（必要时对照同目录 trigger/zero-indent-runtime.yaml 与 scripts/verify-zero-indent-yaml.mjs），检查当前项目中手写 YAML 区块解析器是否存在遇到 0 缩进序列项（- key:）提前截断或混合缩进的问题，按方案修复并运行回归验证。
```

## One-Sentence Prompt (Compute Fleet In-Place Upgrade, No Reinstall)

```text
请帮我原地更新本机已安装的 Compute Fleet 套件（严禁卸载重装，保留 data/、.env 与 .local/ 本地配置）：先定位已有套件目录（如 D:\ASC\suites\compute-fleet 或 ~/ASC/suites/compute-fleet），执行 git pull --ff-only 拉取 https://github.com/yuxuan6426/compute-fleet.git 最新提交，再依次运行 node asc.mjs pulse 与 node asc.mjs audit 复核宿主绑定与全部验收测试。
```

## Detailed English Prompt

```text
Read https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/yaml-zero-indent-block-sequence-merge/solution.md and inspect trigger/zero-indent-runtime.yaml. Audit any zero-dependency YAML section parser/updater in this codebase to ensure 0-indented YAML 1.2 block sequence items ("- name: ...") directly under a mapping key are treated as part of the block (never triggering mixed-indentation splices or port overwrites), merge occupied ports across both template and runtime YAML files, and run regression tests to confirm zero mixed-indent output.
```
