# AGENTS.md - DS-NBU备份管理平台

## 项目概览
DS-NBU备份管理平台，用于管理Veritas NetBackup 10备份环境（含5240一体机）的企业级Web管理平台。

## 技术栈
- **前端**: React 19 + TypeScript + Ant Design 5 + ECharts 5 + React Router 7
- **后端**: Python FastAPI + SQLAlchemy + Pydantic（位于 `backend/` 目录）
- **数据库**: PostgreSQL 15 + Redis 7
- **认证**: JWT
- **构建**: Vite 5 + pnpm

## 目录结构
```
├── src/                    # 前端源码
│   ├── main.tsx            # 入口文件
│   ├── App.tsx             # 路由配置
│   ├── index.css           # 全局样式
│   ├── contexts/           # React Context (AuthContext)
│   ├── services/           # API服务层
│   ├── mock/               # Mock数据
│   ├── layouts/            # 布局组件 (MainLayout)
│   └── pages/              # 页面组件
│       ├── Login.tsx       # 登录页
│       ├── Dashboard.tsx   # 仪表盘
│       ├── JobManagement.tsx    # 备份任务管理
│       ├── CatalogQuery.tsx     # Catalog查询
│       ├── ContentManagement.tsx # 备份内容管理
│       ├── StorageManagement.tsx # 存储管理
│       ├── ClientManagement.tsx  # 客户端管理
│       ├── PolicyManagement.tsx  # 策略管理
│       ├── AlertCenter.tsx       # 告警中心
│       ├── ReportCenter.tsx      # 报表中心
│       ├── UserManagement.tsx   # 用户管理
│       ├── RoleManagement.tsx   # 角色管理
│       ├── AuditLog.tsx         # 审计日志
│       └── SystemSettings.tsx   # 系统设置
├── backend/                # 后端Python项目
│   ├── app/
│   │   ├── main.py         # FastAPI入口
│   │   ├── config.py       # 配置
│   │   ├── database.py     # 数据库连接
│   │   ├── models/         # SQLAlchemy模型
│   │   ├── schemas/        # Pydantic模型
│   │   ├── api/v1/         # API路由
│   │   ├── core/           # 核心模块(安全/JWT)
│   │   └── nbu/            # NBU连接器
│   │       ├── base.py     # 抽象基类
│   │       ├── rest_api.py # REST API连接器
│   │       ├── ssh_cli.py  # SSH CLI连接器
│   │       └── services/mock_data.py # Mock数据
│   ├── sql/init.sql        # 数据库初始化脚本
│   └── requirements.txt    # Python依赖
├── docker-compose.yml      # Docker编排
└── DESIGN.md               # 设计规范
```

## 开发命令
- `pnpm dev` - 启动前端开发服务器
- `pnpm build` - 构建生产版本
- `pnpm ts-check` - TypeScript类型检查
- `pnpm lint` - ESLint代码检查

## 预置账号
| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 系统管理员 |
| backup_admin | backup123 | 备份管理员 |
| operator | oper123 | 备份操作员 |
| auditor | audit123 | 审计员 |
| user | user123 | 普通用户 |

## 权限资源
- `job:list/detail/cancel/suspend/resume/delete` - 备份任务操作
- `catalog:query/export` - Catalog查询导出
- `content:view` - 备份内容查看
- `storage:view/manage` - 存储管理
- `client:view/manage` - 客户端管理
- `policy:view/manage` - 策略管理
- `alert:view/manage` - 告警管理
- `report:view/export` - 报表管理
- `system:config` - 系统配置
- `user:manage` - 用户管理
- `role:manage` - 角色管理
- `audit:view` - 审计日志

## 后端部署
```bash
cd backend
cp .env.example .env  # 修改环境变量
docker-compose up -d  # 启动PostgreSQL + Redis + Backend
```
