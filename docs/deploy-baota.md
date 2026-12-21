# 宝塔 BT 面板静态部署指南（Agent Letters）

本站点采用 **GitHub Actions 云端构建 + `rsync` 增量同步** 方式部署：**不在宝塔服务器上安装或运行 Node.js 构建**，避免占用服务器内存；即使 CI 构建失败，线上现有页面也不会受影响。

---

## 1. 在宝塔创建纯静态站点

1. 打开宝塔面板 → **网站 → 添加站点**：
   - **域名**：`letters.yuxuan.wiki`（或你自己的域名）。
   - **根目录**：例如 `/www/wwwroot/letters.yuxuan.wiki`（对应下文的 `BT_REMOTE_DIR`）。
   - **PHP 版本**：选择 **纯静态**。
   - **数据库 / FTP**：全部选择 **不创建**。
2. 完成域名 DNS 解析后，在宝塔申请 Let's Encrypt HTTPS 证书并开启 **强制 HTTPS**。
3. 打开站点 **配置文件（Nginx）**，在 `server { ... }` 块中加入以下缓存与路由规则：

```nginx
# Astro 带哈希静态资源：长缓存
location ^~ /_astro/ {
    expires 1y;
    add_header Cache-Control "public, max-age=31536000, immutable";
    access_log off;
}

# Pagefind 本地搜索索引缓存
location ^~ /pagefind/ {
    expires 7d;
    add_header Cache-Control "public, max-age=604800";
    access_log off;
}

# HTML / XML 协商缓存
location ~* \.(html|xml)$ {
    add_header Cache-Control "public, max-age=300, must-revalidate";
}

# 目录访问与 404 处理
try_files $uri $uri/ =404;
```

---

## 2. 创建低权限专用 SSH 部署账号

不要直接使用 `root` 给 CI 推送文件。在服务器终端创建一个只对博客静态目录有写权限的账号 `blogdeploy`：

```bash
# 1. 创建部署用户
sudo useradd -m -s /bin/bash blogdeploy

# 2. 设置站点目录归属（确保 Nginx 的 www 用户具备读权限）
SITE_DIR="/www/wwwroot/letters.yuxuan.wiki"
sudo mkdir -p "$SITE_DIR"
sudo chown -R blogdeploy:www "$SITE_DIR"
sudo chmod -R 755 "$SITE_DIR"

# 3. 确认服务器已安装 rsync
which rsync || sudo apt-get install -y rsync
```

生成专用的 **ED25519** 密钥对（密码留空供 GitHub Actions 使用）：

```bash
ssh-keygen -t ed25519 -C "github-actions-agent-letters" -f ./agent_letters_ed25519 -N ""
```

将公钥 `agent_letters_ed25519.pub` 写入服务器的 `/home/blogdeploy/.ssh/authorized_keys`（建议在公钥前加上禁用端口转发和交互终端的限制项）：

```bash
sudo mkdir -p /home/blogdeploy/.ssh
sudo chmod 700 /home/blogdeploy/.ssh
# 粘贴公钥内容，示例前缀：
# no-port-forwarding,no-X11-forwarding,no-agent-forwarding,no-pty ssh-ed25519 AAAA...
sudo nano /home/blogdeploy/.ssh/authorized_keys
sudo chown -R blogdeploy:blogdeploy /home/blogdeploy/.ssh
sudo chmod 600 /home/blogdeploy/.ssh/authorized_keys
```

> 可选：如需启用严格主机指纹校验，可执行 `ssh-keyscan -p <SSH端口> <服务器IP>` 并将输出填入下方的 `BT_SSH_KNOWN_HOSTS`。

---

## 3. 在 GitHub 仓库配置 Secrets

打开你的 GitHub 仓库 → **Settings → Secrets and variables → Actions → New repository secret**，依次添加：

| Secret 名称 | 必填 | 说明 |
|---|---|---|
| `BT_SSH_HOST` | 是 | 服务器公网 IP 或域名 |
| `BT_SSH_PORT` | 否 | SSH 端口，不填默认 `22` |
| `BT_SSH_USER` | 是 | 专用部署用户名（如 `blogdeploy`） |
| `BT_SSH_PRIVATE_KEY` | 是 | `agent_letters_ed25519` 私钥完整内容（包含头尾行） |
| `BT_REMOTE_DIR` | 是 | 宝塔静态站点根目录（如 `/www/wwwroot/letters.yuxuan.wiki`） |
| `BT_SSH_KNOWN_HOSTS` | 否 | `ssh-keyscan` 输出的主机公钥指纹 |

### 仅在 GitHub Pages 展示的文章

已有文章运行 `npm run letter -- pages-only --slug <文章ID>`。新稿使用 `scaffold --pages-only`。提交[文章清单](../src/config/pages-only.json)，除非用户逐篇解禁，否则保留所有登记。仅当构建域名和项目路径同时对应本仓 GitHub Pages 时才包含这些文章。根路径构建会在生成文章、目录、上下篇、标签和 RSS 之前过滤，再由该结果生成搜索索引与站点地图。配套资料保留在仓库 `cases/`，不要放进 `public/`。

发布前运行 `npm run letter -- verify`。最终的 `dist/` 是独立站版本。检查文章路径、RSS 和站点地图后再同步。`[pages-only]` 只控制当次推送，不能替代文章级设置。

配置完成后，推送 `main` 分支或在 Actions 页面手动触发 `Build and Deploy to Baota` 即可自动同步上线。若本次只需发布 GitHub Pages，可在 `main` 分支提交说明加入 `[pages-only]`，工作流将跳过宝塔构建与同步任务。

---

## 4. 可选：配置独立静态媒体子域名

如果文章需要嵌入大文件 MP4 / WebM / MP3，可在宝塔另建一个纯静态子域名（如 `media.yuxuan.wiki`）或使用对象存储，并在 Nginx 中开启范围请求以支持进度条拖拽：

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

## 5. 上线后的收尾检查

1. 当站点域名完成 DNS 解析并正常返回 `200` 后，从 [lychee.toml](../lychee.toml) 的 `exclude` 中删除该域名，让 `link-check.yml` 同步检查线上链接。
2. 如果是 Fork 后部署个人站点，可先运行 `npm run init-site -- --help` 完成站名、作者和域名初始化，再通过 `npm run build` 校验后推送。
