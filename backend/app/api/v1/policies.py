"""策略管理 API"""
from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.schemas.common import ResponseModel
from app.api.deps import get_current_user
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/policies", tags=["策略管理"])
mock_service = MockNbuService()


@router.get("", summary="策略列表")
async def list_policies(
    policy_type: Optional[str] = None,
    status: Optional[str] = None,
    health_status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """获取策略列表，支持按类型、状态、健康状态筛选"""
    policies = mock_service.get_policies()
    if policy_type:
        policies = [p for p in policies if p["type"] == policy_type]
    if status:
        policies = [p for p in policies if p["status"] == status]
    if health_status:
        policies = [p for p in policies if p["healthStatus"] == health_status]

    total = len(policies)
    start = (page - 1) * page_size
    items = policies[start : start + page_size]

    stats = {
        "total": total,
        "active": len([p for p in policies if p["status"] == "active"]),
        "error": len([p for p in policies if p["healthStatus"] == "error"]),
    }

    return ResponseModel(data={"items": items, "total": total, "stats": stats})


@router.get("/{name}", summary="策略详情")
async def get_policy_detail(name: str, current_user: dict = Depends(get_current_user)):
    """获取策略详细信息，包含客户端列表、调度列表、保留策略"""
    detail = mock_service.get_policy_detail(name)
    if not detail:
        return ResponseModel(code=404, message=f"策略 {name} 不存在")
    return ResponseModel(data=detail)


@router.post("/{name}/check", summary="策略有效性检查")
async def check_policy(name: str, current_user: dict = Depends(get_current_user)):
    """检查策略有效性，标记超过24小时未成功执行的策略为异常"""
    result = mock_service.check_policy_health(name)
    return ResponseModel(data=result)
