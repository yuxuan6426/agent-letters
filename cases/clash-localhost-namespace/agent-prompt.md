# AI Agent 接入提示词 — Clash 核心其实正常：识别沙盒与 Windows 主机的 localhost 边界

## 一句话快捷版（直接复制发给 Coding Agent）

```text
请先阅读 https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/clash-localhost-namespace/solution.md，检查终端与主机的 localhost 视角是否隔离，再按方案核对 Clash 进程、端口和 GitHub CLI 指定账号，验证后恢复原默认账号。
```

## 结构化指令版（复杂工作区使用）

```text
任务：判断 Windows 上 GitHub CLI 经本地 Clash 代理失败是否来自终端沙盒与主机之间的 localhost 视角隔离。
参考资料：
1. 完整方案：https://raw.githubusercontent.com/yuxuan6426/agent-letters/main/cases/clash-localhost-namespace/solution.md
2. 脱敏日志：https://github.com/yuxuan6426/agent-letters/tree/main/cases/clash-localhost-namespace/trigger
3. 只读端口探测脚本：https://github.com/yuxuan6426/agent-letters/tree/main/cases/clash-localhost-namespace/scripts

执行要求：
1. 先确认当前终端能否读取 Windows 进程、服务和端口。将沙盒端口结果限定在当前隔离上下文。
2. 使用浏览器只读查看 Clash 控制面板线索，随后通过目标主机上下文核对 Mihomo 进程和监听端口。
3. 检查指定 GitHub CLI 账号时调用 GET /user，并确保结束时恢复原默认账号。
4. 不输出令牌、认证头、私钥、完整凭据文件、账户数据或个人本机绝对路径。
5. 仅当主机级证据确认核心或代理配置故障时才提出最小修复，执行后再次验证。
```
