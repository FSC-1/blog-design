# 站点概览

## 定位
个人自我介绍站点。内容由站点所有者提供，更新频率低（按月级）。单语言（zh-CN）。

## 页面（3 个）
| 路径 | 说明 |
|------|------|
| `/` | 首页 / 自我介绍 |
| `/posts`（含 `/posts/[slug]`） | 文章列表 + 详情 |
| `/works` | 作品集 |

## 内容方案：仓库 Markdown
- 文章以 Markdown 文件存放在 `资源/`，文件名前缀 `post-`
- 作品以 Markdown 文件存放在 `资源/`，文件名前缀 `work-`
- 首页 `about.md` 也是 Markdown
- UI 文案以 JSON 文件存放在 `资源/i18n.json`
- 封面图放在 `资源/covers/`
- 前端构建时直接读取 → 无后端写接口、无数据库、无 CMS
- 增删内容 = 改文件 + push → CI 自动构建部署

## 语言
- 全站中文（`<html lang="zh-CN">`）
- 无 i18n 机制，文案硬编码或读 `资源/i18n.json`

## URL
- `https://yourname.com`

## 不做的事（OUT）
- 无 CMS、无后台、无鉴权
- 无评论、无搜索、无 RSS、无 Newsletter
- 无多语言
- 无数据库（除非将来加联系表单等动态功能）

## 约束
- **设计书/ 下文件不允许修改**：本目录为定稿设计规范；如需变更，应新开补充文档或在 git 历史中追溯，不直接覆盖

## 更新流程
1. 编辑 `资源/*.md` 或 `资源/i18n.json`
2. `git push origin main`
3. CI 自动构建并部署到 Vercel

## 数据流
```
本地编辑器 → git push → GitHub → Actions 触发 → 构建（读 资源/）→ Vercel → Cloudflare CDN → 访客
```
- 写入：git push 是唯一"传输"
- 构建：CI 在 Vercel 构建环境跑 `pnpm build`，由 `前端/lib/content.ts` 读取 `资源/`
- 读取：访客 → CDN → 静态 HTML，**无后端调用、无客户端 fetch**

## 目录总览
```
blog-design/
├── 设计书/                         # 本文件夹，存放设计文档
│   ├── 00-overview.md
│   ├── 01-tech-stack.md
│   ├── 02-frontend.md
│   ├── 03-backend.md
│   ├── 04-deployment.md
│   └── 05-api-contract.md
├── 资源/                           # 内容资源（Markdown / JSON / 图片）
│   ├── about.md
│   ├── post-*.md
│   ├── work-*.md
│   ├── i18n.json
│   └── covers/*
├── 前端/                           # Next.js 应用
│   ├── app/
│   │   ├── page.tsx
│   │   ├── posts/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   └── works/page.tsx
│   ├── components/ui/
│   ├── lib/
│   │   ├── content.ts
│   │   └── ui.ts
│   ├── public/
│   ├── next.config.mjs
│   └── package.json
└── 后端（数据库）/                 # 当前为空，预留
    └── README.md
```

## Markdown frontmatter 契约

每篇 `.md` 顶部 YAML：

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 显示标题 |
| `slug` | 否 | URL 段，缺省 = 文件名 |
| `excerpt` | 否 | 列表摘要 |
| `cover` | 否 | 封面图路径，相对 `资源/covers/` |
| `coverAlt` | cover 填了则必填 | a11y 描述 |
| `tags` | 否 | 字符串数组 |
| `publishedAt` | post 必填 | ISO 日期，排序键 |
| `sortOrder` | work 选填 | 升序展示用 |
