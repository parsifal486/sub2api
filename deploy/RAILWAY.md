# 在 Railway 部署 smaug2

Railway 项目名为 `alert-intuition`，应用服务为 `smaug2`，数据卷为 `smaug2-data`。
部署源：`parsifal486/sub2api` 的 `deploy/railway` 分支，构建上下文为仓库根目录。
已有服务请直接使用现有资源，不要重复创建。新服务在下方两种方式中选一种。**推送分支本身不会创建 Railway 项目。**

## 准备

1. 在同一个 Railway 项目和环境中创建 **Postgres** 和 **Redis**。保持私网连接。
   [变量模板](.env.railway.example) 按这两个服务名引用凭据；改过名就同步修改引用。
   模板要求 PostgreSQL 支持 TLS；Redis 默认走私网非 TLS，如启用了 TLS 请相应修改。
2. 为应用准备四个值：`ADMIN_EMAIL`、`ADMIN_PASSWORD`、`JWT_SECRET`、`TOTP_ENCRYPTION_KEY`。
   后两个值分别运行一次 `openssl rand -hex 32` 生成，独立保存，重部署时保持不变。
   只在 Railway 的 **Variables → Raw Editor** 填入真实值，不要写进 Git 或传给 Docker 构建参数。
3. 应用只运行 **1 个副本**，持久卷必须挂到 **`/app/data`**。卷上有配置和安装标记，
   用户、账号等业务数据在 PostgreSQL 中。升级前分别备份。

## 方式一：控制面板

1. 创建空服务 `smaug2`，挂载卷。把模板粘贴到应用的 Variables，填好四个空值再保存。
   不要将模板当成 shell 脚本执行，也不要用空值覆盖已有密钥。
2. 在服务的 **Settings → Source** 连接 GitHub 仓库，选 `deploy/railway`，确认开启自动部署。
   使用仓库根目录和 `Dockerfile.railway`（模板已设 `RAILWAY_DOCKERFILE_PATH`）。
   **Build Command 和 Start Command 均留空**，让镜像入口负责端口映射和初始化。
3. 设置健康检查 `/health`、超时 600 秒、失败重启最多 5 次、关闭休眠。确认分支后部署。

## 方式二：Railway CLI（新环境）

[.railway/railway.ts](../.railway/railway.ts) 声明应用、GitHub 分支和数据卷。
它使用独立的 partial，不接管数据库、Redis 或控制面板中的变量。使用其他 Fork 时先修改 `github(...)`。
在仓库根目录使用 Node.js 22+ 和支持 partial 的 Railway CLI：

```sh
npm install --prefix .railway --no-save --package-lock=false --ignore-scripts railway@3.26.0
railway login
railway link
railway config plan
```

核对目标项目、环境、仓库、分支和卷。只有计划符合预期时才运行 `railway config apply`。
新建的应用在变量补齐前会拒绝启动；按上面方式填入模板并重新部署。后续修改 IaC 需重新
执行 plan/apply，推送应用代码则由 [GitHub 自动部署](https://docs.railway.com/deployments/github-autodeploys) 触发。

## 上线检查

确认部署健康后，为应用生成域名，目标端口与 `PORT` 一致（模板为 `8080`）。
`GET /health` 应返回 `{"status":"ok"}`，`GET /setup/status` 应显示 `needs_setup: false`。
在 `/login` 验证管理员登录后，可从变量中移除 `ADMIN_EMAIL` 和 `ADMIN_PASSWORD` 并重部署；
这两个值仅用于首次初始化，修改它们不会重置已存在的管理员密码。保留卷和两个长期密钥。

> [Railway 官方说明](https://docs.railway.com/infrastructure-as-code)：新服务不再启用旧的
> Config as Code。[railway.toml](../railway.toml) 仅供已启用该功能的旧服务使用，
> 2027-01-01 起停止读取。不要让同一服务同时受 TOML 和 IaC 管理。
