"""NBU Mock Data Service - 提供逼真的NBU模拟数据"""
import random
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from app.nbu.base import NbuJobInfo, NbuImageInfo, NbuPolicyInfo


class MockNbuService:
    """Mock NBU服务 - 生成真实的NBU术语数据"""

    CLIENTS = [
        'prod-db-01', 'prod-db-02', 'prod-app-01', 'prod-app-02', 'prod-web-01',
        'prod-web-02', 'dev-server-01', 'dev-server-02', 'test-env-01', 'file-server-01',
        'mail-server-01', 'erp-server-01', 'sap-server-01', 'oracle-db-01', 'sql-db-01',
    ]

    POLICIES = [
        'POLICY_DB_FULL_DAILY', 'POLICY_APP_INCR_HOURLY', 'POLICY_WEB_FULL_WEEKLY',
        'POLICY_FILE_INCR_DAILY', 'POLICY_MAIL_FULL_WEEKLY', 'POLICY_ERP_FULL_DAILY',
        'POLICY_SAP_INCR_HOURLY', 'POLICY_ORACLE_ARCHIVE', 'POLICY_SYSTEM_FULL_WEEKLY',
    ]

    SCHEDULES = ['Daily-Full', 'Hourly-Incremental', 'Weekly-Full', 'Monthly-Full', 'Daily-Incremental']

    STORAGE_UNITS = [
        'AdvancedDisk-5240-01', 'AdvancedDisk-5240-02', 'MSDP-Pool-01',
        'BasicDisk-01', 'DataDomain-DD6300',
    ]

    RETENTION_LEVELS = ['2 weeks', '1 month', '3 months', '6 months', '1 year', '7 years']

    STATUSES = ['active', 'completed', 'completed', 'completed', 'failed', 'suspended']
    STATUS_CODES = {'active': 1, 'completed': 0, 'failed': 6, 'suspended': 8, 'canceled': 24}
    BACKUP_TYPES = ['Full', 'Incremental', 'Differential']

    def __init__(self):
        self._jobs_cache: Optional[List[Dict]] = None

    def _generate_jobs(self, count: int = 200) -> List[Dict]:
        jobs = []
        for i in range(count):
            status = self.STATUSES[i % len(self.STATUSES)]
            start = datetime.now() - timedelta(hours=random.randint(0, 48), minutes=random.randint(0, 59))
            duration = random.randint(5, 180)
            end = start + timedelta(minutes=duration) if status != 'active' else None
            jobs.append({
                'job_id': 100000 + i,
                'policy_name': self.POLICIES[i % len(self.POLICIES)],
                'schedule_name': self.SCHEDULES[i % len(self.SCHEDULES)],
                'client_name': self.CLIENTS[i % len(self.CLIENTS)],
                'status': status,
                'status_code': self.STATUS_CODES.get(status, 0),
                'job_type': self.BACKUP_TYPES[i % len(self.BACKUP_TYPES)],
                'kb_written': random.randint(1000000, 500000000),
                'files_backed_up': random.randint(100, 500000),
                'start_time': start.strftime('%Y-%m-%d %H:%M:%S'),
                'end_time': end.strftime('%Y-%m-%d %H:%M:%S') if end else None,
                'retention_level': self.RETENTION_LEVELS[i % len(self.RETENTION_LEVELS)],
                'storage_unit': self.STORAGE_UNITS[i % len(self.STORAGE_UNITS)],
                'try_id': random.randint(1, 3),
            })
        return jobs

    def _get_jobs(self) -> List[Dict]:
        if self._jobs_cache is None:
            self._jobs_cache = self._generate_jobs()
        return self._jobs_cache

    def list_jobs(self, status=None, client_name=None, policy_name=None, page=1, page_size=20) -> Dict:
        jobs = self._get_jobs()
        if status and status != 'all':
            jobs = [j for j in jobs if j['status'] == status]
        if client_name:
            jobs = [j for j in jobs if client_name.lower() in j['client_name'].lower()]
        if policy_name:
            jobs = [j for j in jobs if policy_name.lower() in j['policy_name'].lower()]
        total = len(jobs)
        start = (page - 1) * page_size
        items = jobs[start:start + page_size]
        return {'items': items, 'total': total, 'page': page, 'pageSize': page_size}

    def get_job_detail(self, job_id: int) -> Optional[Dict]:
        jobs = self._get_jobs()
        for j in jobs:
            if j['job_id'] == job_id:
                return j
        return None

    def cancel_job(self, job_id: int) -> Dict:
        jobs = self._get_jobs()
        for j in jobs:
            if j['job_id'] == job_id and j['status'] == 'active':
                j['status'] = 'canceled'
                j['status_code'] = 24
                return {'code': 0, 'message': '任务已取消'}
        return {'code': 400, 'message': '无法取消该任务'}

    def suspend_job(self, job_id: int) -> Dict:
        jobs = self._get_jobs()
        for j in jobs:
            if j['job_id'] == job_id and j['status'] == 'active':
                j['status'] = 'suspended'
                j['status_code'] = 8
                return {'code': 0, 'message': '任务已暂停'}
        return {'code': 400, 'message': '无法暂停该任务'}

    def resume_job(self, job_id: int) -> Dict:
        jobs = self._get_jobs()
        for j in jobs:
            if j['job_id'] == job_id and j['status'] == 'suspended':
                j['status'] = 'active'
                j['status_code'] = 1
                return {'code': 0, 'message': '任务已恢复'}
        return {'code': 400, 'message': '无法恢复该任务'}

    def list_images(self, client_name=None, policy_name=None, page=1, page_size=20) -> Dict:
        images = self._generate_images(150)
        if client_name:
            images = [i for i in images if client_name.lower() in i['client_name'].lower()]
        if policy_name:
            images = [i for i in images if policy_name.lower() in i['policy_name'].lower()]
        total = len(images)
        start = (page - 1) * page_size
        return {'items': images[start:start + page_size], 'total': total, 'page': page, 'pageSize': page_size}

    def _generate_images(self, count: int) -> List[Dict]:
        images = []
        for i in range(count):
            backup_time = datetime.now() - timedelta(days=random.randint(0, 90))
            exp_days = random.randint(14, 365)
            statuses = ['active', 'active', 'active', 'expired', 'suspended']
            images.append({
                'id': i + 1,
                'media_id': f"{chr(65 + i % 26)}{chr(65 + (i + 3) % 26)}{1000 + i}",
                'policy_name': self.POLICIES[i % len(self.POLICIES)],
                'client_name': self.CLIENTS[i % len(self.CLIENTS)],
                'backup_time': backup_time.strftime('%Y-%m-%d %H:%M:%S'),
                'expires_at': (backup_time + timedelta(days=exp_days)).strftime('%Y-%m-%d %H:%M:%S'),
                'size': random.randint(10000000, 500000000),
                'files': random.randint(500, 1000000),
                'copy_number': (i % 2) + 1,
                'fragment_number': random.randint(1, 4),
                'storage_unit': self.STORAGE_UNITS[i % len(self.STORAGE_UNITS)],
                'backup_type': self.BACKUP_TYPES[i % len(self.BACKUP_TYPES)],
                'status': statuses[i % len(statuses)],
            })
        return images

    def get_image_detail(self, image_id: str) -> Optional[Dict]:
        images = self._generate_images(150)
        for img in images:
            if str(img['id']) == str(image_id) or img['media_id'] == image_id:
                return img
        return None

    def list_image_contents(self, image_id: str) -> List[Dict]:
        return [
            {'path': f'/data/backup/{self.CLIENTS[i % len(self.CLIENTS)]}/dir_{i}/', 'files': random.randint(100, 10000), 'size': random.randint(100000, 10000000)}
            for i in range(20)
        ]

    def list_policies(self) -> List[Dict]:
        return [
            {
                'policy_name': p,
                'policy_type': 'MS-Windows' if 'FILE' in p else 'Oracle' if 'ORACLE' in p else 'NDMP' if 'SAP' in p else 'MS-SQL' if 'SQL' in p else 'Standard',
                'client_list': random.sample(self.CLIENTS, random.randint(2, 5)),
                'schedule_list': random.sample(self.SCHEDULES, random.randint(1, 3)),
                'storage_unit': self.STORAGE_UNITS[0],
                'retention_level': self.RETENTION_LEVELS[0],
                'active': True,
            }
            for p in self.POLICIES
        ]
