# 技术栈

## 前端
- Next.js 14（App Router）
- TypeScript
- Tailwind CSS + shadcn/ui
- 内容处理：gray-matter、react-markdown + remark-gfm + rehype-slug + rehype-pretty-code
- 渲染策略：SSG（构建时读 Markdown 生成所有静态页）

## 后端（可选）
- 当前无端点需求，**不创建**代码
- 未来需要时：Python 3.11 + FastAPI + Uvicorn，依赖用 `uv` 管理

## 数据
- 无数据库
- 内容（文章 / 作品）= `资源/posts/{locale}/*.md`、`资源/works/{locale}/*.md`
- i18n 文案 = `资源/i18n/{locale}.json`
- 封面图 = `资源/covers/*`

## 部署
| 用途 | 服务 |
|------|------|
| 前端托管 | Vercel |
| CDN / DNS / SSL | Cloudflare |

## 包管理
- 前端：pnpm（lockfile 入仓）
- 后端（将来）：uv（`pyproject.toml` + `uv.lock`，不用 `requirements.txt`）

## 版本管理
- 仓库：https://github.com/FSC-1/blog-design
