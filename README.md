# DS-NBU备份管理平台

企业级 Veritas NetBackup 10 备份环境可视化管理平台，支持 NBU 5240 一体机，提供备份任务管理、存储管理、客户端管理、策略管理、告警中心、报表中心等核心功能，内置 RBAC 权限体系和完整审计日志。

## 功能概览

- **仪表盘** — 备份任务统计、成功率趋势、数据量分布、客户端概览
- **备份任务管理** — 任务列表、详情查看、暂停/恢复/取消操作
- **Catalog 查询** — 备份镜像检索、内容浏览、数据导出
- **备份内容管理** — 备份数据树形结构、文件级浏览
- **存储管理** — 存储单元、磁盘池、介质服务器、容量趋势
- **客户端管理** — 客户端健康状态、连接测试、备份历史
- **策略管理** — 备份策略配置、调度管理、有效性检查
- **告警中心** — 多级告警（严重/警告/提示）、趋势分析、处理跟踪
- **报表中心** — 预置报表模板、自定义报表、CSV/Excel 导出
- **用户与角色管理** — RBAC 权限体系，5 个预置角色，细粒度权限控制
- **审计日志** — 全操作审计，支持筛选与检索
- **系统设置** — NBU 连接配置、系统参数管理

## 技术栈

### 前端

| 技术 | 版本 | 说明 |
|------|------|------|
| React | 19 | UI 框架 |
| TypeScript | 5 | 类型安全 |
| Ant Design | 5 | 企业级 UI 组件库 |
| ECharts | 5 | 数据可视化图表 |
| React Router | 7 | 客户端路由 |
| Vite | 5 | 构建工具 |

### 后端

| 技术 | 版本 | 说明 |
|------|------|------|
| Python | 3.11+ | 运行环境 |
| FastAPI | 0.115 | Web 框架 |
| SQLAlchemy | 2.0 | ORM |
| Pydantic | 2.0 | 数据校验 |
| PostgreSQL | 15 | 关系数据库 |
| Redis | 7 | 缓存与会话管理 |

## 项目结构

```
├── src/                        # 前端源码
│   ├── main.tsx                # 入口文件
│   ├── App.tsx                 # 路由配置
│   ├── index.css               # 全局样式
│   ├── contexts/               # React Context（AuthContext）
│   ├── services/               # API 服务层
│   ├── mock/                   # Mock 数据
│   ├── layouts/                # 布局组件（MainLayout）
│   └── pages/                  # 页面组件
│       ├── Login.tsx           # 登录页
│       ├── Dashboard.tsx       # 仪表盘
│       ├── JobManagement.tsx   # 备份任务管理
│       ├── CatalogQuery.tsx    # Catalog 查询
│       ├── ContentManagement.tsx  # 备份内容管理
│       ├── StorageManagement.tsx  # 存储管理
│       ├── ClientManagement.tsx   # 客户端管理
│       ├── PolicyManagement.tsx   # 策略管理
│       ├── AlertCenter.tsx     # 告警中心
│       ├── ReportCenter.tsx    # 报表中心
│       ├── UserManagement.tsx  # 用户管理
│       ├── RoleManagement.tsx  # 角色管理
│       ├── AuditLog.tsx        # 审计日志
│       └── SystemSettings.tsx  # 系统设置
├── backend/                    # 后端 Python 项目
│   ├── app/
│   │   ├── main.py             # FastAPI 入口
│   │   ├── config.py           # 配置管理
│   │   ├── database.py         # 数据库连接
│   │   ├── models/             # SQLAlchemy 模型
│   │   ├── schemas/            # Pydantic 模型
│   │   ├── api/v1/             # API 路由
│   │   ├── core/               # 核心模块（安全/JWT）
│   │   └── nbu/                # NBU 连接器
│   │       ├── base.py         # 抽象基类
│   │       ├── rest_api.py     # REST API 连接器
│   │       ├── ssh_cli.py      # SSH CLI 连接器
│   │       └── services/mock_data.py  # Mock 数据
│   ├── sql/init.sql            # 数据库初始化脚本
│   └── requirements.txt        # Python 依赖
├── docker-compose.yml          # Docker 编排
├── DESIGN.md                   # 设计规范
├── AGENTS.md                   # 工程规范
└── LICENSE                     # Apache 2.0 开源协议
```

## 快速开始

### 前端开发

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# TypeScript 类型检查
pnpm ts-check

# ESLint 代码检查
pnpm lint
```

### 后端部署

```bash
cd backend

# 复制环境变量配置
cp .env.example .env

# 使用 Docker Compose 启动（PostgreSQL + Redis + Backend）
docker-compose up -d
```

### 预置账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 系统管理员 |
| backup_admin | backup123 | 备份管理员 |
| operator | oper123 | 备份操作员 |
| auditor | audit123 | 审计员 |
| user | user123 | 普通用户 |

## 开源协议

本项目基于 [Apache License 2.0](LICENSE) 开源协议发布。
