# 宝塔 BT 面板静态部署对接清单（Agent Letters）

**Agent Letters** 严格采用 **云端构建 + `rsync` 增量推送** 架构：**不在宝塔服务器安装或运行 Node.js 构建**，避免占用业务内存；若 GitHub Actions 构建失败，线上旧版本不受任何影响。

---

## 1. 宝塔新建纯静态站点

1. 登录宝塔面板 → **网站 → 添加站点**：
   - **域名**：`letters.yuxuan.wiki`（或复刻后的自定义域名）。
   - **根目录**：例如 `/www/wwwroot/letters.yuxuan.wiki`（记为 `BT_REMOTE_DIR`）。
   - **PHP 版本**：选择 **纯静态**。
   - **数据库 / FTP**：全部选择 **不创建**。
2. 完成 DNS A/CNAME 解析后，申请并开启 Let's Encrypt HTTPS 证书，勾选 **强制 HTTPS**。
3. 在站点 **配置文件（Nginx）** 中补充静态缓存与压缩规则（置于 `server { ... }` 块内）：

```nginx
# 静态资源长缓存（Astro 构建产物自带内容哈希）
location ^~ /_astro/ {
    expires 1y;
    add_header Cache-Control "public, max-age=31536000, immutable";
    access_log off;
}

# Pagefind 分片索引缓存
location ^~ /pagefind/ {
    expires 7d;
    add_header Cache-Control "public, max-age=604800";
    access_log off;
}

# RSS / Sitemap / HTML 协商缓存
location ~* \.(html|xml)$ {
    add_header Cache-Control "public, max-age=300, must-revalidate";
}

# 优雅目录尾斜杠与 404
try_files $uri $uri/ =404;
```

---

## 2. 配置低权限专职 SSH 部署账号

切勿直接使用 `root` 作为 CI 推送账号。在服务器终端创建仅对博客静态目录有写权限的专用用户 `blogdeploy`：

```bash
# 1. 创建无密码登录的专职部署用户
sudo useradd -m -s /bin/bash blogdeploy

# 2. 赋予目标静态站点目录归属权（确保 Nginx 的 www 用户具备读权限）
SITE_DIR="/www/wwwroot/letters.yuxuan.wiki"
sudo mkdir -p "$SITE_DIR"
sudo chown -R blogdeploy:www "$SITE_DIR"
sudo chmod -R 755 "$SITE_DIR"

# 3. 确认服务器已安装 rsync
which rsync || sudo apt-get install -y rsync
```

生成专用的 **ED25519** 密钥对（不设 passphrase 供 GitHub Actions 使用）：

```bash
ssh-keygen -t ed25519 -C "github-actions-agent-letters" -f ./agent_letters_ed25519 -N ""
```

将公钥 `agent_letters_ed25519.pub` 写入服务器的 `/home/blogdeploy/.ssh/authorized_keys`（建议附带安全选项限制仅用于 rsync 传输，禁止端口转发与交互 TTY）：

```bash
sudo mkdir -p /home/blogdeploy/.ssh
sudo chmod 700 /home/blogdeploy/.ssh
# 将公钥粘贴进 authorized_keys，并在公钥前附加限制项：
# no-port-forwarding,no-X11-forwarding,no-agent-forwarding,no-pty ssh-ed25519 AAAA...
sudo nano /home/blogdeploy/.ssh/authorized_keys
sudo chown -R blogdeploy:blogdeploy /home/blogdeploy/.ssh
sudo chmod 600 /home/blogdeploy/.ssh/authorized_keys
```

> 可选：如需严格校验主机指纹，使用 `ssh-keyscan -p <SSH端口> <服务器IP>` 获取公钥指纹填入下方 `BT_SSH_KNOWN_HOSTS`。

---

## 3. 配置 GitHub Repository Secrets

打开仓库 `yuxuan6426/agent-letters`（或你复刻后的仓库）→ **Settings → Secrets and variables → Actions → New repository secret**，逐项添加：

| Secret 名称 | 必填 | 示例 / 说明 |
|---|---|---|
| `BT_SSH_HOST` | 是 | 服务器公网 IP 或域名 |
| `BT_SSH_PORT` | 否 | SSH 端口，未填默认 `22` |
| `BT_SSH_USER` | 是 | 低权限部署用户名（如 `blogdeploy`） |
| `BT_SSH_PRIVATE_KEY` | 是 | `agent_letters_ed25519` 私钥完整文本（含头尾 BEGIN/END 行） |
| `BT_REMOTE_DIR` | 是 | 宝塔静态站点根目录（如 `/www/wwwroot/letters.yuxuan.wiki`） |
| `BT_SSH_KNOWN_HOSTS` | 否 | `ssh-keyscan` 输出的主机公钥指纹（填后启用严格校验） |

---

## 4. 可选：独立静态媒体子域名（托管大音视频）

发布大体积 MP4 / WebM / MP3 时，建议在宝塔另建一个纯静态子域名（如 `media.yuxuan.wiki`）或绑定对象存储 CDN，在 Nginx 中开启字节范围请求以支持进度条拖拽：

```nginx
location ~* \.(mp4|webm|mp3|ogg|wav|flac|webp|avif|png|jpg)$ {
    add_header Accept-Ranges bytes;
    add_header Access-Control-Allow-Origin "https://letters.yuxuan.wiki";
    expires 1y;
    add_header Cache-Control "public, max-age=31536000, immutable";
    access_log off;
}
```

---

## 5. 上线后巡检恢复

1. 当 `https://letters.yuxuan.wiki` 完成 DNS 解析并正常返回 `200` 后，从 [lychee.toml](../lychee.toml) 移除 `^https://letters\.yuxuan\.wiki` 排除规则，让 `link-check.yml` 同步巡检正式站点链接。
2. 如为社区复刻使用，先修改 [src/config/site.ts](../src/config/site.ts) 中的 `title`、`author`、`url`、`repoUrl`，运行 `npx astro check && npm run build` 校验后推送即可。
