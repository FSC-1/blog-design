# 前端

## 渲染策略
- **SSG**：构建时读取 `资源/` 下所有 Markdown，为每篇文章 / 作品预生成静态页
- 无运行时后端、无客户端数据获取

## 路由
| 路径 | 说明 | 动态参数 |
|------|------|----------|
| `/` | 首页 / 自我介绍 | 无 |
| `/posts` | 文章列表 | 无 |
| `/posts/[slug]` | 文章详情 | slug |
| `/works` | 作品集 | 无 |

新增页面 → 同步更新 sitemap 的 `PATHS` 列表。

## 目录
```
前端/
├── app/
│   ├── page.tsx                   # 首页，读 about.md
│   ├── posts/
│   │   ├── page.tsx               # 文章列表
│   │   └── [slug]/page.tsx        # 文章详情
│   ├── works/page.tsx
│   ├── sitemap.ts
│   ├── robots.ts
│   └── globals.css
├── public/covers/                 # 封面图（或放 资源/covers/）
├── components/ui/                 # shadcn/ui 组件
└── lib/
    ├── content.ts                 # 读 资源/*.md
    └── ui.ts                      # 读 资源/i18n.json
```

## 关键模块

### `lib/content.ts`
职责：构建时读取 Markdown + 解析 frontmatter。

接口：
- `getHome() → HomeMeta | null`（读 `资源/about.md`）
- `getPosts() → PostMeta[]`，按 `publishedAt` 倒序
- `getPost(slug) → Post | null`，文件不存在返回 null
- `getWorks() → WorkMeta[]`，按 `sortOrder` 升序

`PostMeta` 字段：`title, slug, excerpt, cover, coverAlt, tags[], publishedAt, content(原文)`
`WorkMeta` 字段：`title, slug, excerpt, cover, coverAlt, tags[], sortOrder, content(原文)`
`HomeMeta` 字段：`title, content(原文)`

文件命名约定：
- `about.md` 固定驱动首页
- 其他 `.md` 由 **frontmatter** 字段区分类型：
  - 含 `publishedAt` → 文章（如 `internship.md`）
  - 含 `sortOrder` → 作品（如 `work-*.md`）
- 文件名仅用于组织，前缀不强约定

### `lib/ui.ts`
职责：构建时读取 UI 文案 JSON。

接口：`getMessages() → Record<string, string>`

## UI 文案契约

存放：`资源/i18n.json`，扁平 key。

命名空间：
| 前缀 | 用途 |
|------|------|
| `site.*` | 站点级（标题、描述） |
| `nav.*` | 导航 |
| `home.*` | 首页 |
| `post.*` | 文章页 |
| `work.*` | 作品页 |
| `footer.*` | 页脚 |
| `error.*` | 错误页 / 404 |

## Markdown 内容契约

每篇 `.md` 顶部 YAML（见 [00-overview.md](./00-overview.md)）：
- `title`（必填）
- `slug`（缺省 = 文件名）
- `excerpt`、`cover`、`coverAlt`、`tags`、`publishedAt`（可选）
- 正文 Markdown 渲染启用 GFM 与标题锚点

## SEO 元数据

每页 `generateMetadata` 返回：
- `title` / `description`：来自 i18n
- `alternates.canonical`：当前页的绝对 URL
- `openGraph`：title / description / url / siteName / type=website / images=[og.png]

共用 OG 图：`前端/public/og.png`，1200×630。

无 hreflang（单语言站点不需要）。

## a11y 约束
- `<html lang="zh-CN">` 在根 layout 设置
- 所有 `<img>` 必填 `alt`（封面 `coverAlt`）
- 链接文案可读，不用"点这里"
- 文本与背景对比度 ≥ 4.5:1
- 键盘可达：交互元素 `:focus-visible` 可见样式

## Sitemap 与 robots

### `app/sitemap.ts`
- 枚举 `['', '/posts', '/works']`
- 文章详情：`/posts/<slug>` 每篇一条
- 作品详情（如有）：`/works/<slug>` 每条一条（当前 works 无详情页）
- `lastModified` = 构建时间

### `app/robots.ts`
- 全站允许抓取
- `sitemap` 指向 `${NEXT_PUBLIC_SITE_URL}/sitemap.xml`

## 环境变量

| 变量 | 用途 | 必填 |
|------|------|------|
| `NEXT_PUBLIC_SITE_URL` | 站点根 URL，构造 canonical / og / sitemap | 是 |

## 硬约束
- JSX 内禁止出现中英文字符串（除 i18n key 本身）
- UI 文案走 `i18n.json`，用户可见文本必须能溯源到 key
- 封面图必须配 `coverAlt`
- 新增页面 → 同步 sitemap 的 `PATHS` 与 i18n 的 `nav.*`
