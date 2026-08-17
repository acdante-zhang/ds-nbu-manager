"""API Dependencies - Auth, Permissions, Audit"""
from typing import Optional, List
from fastapi import Depends, HTTPException, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.core.security import decode_token

security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
):
    """获取当前登录用户"""
    token = credentials.credentials
    payload = decode_token(token)
    if payload is None or payload.get("type") != "access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="无效的认证令牌")
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="无效的认证令牌")
    # In production, fetch user from DB
    return {"id": int(user_id), "username": payload.get("username", ""), "role": payload.get("role", "user")}


def require_permission(permission: str):
    """权限检查装饰器"""
    async def permission_checker(current_user: dict = Depends(get_current_user)):
        # Admin has all permissions
        if current_user.get("role") == "admin":
            return current_user
        user_permissions = current_user.get("permissions", [])
        if permission not in user_permissions:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"权限不足，需要: {permission}"
            )
        return current_user
    return permission_checker


async def log_audit(
    request: Request,
    user_id: Optional[int],
    username: str,
    action: str,
    resource: str,
    detail: str = "",
    result: str = "success",
):
    """记录审计日志"""
    # In production, write to database
    audit_entry = {
        "user_id": user_id,
        "username": username,
        "action": action,
        "resource": resource,
        "detail": detail,
        "ip_address": request.client.host if request.client else "",
        "user_agent": request.headers.get("user-agent", ""),
        "result": result,
    }
    return audit_entry
