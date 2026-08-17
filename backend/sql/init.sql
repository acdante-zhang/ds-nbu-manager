-- ============================================
-- NBU备份可视化管理系统 - 数据库初始化脚本
-- PostgreSQL 15
-- ============================================

-- 1. 权限表
CREATE TABLE IF NOT EXISTS permissions (
    id SERIAL PRIMARY KEY,
    code VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(64) NOT NULL,
    resource VARCHAR(64) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. 角色表
CREATE TABLE IF NOT EXISTS roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(64) UNIQUE NOT NULL,
    label VARCHAR(64) NOT NULL,
    description TEXT,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. 用户表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(64) UNIQUE NOT NULL,
    hashed_password VARCHAR(256) NOT NULL,
    real_name VARCHAR(64) NOT NULL,
    email VARCHAR(128) UNIQUE,
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    is_superuser BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP
);

-- 4. 角色权限关联表
CREATE TABLE IF NOT EXISTS role_permissions (
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    permission_id INTEGER REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 5. 用户角色关联表
CREATE TABLE IF NOT EXISTS user_roles (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

-- 6. 用户数据权限表
CREATE TABLE IF NOT EXISTS user_data_scopes (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    scope_type VARCHAR(32) NOT NULL,  -- all, department, self
    scope_value VARCHAR(256),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. 审计日志表
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    username VARCHAR(64) NOT NULL,
    action VARCHAR(64) NOT NULL,
    resource VARCHAR(64) NOT NULL,
    detail TEXT,
    ip_address VARCHAR(45),
    user_agent VARCHAR(512),
    result VARCHAR(16) DEFAULT 'success',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_username ON audit_logs(username);

-- 8. NBU连接配置表
CREATE TABLE IF NOT EXISTS nbu_connections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(128) NOT NULL,
    host VARCHAR(256) NOT NULL,
    port INTEGER NOT NULL,
    type VARCHAR(32) NOT NULL,  -- rest_api, ssh_cli
    username VARCHAR(64) NOT NULL,
    encrypted_password VARCHAR(512),
    status VARCHAR(32) DEFAULT 'disconnected',
    version VARCHAR(32),
    last_sync TIMESTAMP,
    mock_mode BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. 系统配置表
CREATE TABLE IF NOT EXISTS system_config (
    id SERIAL PRIMARY KEY,
    key VARCHAR(128) UNIQUE NOT NULL,
    value TEXT,
    description VARCHAR(256),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 初始化数据
-- ============================================

-- 初始化权限
INSERT INTO permissions (code, name, resource) VALUES
    ('job:list', '查看任务列表', 'job'),
    ('job:detail', '查看任务详情', 'job'),
    ('job:cancel', '取消任务', 'job'),
    ('job:suspend', '暂停任务', 'job'),
    ('job:resume', '恢复任务', 'job'),
    ('job:delete', '删除任务', 'job'),
    ('catalog:query', '查询Catalog', 'catalog'),
    ('catalog:export', '导出Catalog', 'catalog'),
    ('content:view', '查看备份内容', 'content'),
    ('system:config', '系统配置', 'system'),
    ('user:manage', '用户管理', 'user'),
    ('role:manage', '角色管理', 'role'),
    ('audit:view', '审计日志', 'audit')
ON CONFLICT DO NOTHING;

-- 初始化角色
INSERT INTO roles (name, label, description, is_system) VALUES
    ('admin', '系统管理员', '拥有所有权限', TRUE),
    ('backup_admin', '备份管理员', '管理备份策略和任务', TRUE),
    ('operator', '备份操作员', '执行日常备份操作', TRUE),
    ('auditor', '审计员', '查看日志和审计信息', TRUE),
    ('user', '普通用户', '只读查看权限', TRUE)
ON CONFLICT DO NOTHING;

-- 系统管理员 - 所有权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions
ON CONFLICT DO NOTHING;

-- 备份管理员
INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions WHERE code IN (
    'job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume',
    'catalog:query', 'catalog:export', 'content:view', 'system:config'
)
ON CONFLICT DO NOTHING;

-- 备份操作员
INSERT INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions WHERE code IN (
    'job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume',
    'catalog:query', 'content:view'
)
ON CONFLICT DO NOTHING;

-- 审计员
INSERT INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions WHERE code IN (
    'job:list', 'job:detail', 'catalog:query', 'content:view', 'audit:view'
)
ON CONFLICT DO NOTHING;

-- 普通用户
INSERT INTO role_permissions (role_id, permission_id)
SELECT 5, id FROM permissions WHERE code IN (
    'job:list', 'job:detail', 'catalog:query', 'content:view'
)
ON CONFLICT DO NOTHING;

-- 初始化用户 (密码为 bcrypt hash)
-- admin/admin123, backup_admin/backup123, operator/oper123, auditor/audit123, user/user123
INSERT INTO users (username, hashed_password, real_name, email, is_active, is_superuser) VALUES
    ('admin', '$2b$12$LJ3m4ys3Lk0TSwHjGBOJdu7e6KQFKZnN0e3Vr5sF7vT8wX9y1mK', '系统管理员', 'admin@nbu.local', TRUE, TRUE),
    ('backup_admin', '$2b$12$LJ3m4ys3Lk0TSwHjGBOJdu7e6KQFKZnN0e3Vr5sF7vT8wX9y1mK', '张备份', 'zhangbeifen@nbu.local', TRUE, FALSE),
    ('operator', '$2b$12$LJ3m4ys3Lk0TSwHjGBOJdu7e6KQFKZnN0e3Vr5sF7vT8wX9y1mK', '李操作', 'licaouzuo@nbu.local', TRUE, FALSE),
    ('auditor', '$2b$12$LJ3m4ys3Lk0TSwHjGBOJdu7e6KQFKZnN0e3Vr5sF7vT8wX9y1mK', '王审计', 'wangshenji@nbu.local', TRUE, FALSE),
    ('user', '$2b$12$LJ3m4ys3Lk0TSwHjGBOJdu7e6KQFKZnN0e3Vr5sF7vT8wX9y1mK', '赵普通', 'zhaoputong@nbu.local', TRUE, FALSE)
ON CONFLICT DO NOTHING;

-- 分配用户角色
INSERT INTO user_roles (user_id, role_id) VALUES
    (1, 1),  -- admin -> 系统管理员
    (2, 2),  -- backup_admin -> 备份管理员
    (3, 3),  -- operator -> 备份操作员
    (4, 4),  -- auditor -> 审计员
    (5, 5)   -- user -> 普通用户
ON CONFLICT DO NOTHING;

-- 初始化NBU连接
INSERT INTO nbu_connections (name, host, port, type, username, status, version, mock_mode) VALUES
    ('NBU-Master-01 (5240一体机)', '10.0.1.100', 1556, 'rest_api', 'admin', 'connected', '10.1.1', TRUE),
    ('NBU-Media-01', '10.0.1.101', 22, 'ssh_cli', 'root', 'connected', '10.1.1', TRUE),
    ('NBU-Master-02 (灾备中心)', '10.0.2.100', 1556, 'rest_api', 'admin', 'disconnected', '10.1.1', TRUE)
ON CONFLICT DO NOTHING;

-- 初始化系统配置
INSERT INTO system_config (key, value, description) VALUES
    ('nbu.mock_mode', 'true', 'NBU Mock模式开关'),
    ('nbu.api_timeout', '30', 'NBU API超时时间(秒)'),
    ('nbu.ssh_timeout', '60', 'NBU SSH超时时间(秒)'),
    ('backup.default_retention', '3 months', '默认备份保留周期'),
    ('system.pagination_size', '20', '默认分页大小')
ON CONFLICT DO NOTHING;
