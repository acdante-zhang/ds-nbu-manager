"""API v1 - System Settings Routes"""
from fastapi import APIRouter, Depends, Request
from typing import Optional
from datetime import datetime
from app.schemas.common import ApiResponse
from app.api.deps import get_current_user, require_permission, log_audit

router = APIRouter(prefix="/system", tags=["系统设置"])

# Mock connections
MOCK_CONNECTIONS = [
    {"id": 1, "name": "NBU-Master-01 (5240一体机)", "host": "10.0.1.100", "port": 1556,
     "type": "rest_api", "username": "admin", "status": "connected", "version": "10.1.1",
     "last_sync": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "mock_mode": True},
    {"id": 2, "name": "NBU-Media-01", "host": "10.0.1.101", "port": 22,
     "type": "ssh_cli", "username": "root", "status": "connected", "version": "10.1.1",
     "last_sync": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "mock_mode": True},
    {"id": 3, "name": "NBU-Master-02 (灾备中心)", "host": "10.0.2.100", "port": 1556,
     "type": "rest_api", "username": "admin", "status": "disconnected", "version": "10.1.1",
     "last_sync": datetime.now().strftime("%Y-%m-%d %H:%M:%S"), "mock_mode": True},
]


@router.get("/connections", response_model=ApiResponse)
async def get_connections(
    request: Request,
    current_user: dict = Depends(require_permission("system:config")),
):
    """获取NBU连接列表"""
    return ApiResponse(data=MOCK_CONNECTIONS)


@router.post("/connections", response_model=ApiResponse)
async def add_connection(
    request: Request,
    body: dict,
    current_user: dict = Depends(require_permission("system:config")),
):
    """添加NBU连接"""
    new_conn = {
        "id": len(MOCK_CONNECTIONS) + 1,
        "name": body.get("name", ""),
        "host": body.get("host", ""),
        "port": body.get("port", 1556),
        "type": body.get("type", "rest_api"),
        "username": body.get("username", ""),
        "status": "disconnected",
        "version": "10.1.1",
        "last_sync": "-",
        "mock_mode": True,
    }
    MOCK_CONNECTIONS.append(new_conn)
    await log_audit(request, current_user["id"], current_user["username"], "添加连接", "system", f"添加NBU连接 {body.get('name', '')}")
    return ApiResponse(message="连接已添加", data=new_conn)


@router.post("/connections/{conn_id}/test", response_model=ApiResponse)
async def test_connection(
    request: Request,
    conn_id: int,
    current_user: dict = Depends(require_permission("system:config")),
):
    """测试NBU连接"""
    for conn in MOCK_CONNECTIONS:
        if conn["id"] == conn_id:
            conn["status"] = "connected"
            conn["last_sync"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            return ApiResponse(message="连接测试成功")
    return ApiResponse(code=404, message="连接不存在", data=None)


@router.get("/info", response_model=ApiResponse)
async def get_system_info(
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    """获取系统信息"""
    return ApiResponse(data={
        "version": "1.0.0",
        "nbu_version": "Veritas NetBackup 10.1.1",
        "appliance_model": "NetBackup 5240",
        "database": "PostgreSQL 15",
        "cache": "Redis 7.0",
        "auth_method": "JWT Token",
    })
