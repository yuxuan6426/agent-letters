# Clash 核心其实正常：识别沙盒与 Windows 主机的 localhost 边界 — 完整解决方案与复现文档

- **Slug**: `clash-localhost-namespace`
- **日期**: 2026-12-16
- **分类**: `DEBUG`
- **GitHub Pages 文章**: `https://yuxuan6426.github.io/agent-letters/posts/clash-localhost-namespace/`
- **GitHub 资料包**: `https://github.com/yuxuan6426/agent-letters/tree/main/cases/clash-localhost-namespace`
- **一句话提示词**: [agent-prompt.md](./agent-prompt.md)

## 1. 环境与触发条件

- 操作系统：Windows。
- 代理客户端：Clash Verge 2.6.0，内核为 Mihomo alpha。
- GitHub CLI 由本机 PowerShell 包装入口调用，系统代理地址为 `127.0.0.1:7897`。
- 触发条件：隔离终端向 GitHub API 发请求失败，同时在同一终端检查主机服务端口。
- 脱敏记录：见 `./trigger/host-diagnostics.log`。

## 2. 完整排查链路与根因证据

1. 普通终端对 `127.0.0.1:7897` 和 `127.0.0.1:9097` 的 TCP 检查都失败，GitHub CLI 报代理连接失败。
2. Chrome 中的 MetaCubeXD 显示控制器地址 `127.0.0.1:9097`，内核状态与流量指示器仍在更新。该页面提供了和终端结论冲突的线索。
3. 普通终端读取 `Win32_Process`、Windows 服务控制管理器及 `tasklist` 均受限。此上下文下 `localhost` 探测不足以代表 Windows 主机网络状态。
4. 在 Windows 主机级 PowerShell 只读查询进程、服务与 TCP 监听端口，得到 `clash-verge-service` 和 `verge-mihomo-alpha` 运行中，PID 用占位符记录，7897 与 9097 均绑定 `127.0.0.1`。
5. 根因是终端沙盒与 Windows 主机之间的 loopback 视角隔离，Clash 核心没有损坏。
6. 对目标 gh 账号进行验证时，初次 API 检查返回活动默认账号，不能证明目标账号无效。随后临时切换到目标账号，`GET /user` 返回匹配登录名。恢复默认账号后，再次确认其身份有效。

## 3. 分步修复方案

该案例的修复是纠正诊断上下文，不改 Clash 配置，不切系统代理，也不重启核心。

1. 从终端观察到的 API 错误和代理地址开始。
2. 在浏览器中只读核对 Clash 控制面板显示的本地控制器、内核和流量状态。
3. 若终端无法读取 Windows 进程或服务信息，将端口结论限定在该终端环境内。通过获准的主机级 PowerShell 环境读取 `Win32_Process`、`Win32_Service` 和 `Get-NetTCPConnection`。
4. 将两个上下文的结果对照。不要仅凭沙盒内的 loopback 测试重启主机服务。
5. GitHub CLI 账号验证分三步执行，并在 `finally` 中恢复默认账号：切换到目标账号、对 `GET /user` 做只读检查、恢复并复核默认账号。令牌和认证头始终由原生 `gh` 管理。

本次使用的账号核验结果为目标账号有效，默认账号也恢复且有效。案例触发日志中的账号名、PID、个人路径及日志细节均已替换为占位值。

## 4. 验证方法与预期输出

使用配套脚本从目标主机测试端口：

```powershell
.\scripts\Test-LocalTcpPorts.ps1 -Port 7897,9097
```

预期在 Windows 主机环境两项 `TcpConnected` 均为 `True`。若脚本在隔离容器或沙盒运行，结果只能说明该隔离环境无法连接目标端口。

用已配置的本机 GitHub CLI 包装入口查询 `GET /user`。预期 `.login` 与指定目标账号相同。结束时默认账号应恢复，且其单独身份检查成功。不要输出令牌、认证头或完整 `hosts.yml`。

脱敏终端记录见 `./trigger/host-diagnostics.log`。

## 5. 适用范围与回退方式

- 适用范围：Windows 桌面运行 Clash 服务、Codex 或其他工具通过隔离终端访问 localhost 的场景。
- 回退：没有修改 Clash 代理配置或核心进程，因此无需代理回退。若 gh 默认账号没有恢复，使用本机 GitHub CLI 包装入口切回原默认账号并再做一次只读身份验证。
- 发布边界：本案例本次只发布到 GitHub Pages。提交消息 `[pages-only]` 会使部署工作流跳过宝塔同步，域名站点不在本次发布范围内。
