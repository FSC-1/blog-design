# 后端（可选）

> 方案 A 下不需要后端。本文件仅保留最小 FastAPI 骨架，留待将来添加动态功能（联系表单、统计上报、外部 API 代理）。

## 何时启用
- 当前阶段：**不创建**代码
- 触发条件：需要联系表单 / 评论 / 访问统计 / 调用第三方 API 等动态功能

## 技术决策
- Python 3.11 + FastAPI + Uvicorn
- 依赖管理：`uv` + `pyproject.toml` + `uv.lock`
- **不用** `requirements.txt` / `pip install`

## 目录（启用时）
```
后端（数据库）/
├── app/
│   ├── __init__.py
│   └── main.py
├── pyproject.toml
├── uv.lock
└── Dockerfile
```

## 安全头（中间件）
所有响应附加：
- `X-Frame-Options: DENY`（防 iframe 嵌入）
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

CSP 暂不强制（Markdown 渲染可能引入 inline 样式），按需收紧。

## 受信任主机
`TrustedHostMiddleware` 白名单：
- `api.yourname.com`
- `localhost`（开发）

## CORS
默认不开。需要跨域 API 时再加，白名单写死为 `yourname.com`。

## 端点契约
当前仅一个端点，见 [05-api-contract.md](./05-api-contract.md)。

## 镜像
- 基础镜像：`python:3.11-slim`
- 启动命令：`uv run uvicorn app.main:app --host 0.0.0.0 --port 8000`
