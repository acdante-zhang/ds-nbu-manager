"""NBU REST API Connector - HTTP/1556"""
from typing import List, Dict, Any, Optional
import httpx
from app.nbu.base import NbuConnector, NbuJobInfo, NbuImageInfo, NbuPolicyInfo
from app.nbu.services.mock_data import MockNbuService


class RestApiConnector(NbuConnector):
    """通过REST API (端口1556) 连接NBU Master Server"""

    def __init__(self, host: str, port: int = 1556, username: str = "", password: str = "", **kwargs):
        super().__init__(host, port, username, password, **kwargs)
        self.base_url = f"https://{host}:{port}/netbackup"
        self.access_token: Optional[str] = None
        self.client = httpx.AsyncClient(verify=False, timeout=30)
        self.mock_service = MockNbuService()
        self.mock_mode = kwargs.get('mock_mode', True)

    async def connect(self) -> bool:
        """通过NBU REST API获取访问令牌"""
        if self.mock_mode:
            self.connected = True
            return True
        try:
            response = await self.client.post(
                f"{self.base_url}/v1/authorize",
                json={"domainType": 1, "userName": self.username, "password": self.password}
            )
            if response.status_code == 201:
                data = response.json()
                self.access_token = data.get("token")
                self.connected = True
                return True
            return False
        except Exception:
            return False

    async def disconnect(self) -> None:
        self.access_token = None
        self.connected = False
        await self.client.aclose()

    async def test_connection(self) -> Dict[str, Any]:
        if self.mock_mode:
            return {"status": "connected", "version": "10.1.1", "mock": True}
        try:
            headers = {"Authorization": f"Bearer {self.access_token}"}
            response = await self.client.get(f"{self.base_url}/metaflow/v1/servers", headers=headers)
            return {"status": "connected" if response.status_code == 200 else "error", "version": "10.1.1"}
        except Exception as e:
            return {"status": "error", "message": str(e)}

    def _headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/vnd.netbackup+json;version=4",
        }

    async def list_jobs(self, status: Optional[str] = None, client_name: Optional[str] = None,
                        policy_name: Optional[str] = None, page: int = 1, page_size: int = 20) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.list_jobs(status, client_name, policy_name, page, page_size)
        params = {"page[offset]": (page - 1) * page_size, "page[limit]": page_size}
        if status:
            params["filter"] = f"status eq '{status}'"
        response = await self.client.get(f"{self.base_url}/activity/v1/jobs", headers=self._headers(), params=params)
        return response.json() if response.status_code == 200 else {}

    async def get_job_detail(self, job_id: int) -> Optional[NbuJobInfo]:
        if self.mock_mode:
            return self.mock_service.get_job_detail(job_id)
        response = await self.client.get(f"{self.base_url}/activity/v1/jobs/{job_id}", headers=self._headers())
        return None

    async def cancel_job(self, job_id: int) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.cancel_job(job_id)
        response = await self.client.post(f"{self.base_url}/activity/v1/jobs/{job_id}/cancel", headers=self._headers())
        return {"success": response.status_code == 204}

    async def suspend_job(self, job_id: int) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.suspend_job(job_id)
        response = await self.client.post(f"{self.base_url}/activity/v1/jobs/{job_id}/suspend", headers=self._headers())
        return {"success": response.status_code == 204}

    async def resume_job(self, job_id: int) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.resume_job(job_id)
        response = await self.client.post(f"{self.base_url}/activity/v1/jobs/{job_id}/resume", headers=self._headers())
        return {"success": response.status_code == 204}

    async def list_images(self, client_name: Optional[str] = None, policy_name: Optional[str] = None,
                          page: int = 1, page_size: int = 20) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.list_images(client_name, policy_name, page, page_size)
        params = {"page[offset]": (page - 1) * page_size, "page[limit]": page_size}
        response = await self.client.get(f"{self.base_url}/catalog/v1/images", headers=self._headers(), params=params)
        return response.json() if response.status_code == 200 else {}

    async def get_image_detail(self, image_id: str) -> Optional[NbuImageInfo]:
        if self.mock_mode:
            return self.mock_service.get_image_detail(image_id)
        return None

    async def list_image_contents(self, image_id: str) -> List[Dict[str, Any]]:
        if self.mock_mode:
            return self.mock_service.list_image_contents(image_id)
        return []

    async def list_policies(self) -> List[NbuPolicyInfo]:
        if self.mock_mode:
            return self.mock_service.list_policies()
        response = await self.client.get(f"{self.base_url}/config/v1/policies", headers=self._headers())
        return []
