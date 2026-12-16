# 给 AI Agent 的接入提示词

## 一句话快捷版

请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/web-desktop-unified-mcp-toolchain/solution.md（必要时对照同目录 https://github.com/yuxuan6426/agent-letters/tree/main/cases/web-desktop-unified-mcp-toolchain/scripts），检查当前项目是否存在「Web 端与 Electron 桌面端能力割裂、OpenAI 兼容模型缺少受限工作区/数据源 MCP 工具、或前端工作态文案与工具链展示不够专业」的问题，按方案完成改造并运行类型检查、MCP 安全围栏测试与浏览器端到端验收。

## 分步执行版

1. 阅读 `solution.md` 的四层落地设计：内置受限 stdio MCP 桥接层、零依赖外部数据源 OAuth/API 客户端、双形态 Web 启动器、以及运行中自动展开 / 完成后自动收起的专业工具链 UI。
2. 核查当前仓库是否满足四道安全防线（`realpathSync` 路径锁定、`.env`/凭据黑名单、命令凭据拦截、输出动态脱敏）以及内置可选 MCP 的首轮同步挂载等待逻辑。
3. 执行全量 TypeScript 类型检查与前端构建，并用同目录 `scripts/smoke_stdio_mcp.py` 校验安全拦截与正常工具调用。
4. 在浏览器中实测设置页连通按钮、运行期展开工具链、完成期收起摘要与回执预览，确认控制台 0 报错且全站无英文残留或休闲文案。
