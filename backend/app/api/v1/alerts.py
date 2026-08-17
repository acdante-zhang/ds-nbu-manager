"""告警中心 API"""
from fastapi import APIRouter, Depends, Query
from typing import Optional
from pydantic import BaseModel
from app.schemas.common import ResponseModel
from app.api.deps import get_current_user
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/alerts", tags=["告警中心"])
mock_service = MockNbuService()


class AlertResolveRequest(BaseModel):
    note: str = ""


@router.get("", summary="告警列表")
async def list_alerts(
    level: Optional[str] = None,
    alert_type: Optional[str] = None,
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """获取告警列表，支持按级别、类型、状态筛选"""
    alerts = mock_service.get_alerts()
    if level:
        alerts = [a for a in alerts if a["level"] == level]
    if alert_type:
        alerts = [a for a in alerts if a["type"] == alert_type]
    if status:
        alerts = [a for a in alerts if a["status"] == status]

    total = len(alerts)
    start = (page - 1) * page_size
    items = alerts[start : start + page_size]

    return ResponseModel(data={"items": items, "total": total})


@router.get("/statistics", summary="告警统计")
async def get_alert_statistics(current_user: dict = Depends(get_current_user)):
    """获取告警统计数据"""
    stats = mock_service.get_alert_statistics()
    return ResponseModel(data=stats)


@router.get("/trend", summary="告警趋势")
async def get_alert_trend(days: int = 7, current_user: dict = Depends(get_current_user)):
    """获取告警趋势数据"""
    trend = mock_service.get_alert_trend(days)
    return ResponseModel(data=trend)


@router.put("/{alert_id}/acknowledge", summary="确认告警")
async def acknowledge_alert(
    alert_id: int,
    request: AlertResolveRequest,
    current_user: dict = Depends(get_current_user),
):
    """确认告警，添加处理备注"""
    result = mock_service.acknowledge_alert(alert_id, request.note, current_user.get("username", ""))
    if not result:
        return ResponseModel(code=404, message="告警不存在")
    return ResponseModel(message="告警已确认")


@router.put("/{alert_id}/resolve", summary="解决告警")
async def resolve_alert(
    alert_id: int,
    request: AlertResolveRequest,
    current_user: dict = Depends(get_current_user),
):
    """标记告警为已解决"""
    result = mock_service.resolve_alert(alert_id, request.note, current_user.get("username", ""))
    if not result:
        return ResponseModel(code=404, message="告警不存在")
    return ResponseModel(message="告警已标记为已解决")
