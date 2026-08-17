"""报表中心 API"""
from fastapi import APIRouter, Depends, Query
from typing import Optional, List
from pydantic import BaseModel
from app.schemas.common import ResponseModel
from app.api.deps import get_current_user
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/reports", tags=["报表中心"])
mock_service = MockNbuService()


class ReportGenerateRequest(BaseModel):
    template_id: int
    start_date: str
    end_date: str
    clients: Optional[List[str]] = None
    export_format: str = "pdf"


@router.get("/templates", summary="报表模板列表")
async def list_report_templates(current_user: dict = Depends(get_current_user)):
    """获取预置报表模板列表"""
    templates = mock_service.get_report_templates()
    return ResponseModel(data={"items": templates, "total": len(templates)})


@router.post("/generate", summary="生成报表")
async def generate_report(
    request: ReportGenerateRequest,
    current_user: dict = Depends(get_current_user),
):
    """根据模板和参数生成报表"""
    report = mock_service.generate_report(
        template_id=request.template_id,
        start_date=request.start_date,
        end_date=request.end_date,
        clients=request.clients,
    )
    return ResponseModel(data=report, message="报表生成成功")


@router.get("/export", summary="导出报表")
async def export_report(
    report_id: str,
    format: str = Query("csv", regex="^(csv|excel|pdf)$"),
    current_user: dict = Depends(get_current_user),
):
    """导出报表为指定格式"""
    result = mock_service.export_report(report_id, format)
    return ResponseModel(data=result, message=f"报表已导出为 {format} 格式")


@router.get("/recent", summary="最近生成的报表")
async def list_recent_reports(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    current_user: dict = Depends(get_current_user),
):
    """获取最近生成的报表列表"""
    reports = mock_service.get_recent_reports()
    total = len(reports)
    start = (page - 1) * page_size
    items = reports[start : start + page_size]
    return ResponseModel(data={"items": items, "total": total})
