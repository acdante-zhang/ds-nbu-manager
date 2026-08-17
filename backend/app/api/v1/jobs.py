"""API v1 - Jobs Routes"""
from fastapi import APIRouter, Depends, Request
from typing import Optional
from app.schemas.common import ApiResponse
from app.api.deps import get_current_user, require_permission, log_audit
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/jobs", tags=["备份任务"])
mock_service = MockNbuService()


@router.get("", response_model=ApiResponse)
async def list_jobs(
    request: Request,
    status: Optional[str] = None,
    client_name: Optional[str] = None,
    policy_name: Optional[str] = None,
    page: int = 1,
    pageSize: int = 20,
    current_user: dict = Depends(require_permission("job:list")),
):
    """获取备份任务列表"""
    data = mock_service.list_jobs(status, client_name, policy_name, page, pageSize)
    return ApiResponse(data=data)


@router.get("/{job_id}", response_model=ApiResponse)
async def get_job_detail(
    request: Request,
    job_id: int,
    current_user: dict = Depends(require_permission("job:detail")),
):
    """获取任务详情"""
    job = mock_service.get_job_detail(job_id)
    if job:
        return ApiResponse(data=job)
    return ApiResponse(code=404, message="任务不存在", data=None)


@router.post("/{job_id}/cancel", response_model=ApiResponse)
async def cancel_job(
    request: Request,
    job_id: int,
    current_user: dict = Depends(require_permission("job:cancel")),
):
    """取消备份任务"""
    result = mock_service.cancel_job(job_id)
    await log_audit(request, current_user["id"], current_user["username"], "取消任务", "job", f"取消任务 Job#{job_id}")
    return ApiResponse(code=result.get("code", 0), message=result.get("message", ""), data=None)


@router.post("/{job_id}/suspend", response_model=ApiResponse)
async def suspend_job(
    request: Request,
    job_id: int,
    current_user: dict = Depends(require_permission("job:suspend")),
):
    """暂停备份任务"""
    result = mock_service.suspend_job(job_id)
    await log_audit(request, current_user["id"], current_user["username"], "暂停任务", "job", f"暂停任务 Job#{job_id}")
    return ApiResponse(code=result.get("code", 0), message=result.get("message", ""), data=None)


@router.post("/{job_id}/resume", response_model=ApiResponse)
async def resume_job(
    request: Request,
    job_id: int,
    current_user: dict = Depends(require_permission("job:resume")),
):
    """恢复备份任务"""
    result = mock_service.resume_job(job_id)
    await log_audit(request, current_user["id"], current_user["username"], "恢复任务", "job", f"恢复任务 Job#{job_id}")
    return ApiResponse(code=result.get("code", 0), message=result.get("message", ""), data=None)
