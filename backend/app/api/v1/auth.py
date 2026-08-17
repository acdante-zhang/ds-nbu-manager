"""API v1 - Authentication Routes"""
from fastapi import APIRouter, Depends, HTTPException, status, Request
from app.schemas.common import ApiResponse
from app.schemas.auth import LoginRequest, TokenResponse, RefreshRequest
from app.core.security import create_access_token, create_refresh_token, decode_token, verify_password
from app.api.deps import log_audit

router = APIRouter(prefix="/auth", tags=["认证"])

# Mock user store (in production, use database)
MOCK_USERS = {
    "admin": {"id": 1, "username": "admin", "hashed_password": "admin123", "real_name": "系统管理员", "role": "admin",
              "permissions": ["job:list", "job:detail", "job:cancel", "job:suspend", "job:resume", "job:delete",
                              "catalog:query", "catalog:export", "content:view", "system:config", "user:manage", "role:manage", "audit:view"]},
    "backup_admin": {"id": 2, "username": "backup_admin", "hashed_password": "backup123", "real_name": "张备份", "role": "backup_admin",
                     "permissions": ["job:list", "job:detail", "job:cancel", "job:suspend", "job:resume",
                                     "catalog:query", "catalog:export", "content:view", "system:config"]},
    "operator": {"id": 3, "username": "operator", "hashed_password": "oper123", "real_name": "李操作", "role": "operator",
                 "permissions": ["job:list", "job:detail", "job:cancel", "job:suspend", "job:resume", "catalog:query", "content:view"]},
    "auditor": {"id": 4, "username": "auditor", "hashed_password": "audit123", "real_name": "王审计", "role": "auditor",
                "permissions": ["job:list", "job:detail", "catalog:query", "content:view", "audit:view"]},
    "user": {"id": 5, "username": "user", "hashed_password": "user123", "real_name": "赵普通", "role": "user",
             "permissions": ["job:list", "job:detail", "catalog:query", "content:view"]},
}


@router.post("/login", response_model=ApiResponse)
async def login(request: Request, body: LoginRequest):
    """用户登录"""
    user = MOCK_USERS.get(body.username)
    if not user or user["hashed_password"] != body.password:
        await log_audit(request, None, body.username, "登录系统", "auth", "登录失败", "failure")
        return ApiResponse(code=401, message="用户名或密码错误", data=None)

    token_data = {"sub": str(user["id"]), "username": user["username"], "role": user["role"]}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    await log_audit(request, user["id"], user["username"], "登录系统", "auth", "登录成功")

    return ApiResponse(data={
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": 3600,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "real_name": user["real_name"],
            "role": user["role"],
            "permissions": user["permissions"],
        }
    })


@router.post("/refresh", response_model=ApiResponse)
async def refresh_token(body: RefreshRequest):
    """刷新令牌"""
    payload = decode_token(body.refresh_token)
    if payload is None or payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="无效的刷新令牌")

    token_data = {"sub": payload.get("sub"), "username": payload.get("username"), "role": payload.get("role")}
    new_access_token = create_access_token(token_data)
    new_refresh_token = create_refresh_token(token_data)

    return ApiResponse(data={
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
        "expires_in": 3600,
    })
