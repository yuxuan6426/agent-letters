# 让自托管 Web 端与桌面客户端能力完全对齐：完整工程方案与验收指南

> 适用对象：基于 Electron + 本地 HTTP 服务的多智能体工作台（支持 OpenAI 兼容国产/本地模型），希望零门槛提供与桌面安装版体验 100% 一致的本地 Web 版与局域网/公网反代体验链路。

---

## 1. 背景与四大核心痛点

| 编号 | 现象 | 真正根因 |
|---|---|---|
| P1 | Web 端发消息直接报错 `Only the desktop app on this computer can let a bot use it.`；切 `computer: off` 后模型无法读文件或跑脚本 | `computer: local` 强依赖 Electron 私有桌面控制端口；OpenAI Chat Completions 驱动默认不自带本地文件系统与命令执行工具 |
| P2 | 用户在设置页保存了有效 OAuth/API 密钥，对话测试却返回 `HTTP 401 令牌已过期` | 缺乏专用只读工具，模型手写 Python 探测代码时误传 `auto_login=False`，跳过了 OAuth `openId -> access_token` 换令牌流程 |
| P3 | 新增内置 stdio MCP 后，偶发首轮对话看不到工具，或保存新密钥后要重启服务才生效 | 可选内置 MCP 未加入 `mountChatTools` 的首轮同步等待集合；MCP 子进程只读启动期静态 `process.env` 而未实时读运行时凭据文件 |
| P4 | 工作态展示「烹饪中… / 正在琢磨 / 正在四处查找」，原生 `<select>` 出现双箭头，收件箱与上下文浮层残留英文 | 上游休闲文案未做领域工具语义映射；简洁模式默认折叠运行卡片且隐藏完成态工具记录；缺少 `appearance: none` + `::picker-icon` 覆盖与完整 i18n 词条 |

---

## 2. 架构设计：四层统一落地

### 2.1 内置受限 stdio MCP 服务（Web 与 Electron 100% 同源）

创建独立的零依赖 stdio JSON-RPC 2.0 MCP 服务（如 `app/server/workspace-mcp.ts`），并在桌面打包脚本（`bundle-server.mjs`）的 `ENTRY_POINTS` 中同步登记，保证源码直跑与 Electron 打包产物调用完全一致的协议与工具集：

- **工作区工具**：`workspace_info`、`list_dir`、`read_file`、`write_file`、`search_files`
- **确定性脚本与命令**：`run_skill`（白名单技能脚本映射 + 自动定位 `.venv` / Conda / 系统真实 Python，跳过 WindowsApps 占位符）、`run_command`
- **原生数据源只读工具**：如 `tianyan_cloud`、`tushare_data`（直连 HTTPS，无需 Python SDK 也能完成连通验真与数据查询）

#### 必须硬编码的四道安全防线（免审批前提）
1. **目录与符号链接锁定**：目标路径（及写入时的最近已存在父目录）必须通过 `realpathSync()` 校验落在 `workspaceRoot` 之内；独立安装无源码目录时自动创建并使用 `~/Documents/<WorkspaceName>`。
2. **敏感文件黑名单**：文件读写、目录列举与搜索均跳过/拒绝 `.env`、`.env.*`（`.env.example` 除外）、`*.key`、`*.pem`、`*.pfx`、`*.p12`、`credentials.*`、`*-credentials.json`、`.runtime/` 与 `.git/`。
3. **命令行凭据拦截**：`run_command` 执行前正则拦截对 `.env` 及凭据 JSON 的直接访问。
4. **输出动态脱敏**：从环境变量与运行时凭据文件动态收集全部密钥值，替换子进程 stdout/stderr 中的明文为 `[REDACTED]`，同时兜底屏蔽 `sk-*` 与 `ghp_*`/`gho_*` 模式。

#### 修复内置 MCP 首轮竞态与免审批配置
在驱动层 `mountChatTools`（`chat-mcp-tools.ts`）中完成三处改动：
1. 将内置服务名加入 `OPTIONAL_BUILT_INS`（防止极端异常拖垮对话）；
2. **关键**：在 `waited(index)` 中显式包含 `descriptor === integrations?.qfWorkspace`，确保首轮发送给模型前一定完成 `initialize` 与 `tools/list` 握手；
3. 在 `viewOf` 审批判断中对内置受限工作区工具返回 `ask: false`，实现工作区内零弹窗流畅执行。

---

### 2.2 零依赖外部数据源客户端 + 凭据即时同步

针对需要 OAuth 换令牌或标准 JSON 协议的外部平台，抽离独立的 TypeScript 原生 `fetch` 客户端，同时供给 **设置页「测试连通」API** 与 **MCP 只读工具**：

- **OAuth 两段式鉴权示例（避免 `auto_login=False` 误报 401）**：
  1. `POST /oauth2/sdk/opnId`（`application/x-www-form-urlencoded`：`grant_type=openId&openId=<key>&account_type=member`）换取 `access_token`；
  2. 携带 `Authorization: Bearer <access_token>`（及平台要求的附加头）调用只读查询接口（如机器列表、校准配置、历史回执）。
- **JSON 网关代理兼容（如 Tushare Pro）**：
  - 默认直连 `https://api.tushare.pro`，允许用户在设置页展开「自定义网关地址」填写校园网/中转 HTTPS 网关；
  - 连通测试优先查询低积分门禁接口（如 `trade_cal` 最近交易日），失败时回退 `stock_basic`（`limit: 3`）。
- **实时凭据读取与多别名同步**：
  - 设置页保存时写入 `<DATA_DIR>/<service>-credentials.json`（权限 `0o600`），同步刷新进程内全部历史别名环境变量与工作区 `.env`；
  - MCP 服务通过注入的 `QF_DATA_DIR` 在每次调用时即时读取最新凭据，无需重启服务。

---

### 2.3 双形态一键 Web 启动器

提供根目录双击 `.cmd` + PowerShell 启动脚本，覆盖三种使用链路：
1. **本机免配对模式（默认）**：静默加载 `.env`、自动探测可用 Python、首次运行自动 `pnpm install && pnpm build`、后台启动服务并直开 `http://127.0.0.1:8799`；
2. **局域网协作模式（`-Lan`）**：前台运行并打印同 Wi-Fi 配对链接与二维码；
3. **公网反代模式（`-PublicUrl https://...`）**：对接 Nginx / Caddy / 宝塔 / cloudflared 秒变在线 Web 版；同时提供 `-Status` 与 `-Stop` 运维子命令。

---

### 2.4 专业思维链与展开式工具链 UI + 细节收口

1. **领域工具语义映射（`qf-tool-labels.ts`）**：解析工具名与输入 JSON（忽略敏感字段），输出分类阶段图标（量子/数据/计算/工作区/协同）、进行中/已完成中文标题与等宽参数摘要芯片。
2. **双态可观测性交互**：
   - **运行中**：`TurnPresence` 在产品模式下默认展开 `NowCard`（「工具链执行流」卡片），逐条展示序号、旋转动画/完成勾号、领域标题、等宽参数芯片与实时计时（支持手动折叠，新轮次自动重置）。
   - **完成后**：自动收起为单行摘要胶囊（`✓ 本次工具链 · N 步（环境检视、天衍量子云、真机回执审计）· 耗时 Xs ›`），点击展开编号步骤清单并支持单步「查看回执」滚动预览。
   - **耗时格式化防 `0s` 瑕疵**：`< 100ms` 省略，`< 10s` 展示 `0.3s` 一位小数，`>= 10s` 使用标准分秒格式。
3. **UI/UX 与文案清零清单**：
   - 替换全部休闲工作态词条（如「烹饪中 / Skill Burger / 正在琢磨 / 正在四处查找 / 正在到处点击」）为领域推演与核验文案，并在产品模式下隐藏冗余汉堡浮层。
   - 补全 `inbox.*` 与 `contextMenu.*` 全部缺失中文键，在搜索与收件箱中过滤默认隐藏上游角色（`sidebarHidden || defaultBot`）。
   - 在会话标题生成提示词中约束跟随用户消息语言输出简洁中文标题（4–14 字）。
   - 针对 Windows Chromium 原生下拉双箭头，在样式表补充：
     ```css
     select[data-look="select"] {
       appearance: none !important;
       -webkit-appearance: none !important;
       -moz-appearance: none !important;
       background-image: none !important;
     }
     select[data-look="select"]::picker-icon {
       display: none !important;
     }
     ```

---

## 3. 验收标准与验证清单

1. **静态构建门禁**：`pnpm run typecheck && pnpm run build` 退出码 `0`。
2. **MCP 协议与安全围栏烟雾测试**：运行同目录 `scripts/smoke_stdio_mcp.py`，确认：
   - `initialize` / `tools/list` 正常返回全部内置工具；
   - 读取 `.env`、命令读取凭据 JSON、跨目录路径逃逸（`../`）全部返回 `isError: true` 安全拦截；
   - 合法工作区文件读取与白名单脚本调用退出码 `0`。
3. **浏览器全交互面实测**：
   - 设置页外部数据源点击「测试连通」返回 `HTTP 200` 与实时状态；
   - 对话中发起多步任务：0 审批弹窗、0 报错、0 休闲旧词条、运行中自动展开工具链执行流、完成后自动收起摘要胶囊且可展开查看回执；
   - 全站检索弹窗、收件箱筛选、上下文浮层、智能体资料抽屉与群聊频道无英文残留，控制台 0 报错、0 异常失败请求。
