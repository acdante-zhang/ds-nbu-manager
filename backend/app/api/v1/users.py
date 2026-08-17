"""API v1 - Users & Roles Routes"""
from fastapi import APIRouter, Depends, Request, HTTPException
from typing import Optional, List
from app.schemas.common import ApiResponse
from app.api.deps import get_current_user, require_permission, log_audit

router = APIRouter(tags=["用户管理"])

# Mock data
MOCK_USERS_LIST = [
    {"id": 1, "username": "admin", "real_name": "系统管理员", "email": "admin@nbu.local", "role": "admin", "is_active": True, "last_login": "2024-01-15 10:30:00"},
    {"id": 2, "username": "backup_admin", "real_name": "张备份", "email": "zhangbeifen@nbu.local", "role": "backup_admin", "is_active": True, "last_login": "2024-01-15 09:00:00"},
    {"id": 3, "username": "operator", "real_name": "李操作", "email": "licaouzuo@nbu.local", "role": "operator", "is_active": True, "last_login": "2024-01-14 16:00:00"},
    {"id": 4, "username": "auditor", "real_name": "王审计", "email": "wangshenji@nbu.local", "role": "auditor", "is_active": True, "last_login": "2024-01-14 11:00:00"},
    {"id": 5, "username": "user", "real_name": "赵普通", "email": "zhaoputong@nbu.local", "role": "user", "is_active": True, "last_login": "2024-01-13 14:00:00"},
]

MOCK_ROLES = [
    {"id": 1, "name": "admin", "label": "系统管理员", "description": "拥有所有权限", "is_system": True, "permissions_count": 13, "user_count": 1},
    {"id": 2, "name": "backup_admin", "label": "备份管理员", "description": "管理备份策略和任务", "is_system": True, "permissions_count": 9, "user_count": 1},
    {"id": 3, "name": "operator", "label": "备份操作员", "description": "执行日常备份操作", "is_system": True, "permissions_count": 7, "user_count": 1},
    {"id": 4, "name": "auditor", "label": "审计员", "description": "查看日志和审计信息", "is_system": True, "permissions_count": 5, "user_count": 1},
    {"id": 5, "name": "user", "label": "普通用户", "description": "只读查看权限", "is_system": True, "permissions_count": 4, "user_count": 1},
]


# ==================== Users ====================

@router.get("/users", response_model=ApiResponse)
async def list_users(
    request: Request,
    current_user: dict = Depends(require_permission("user:manage")),
):
    """获取用户列表"""
    return ApiResponse(data={"items": MOCK_USERS_LIST, "total": len(MOCK_USERS_LIST)})


@router.post("/users", response_model=ApiResponse)
async def create_user(
    request: Request,
    body: dict,
    current_user: dict = Depends(require_permission("user:manage")),
):
    """创建用户"""
    await log_audit(request, current_user["id"], current_user["username"], "创建用户", "user", f"创建用户 {body.get('username', '')}")
    return ApiResponse(message="用户创建成功", data={"id": len(MOCK_USERS_LIST) + 1})


@router.put("/users/{user_id}", response_model=ApiResponse)
async def update_user(
    request: Request,
    user_id: int,
    body: dict,
    current_user: dict = Depends(require_permission("user:manage")),
):
    """更新用户"""
    await log_audit(request, current_user["id"], current_user["username"], "修改用户", "user", f"修改用户 ID:{user_id}")
    return ApiResponse(message="用户更新成功")


@router.delete("/users/{user_id}", response_model=ApiResponse)
async def delete_user(
    request: Request,
    user_id: int,
    current_user: dict = Depends(require_permission("user:manage")),
):
    """删除用户"""
    await log_audit(request, current_user["id"], current_user["username"], "删除用户", "user", f"删除用户 ID:{user_id}")
    return ApiResponse(message="用户已删除")


# ==================== Roles ====================

@router.get("/roles", response_model=ApiResponse)
async def list_roles(
    request: Request,
    current_user: dict = Depends(require_permission("role:manage")),
):
    """获取角色列表"""
    return ApiResponse(data={"items": MOCK_ROLES, "total": len(MOCK_ROLES)})


@router.post("/roles", response_model=ApiResponse)
async def create_role(
    request: Request,
    body: dict,
    current_user: dict = Depends(require_permission("role:manage")),
):
    """创建角色"""
    await log_audit(request, current_user["id"], current_user["username"], "创建角色", "role", f"创建角色 {body.get('name', '')}")
    return ApiResponse(message="角色创建成功", data={"id": len(MOCK_ROLES) + 1})


@router.put("/roles/{role_id}", response_model=ApiResponse)
async def update_role(
    request: Request,
    role_id: int,
    body: dict,
    current_user: dict = Depends(require_permission("role:manage")),
):
    """更新角色"""
    await log_audit(request, current_user["id"], current_user["username"], "修改角色", "role", f"修改角色 ID:{role_id}")
    return ApiResponse(message="角色更新成功")


@router.delete("/roles/{role_id}", response_model=ApiResponse)
async def delete_role(
    request: Request,
    role_id: int,
    current_user: dict = Depends(require_permission("role:manage")),
):
    """删除角色"""
    await log_audit(request, current_user["id"], current_user["username"], "删除角色", "role", f"删除角色 ID:{role_id}")
    return ApiResponse(message="角色已删除")
