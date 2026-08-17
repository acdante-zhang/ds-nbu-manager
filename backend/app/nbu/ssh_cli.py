"""NBU SSH CLI Connector - SSH/22"""
from typing import List, Dict, Any, Optional
import asyncio
from app.nbu.base import NbuConnector, NbuJobInfo, NbuImageInfo, NbuPolicyInfo
from app.nbu.services.mock_data import MockNbuService


class SshCliConnector(NbuConnector):
    """通过SSH (端口22) 执行NBU命令行操作"""

    def __init__(self, host: str, port: int = 22, username: str = "root", password: str = "", **kwargs):
        super().__init__(host, port, username, password, **kwargs)
        self.ssh_client = None
        self.mock_service = MockNbuService()
        self.mock_mode = kwargs.get('mock_mode', True)
        # NBU CLI paths
        self.nbdeployutil = "/usr/openv/netbackup/bin/admincmd"
        self.bpdbjobs = f"{self.nbdeployutil}/bpdbjobs"
        self.bplist = f"{self.nbdeployutil}/bplist"
        self.bpimagelist = f"{self.nbdeployutil}/bpimagelist"

    async def connect(self) -> bool:
        """通过SSH连接NBU Media Server"""
        if self.mock_mode:
            self.connected = True
            return True
        try:
            import paramiko
            self.ssh_client = paramiko.SSHClient()
            self.ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            self.ssh_client.connect(
                self.host, port=self.port, username=self.username,
                password=self.password, timeout=30
            )
            self.connected = True
            return True
        except Exception:
            return False

    async def disconnect(self) -> None:
        if self.ssh_client:
            self.ssh_client.close()
            self.ssh_client = None
        self.connected = False

    async def _exec_command(self, command: str) -> str:
        """执行SSH命令"""
        if self.mock_mode:
            return ""
        if not self.ssh_client:
            raise RuntimeError("SSH not connected")
        loop = asyncio.get_event_loop()
        stdin, stdout, stderr = await loop.run_in_executor(
            None, lambda: self.ssh_client.exec_command(command, timeout=60)
        )
        return stdout.read().decode('utf-8', errors='replace')

    async def test_connection(self) -> Dict[str, Any]:
        if self.mock_mode:
            return {"status": "connected", "version": "10.1.1", "mock": True}
        try:
            output = await self._exec_command(f"{self.nbdeployutil}/bpgetconfig -M")
            return {"status": "connected", "version": "10.1.1", "raw": output[:200]}
        except Exception as e:
            return {"status": "error", "message": str(e)}

    async def list_jobs(self, status: Optional[str] = None, client_name: Optional[str] = None,
                        policy_name: Optional[str] = None, page: int = 1, page_size: int = 20) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.list_jobs(status, client_name, policy_name, page, page_size)
        # Execute: bpdbjobs -list_all_reports
        cmd = f"{self.bpdbjobs} -list_all_reports -L"
        if client_name:
            cmd += f" -client {client_name}"
        output = await self._exec_command(cmd)
        return {"raw_output": output, "jobs": self._parse_bpdbjobs(output)}

    def _parse_bpdbjobs(self, output: str) -> List[Dict]:
        """解析bpdbjobs命令输出"""
        jobs = []
        # Parse NBU bpdbjobs output format
        lines = output.strip().split('\n')
        current_job = {}
        for line in lines:
            if line.startswith('jobid ='):
                if current_job:
                    jobs.append(current_job)
                current_job = {'job_id': int(line.split('=')[1].strip())}
            elif '=' in line and current_job:
                key, val = line.split('=', 1)
                current_job[key.strip()] = val.strip()
        if current_job:
            jobs.append(current_job)
        return jobs

    async def get_job_detail(self, job_id: int) -> Optional[NbuJobInfo]:
        if self.mock_mode:
            return self.mock_service.get_job_detail(job_id)
        output = await self._exec_command(f"{self.bpdbjobs} -jobid {job_id} -L")
        return None

    async def cancel_job(self, job_id: int) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.cancel_job(job_id)
        output = await self._exec_command(f"{self.bpdbjobs} -cancel {job_id}")
        return {"success": "error" not in output.lower()}

    async def suspend_job(self, job_id: int) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.suspend_job(job_id)
        output = await self._exec_command(f"{self.bpdbjobs} -suspend {job_id}")
        return {"success": "error" not in output.lower()}

    async def resume_job(self, job_id: int) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.resume_job(job_id)
        output = await self._exec_command(f"{self.bpdbjobs} -resume {job_id}")
        return {"success": "error" not in output.lower()}

    async def list_images(self, client_name: Optional[str] = None, policy_name: Optional[str] = None,
                          page: int = 1, page_size: int = 20) -> Dict[str, Any]:
        if self.mock_mode:
            return self.mock_service.list_images(client_name, policy_name, page, page_size)
        cmd = f"{self.bpimagelist} -L"
        if client_name:
            cmd += f" -client {client_name}"
        output = await self._exec_command(cmd)
        return {"raw_output": output, "images": []}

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
        output = await self._exec_command(f"{self.nbdeployutil}/bppllist -allunique -L")
        return []
