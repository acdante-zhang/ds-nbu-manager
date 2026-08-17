"""客户端管理 API"""
from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.schemas.common import ResponseModel
from app.api.deps import get_current_user
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/clients", tags=["客户端管理"])
mock_service = MockNbuService()


@router.get("", summary="客户端列表")
async def list_clients(
    hostname: Optional[str] = None,
    os: Optional[str] = None,
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """获取客户端列表，支持按主机名、操作系统、状态筛选"""
    clients = mock_service.get_clients()
    if hostname:
        clients = [c for c in clients if hostname.lower() in c["hostname"].lower()]
    if os:
        clients = [c for c in clients if c["os"] == os]
    if status:
        clients = [c for c in clients if c["status"] == status]

    total = len(clients)
    start = (page - 1) * page_size
    items = clients[start : start + page_size]

    # 统计
    stats = {
        "total": total,
        "online": len([c for c in clients if c["status"] == "online"]),
        "offline": len([c for c in clients if c["status"] == "offline"]),
        "error": len([c for c in clients if c["status"] == "error"]),
    }

    return ResponseModel(data={"items": items, "total": total, "stats": stats})


@router.get("/{hostname}", summary="客户端详情")
async def get_client_detail(hostname: str, current_user: dict = Depends(get_current_user)):
    """获取客户端详细信息，包含关联策略和备份历史"""
    detail = mock_service.get_client_detail(hostname)
    if not detail:
        return ResponseModel(code=404, message=f"客户端 {hostname} 不存在")
    return ResponseModel(data=detail)


@router.post("/{hostname}/test-connection", summary="连接测试")
async def test_client_connection(hostname: str, current_user: dict = Depends(get_current_user)):
    """测试客户端连接"""
    result = mock_service.test_client_connection(hostname)
    return ResponseModel(data=result, message="连接测试完成")
