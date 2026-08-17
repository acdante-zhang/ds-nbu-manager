"""NBU Connector - Abstract Base Class"""
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from dataclasses import dataclass


@dataclass
class NbuJobInfo:
    """NBU备份任务信息"""
    job_id: int
    policy_name: str
    schedule_name: str
    client_name: str
    status: str  # active, completed, failed, suspended, canceled
    status_code: int
    job_type: str  # Full, Incremental, Differential
    kb_written: int
    files_backed_up: int
    start_time: str
    end_time: Optional[str]
    retention_level: str
    storage_unit: str
    try_id: int


@dataclass
class NbuImageInfo:
    """NBU备份镜像信息"""
    image_id: str
    media_id: str
    policy_name: str
    client_name: str
    backup_time: str
    expires_at: str
    size_kb: int
    file_count: int
    copy_number: int
    fragment_number: int
    storage_unit: str
    backup_type: str
    status: str  # active, expired, suspended


@dataclass
class NbuPolicyInfo:
    """NBU策略信息"""
    policy_name: str
    policy_type: str
    client_list: List[str]
    schedule_list: List[str]
    storage_unit: str
    retention_level: str
    active: bool


class NbuConnector(ABC):
    """NBU连接器基类 - 定义所有NBU操作的抽象接口"""

    def __init__(self, host: str, port: int, username: str, password: str = "", **kwargs):
        self.host = host
        self.port = port
        self.username = username
        self.password = password
        self.connected = False

    @abstractmethod
    async def connect(self) -> bool:
        """建立连接"""
        pass

    @abstractmethod
    async def disconnect(self) -> None:
        """断开连接"""
        pass

    @abstractmethod
    async def test_connection(self) -> Dict[str, Any]:
        """测试连接状态"""
        pass

    # ==================== Job Operations ====================

    @abstractmethod
    async def list_jobs(
        self, status: Optional[str] = None, client_name: Optional[str] = None,
        policy_name: Optional[str] = None, page: int = 1, page_size: int = 20
    ) -> Dict[str, Any]:
        """获取备份任务列表"""
        pass

    @abstractmethod
    async def get_job_detail(self, job_id: int) -> Optional[NbuJobInfo]:
        """获取任务详情"""
        pass

    @abstractmethod
    async def cancel_job(self, job_id: int) -> Dict[str, Any]:
        """取消任务"""
        pass

    @abstractmethod
    async def suspend_job(self, job_id: int) -> Dict[str, Any]:
        """暂停任务"""
        pass

    @abstractmethod
    async def resume_job(self, job_id: int) -> Dict[str, Any]:
        """恢复任务"""
        pass

    # ==================== Catalog/Image Operations ====================

    @abstractmethod
    async def list_images(
        self, client_name: Optional[str] = None, policy_name: Optional[str] = None,
        page: int = 1, page_size: int = 20
    ) -> Dict[str, Any]:
        """查询备份镜像列表"""
        pass

    @abstractmethod
    async def get_image_detail(self, image_id: str) -> Optional[NbuImageInfo]:
        """获取镜像详情"""
        pass

    @abstractmethod
    async def list_image_contents(self, image_id: str) -> List[Dict[str, Any]]:
        """列出镜像内容"""
        pass

    # ==================== Policy Operations ====================

    @abstractmethod
    async def list_policies(self) -> List[NbuPolicyInfo]:
        """获取策略列表"""
        pass
