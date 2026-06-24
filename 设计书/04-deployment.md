# 部署

方案 A 下为纯静态站点，无后端、无数据库。仅部署海外。

## 域名

| 用途 | 域名 | 备注 |
|------|------|------|
| 海外 | `yourname.com` | 任意注册商，建议 Cloudflare Registrar |

## 海外（Vercel + Cloudflare）

### Vercel
- 关联 GitHub 仓库，指定 `前端/` 目录作为根
- 构建命令：`pnpm install --frozen-lockfile && pnpm build`
- 环境变量：`NEXT_PUBLIC_SITE_URL=https://yourname.com`
- 绑定自定义域名 `yourname.com`

### Cloudflare
- 添加 `yourname.com`，NS 切到 Cloudflare
- SSL/TLS 模式：**Full (Strict)**
- Always Use HTTPS：开
- 证书由 Cloudflare Edge Certificates 自动续期

## DNS

全站统一通过 `yourname.com` 解析：
- Cloudflare NS 托管
- CDN 代理（橙色云）开启
- 不做智能解析，单一上游即 Vercel

## CI/CD
- 触发：`push` 到 `main`
- 平台：GitHub Actions
- 任务：仅 `前端`
  1. checkout
  2. setup pnpm / node
  3. `pnpm install --frozen-lockfile && pnpm build`
  4. `vercel-action` 部署 `--prod`
- 所需 secrets：`VERCEL_TOKEN`、`VERCEL_ORG_ID`、`VERCEL_PROJECT_ID`

## 监控
- UptimeRobot：监控 `https://yourname.com`（HTTP 200）
- Sentry（可选）：前端错误上报，免费额度足够
