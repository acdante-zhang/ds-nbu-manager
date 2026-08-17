"""API v1 - Catalog & Images Routes"""
from fastapi import APIRouter, Depends, Request
from typing import Optional
from app.schemas.common import ApiResponse
from app.api.deps import get_current_user, require_permission, log_audit
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/catalog", tags=["Catalog查询"])
mock_service = MockNbuService()


@router.get("/images", response_model=ApiResponse)
async def list_images(
    request: Request,
    client_name: Optional[str] = None,
    policy_name: Optional[str] = None,
    page: int = 1,
    pageSize: int = 20,
    current_user: dict = Depends(require_permission("catalog:query")),
):
    """查询备份镜像列表"""
    data = mock_service.list_images(client_name, policy_name, page, pageSize)
    return ApiResponse(data=data)


@router.get("/images/{image_id}", response_model=ApiResponse)
async def get_image_detail(
    request: Request,
    image_id: str,
    current_user: dict = Depends(require_permission("catalog:query")),
):
    """获取镜像详情"""
    image = mock_service.get_image_detail(image_id)
    if image:
        return ApiResponse(data=image)
    return ApiResponse(code=404, message="镜像不存在", data=None)


@router.get("/images/{image_id}/contents", response_model=ApiResponse)
async def list_image_contents(
    request: Request,
    image_id: str,
    current_user: dict = Depends(require_permission("content:view")),
):
    """列出镜像内容"""
    contents = mock_service.list_image_contents(image_id)
    return ApiResponse(data=contents)


@router.get("/stats", response_model=ApiResponse)
async def get_catalog_stats(
    request: Request,
    current_user: dict = Depends(require_permission("catalog:query")),
):
    """获取Catalog统计"""
    images_data = mock_service.list_images(page=1, page_size=1000)
    items = images_data.get("items", [])
    return ApiResponse(data={
        "total_images": images_data.get("total", 0),
        "active_images": len([i for i in items if i.get("status") == "active"]),
        "total_size": sum(i.get("size", 0) for i in items),
        "clients": len(set(i.get("client_name", "") for i in items)),
    })
