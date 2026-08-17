"""存储管理 API"""
from fastapi import APIRouter, Depends
from typing import List, Optional
from pydantic import BaseModel
from app.schemas.common import ResponseModel
from app.api.deps import get_current_user
from app.nbu.services.mock_data import MockNbuService

router = APIRouter(prefix="/storage", tags=["存储管理"])
mock_service = MockNbuService()


class StorageUnitModel(BaseModel):
    id: int
    name: str
    type: str
    totalCapacityGB: float
    usedCapacityGB: float
    status: str
    slp: str
    mediaServer: str


class DiskPoolModel(BaseModel):
    id: int
    name: str
    server: str
    totalCapacityGB: float
    usedCapacityGB: float
    highWaterMark: int
    status: str


class MediaServerModel(BaseModel):
    id: int
    name: str
    status: str
    storageUnitCount: int
    lastActivity: str
    os: str
    version: str


@router.get("/units", summary="存储单元列表")
async def list_storage_units(
    storage_type: Optional[str] = None,
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
):
    """获取存储单元列表"""
    units = mock_service.get_storage_units()
    if storage_type:
        units = [u for u in units if u["type"] == storage_type]
    if status:
        units = [u for u in units if u["status"] == status]
    return ResponseModel(data={"items": units, "total": len(units)})


@router.get("/disk-pools", summary="磁盘池列表")
async def list_disk_pools(current_user: dict = Depends(get_current_user)):
    """获取磁盘池列表"""
    pools = mock_service.get_disk_pools()
    return ResponseModel(data={"items": pools, "total": len(pools)})


@router.get("/media-servers", summary="介质服务器列表")
async def list_media_servers(current_user: dict = Depends(get_current_user)):
    """获取介质服务器列表"""
    servers = mock_service.get_media_servers()
    return ResponseModel(data={"items": servers, "total": len(servers)})


@router.get("/usage-trend", summary="存储使用趋势")
async def get_storage_trend(days: int = 30, current_user: dict = Depends(get_current_user)):
    """获取存储使用趋势数据"""
    trend = mock_service.get_storage_trend(days)
    return ResponseModel(data=trend)
