# AI Agent 接入提示词 — {{TITLE}}

## 一句话快捷版（直接复制发给 Coding Agent）

```text
{{ONE_LINE_PROMPT}}
```

## 结构化指令版（复杂工作区使用）

```text
任务：按 Agent Letters 案例 {{SLUG}} 排查并解决「{{TITLE}}」同类问题。
参考资料：
1. 完整方案：{{RAW_SOLUTION_URL}}
2. 触发样本目录：{{TREE_URL}}/trigger
3. 可复用脚本目录：{{TREE_URL}}/scripts

执行要求：
1. 先检查当前工作区是否命中方案中的触发条件与根因，不要盲目覆盖无关文件。
2. 按方案实施最小完整修复；如复用 scripts/ 中脚本，先核对路径与参数。
3. 执行方案中的验证命令并汇报实测结果。
```
