# 后端（数据库）

方案 A 下此目录**当前为空**，站点为纯静态。

## 何时启用
- 需要联系表单（POST 表单到后端 → 邮件 / 转发）
- 需要评论功能
- 需要访问统计上报
- 需要代理第三方 API（如 AI 模型调用）

## 启用时
- Python 3.11 + FastAPI + Uvicorn
- 依赖：`uv` + `pyproject.toml` + `uv.lock`
- 详见 [设计书/03-backend.md](../设计书/03-backend.md)

## 当前
无任何代码。CI/CD 与部署不涉及本目录。
