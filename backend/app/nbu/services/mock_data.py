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

    # ==================== Storage ====================
    def get_storage_units(self) -> List[Dict]:
        return [
            {'id': 1, 'name': 'AdvancedDisk-5240-01', 'type': 'AdvancedDisk', 'totalCapacityGB': 50000, 'usedCapacityGB': 32500, 'status': 'active', 'slp': 'SLP-Gold-30D', 'mediaServer': 'nbu-media-01'},
            {'id': 2, 'name': 'AdvancedDisk-5240-02', 'type': 'AdvancedDisk', 'totalCapacityGB': 50000, 'usedCapacityGB': 41000, 'status': 'active', 'slp': 'SLP-Gold-30D', 'mediaServer': 'nbu-media-01'},
            {'id': 3, 'name': 'MSDP-Pool-01', 'type': 'MSDP', 'totalCapacityGB': 200000, 'usedCapacityGB': 98000, 'status': 'active', 'slp': 'SLP-Silver-14D', 'mediaServer': 'nbu-media-01'},
            {'id': 4, 'name': 'MSDP-Pool-02', 'type': 'MSDP', 'totalCapacityGB': 200000, 'usedCapacityGB': 172000, 'status': 'active', 'slp': 'SLP-Silver-14D', 'mediaServer': 'nbu-media-02'},
            {'id': 5, 'name': 'BasicDisk-01', 'type': 'Disk', 'totalCapacityGB': 10000, 'usedCapacityGB': 3200, 'status': 'active', 'slp': 'SLP-Bronze-7D', 'mediaServer': 'nbu-media-02'},
            {'id': 6, 'name': 'DataDomain-DD6300', 'type': 'AdvancedDisk', 'totalCapacityGB': 500000, 'usedCapacityGB': 215000, 'status': 'active', 'slp': 'SLP-Platinum-90D', 'mediaServer': 'nbu-media-01'},
            {'id': 7, 'name': 'Tape-Library-01', 'type': 'Tape', 'totalCapacityGB': 1000000, 'usedCapacityGB': 450000, 'status': 'active', 'slp': 'SLP-Archive-1Y', 'mediaServer': 'nbu-media-03'},
        ]

    def get_disk_pools(self) -> List[Dict]:
        return [
            {'id': 1, 'name': 'DiskPool-5240-Primary', 'server': 'nbu-media-01', 'totalCapacityGB': 100000, 'usedCapacityGB': 73500, 'highWaterMark': 85, 'status': 'warning'},
            {'id': 2, 'name': 'MSDP-Pool-Primary', 'server': 'nbu-media-01', 'totalCapacityGB': 200000, 'usedCapacityGB': 98000, 'highWaterMark': 90, 'status': 'healthy'},
            {'id': 3, 'name': 'MSDP-Pool-Secondary', 'server': 'nbu-media-02', 'totalCapacityGB': 200000, 'usedCapacityGB': 172000, 'highWaterMark': 85, 'status': 'critical'},
        ]

    def get_media_servers(self) -> List[Dict]:
        return [
            {'id': 1, 'name': 'nbu-media-01', 'status': 'online', 'storageUnitCount': 4, 'lastActivity': datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'os': 'RHEL 8.6', 'version': '10.1.1'},
            {'id': 2, 'name': 'nbu-media-02', 'status': 'online', 'storageUnitCount': 3, 'lastActivity': datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'os': 'RHEL 8.6', 'version': '10.1.1'},
            {'id': 3, 'name': 'nbu-media-03', 'status': 'online', 'storageUnitCount': 2, 'lastActivity': datetime.now().strftime('%Y-%m-%d %H:%M:%S'), 'os': 'Windows Server 2022', 'version': '10.1.1'},
        ]

    def get_storage_trend(self, days: int = 30) -> List[Dict]:
        return [
            {'date': (datetime.now() - timedelta(days=i)).strftime('%m-%d'), 'used': 900000 + random.randint(0, 80000) + i * 1500, 'total': 1820000}
            for i in range(days - 1, -1, -1)
        ]

    # ==================== Clients ====================
    def get_clients(self) -> List[Dict]:
        os_list = ['RHEL 8.6', 'Ubuntu 22.04', 'Windows Server 2022', 'CentOS 7.9', 'Oracle Linux 8', 'SLES 15 SP4', 'AIX 7.3']
        statuses = ['online', 'online', 'online', 'online', 'online', 'online', 'online', 'online', 'online', 'offline', 'error', 'error']
        return [
            {
                'id': i + 1, 'hostname': c, 'ip': f'10.0.{random.randint(1, 4)}.{10 + i}',
                'os': os_list[i % len(os_list)], 'nbuVersion': '10.1.1',
                'status': statuses[i % len(statuses)],
                'lastBackup': (datetime.now() - timedelta(hours=random.randint(0, 72))).strftime('%Y-%m-%d %H:%M:%S'),
                'policyCount': random.randint(1, 4), 'totalDataGB': random.randint(100, 6000),
            }
            for i, c in enumerate(self.CLIENTS)
        ]

    def get_client_detail(self, hostname: str) -> Optional[Dict]:
        clients = self.get_clients()
        for c in clients:
            if c['hostname'] == hostname:
                c['policies'] = random.sample(self.POLICIES, random.randint(1, 3))
                c['recentBackups'] = [
                    {'time': (datetime.now() - timedelta(hours=i * 6)).strftime('%Y-%m-%d %H:%M:%S'), 'type': 'Full' if i % 3 == 0 else 'Incremental', 'status': 'completed' if random.random() > 0.2 else 'failed', 'dataGB': round(random.uniform(10, 500), 1)}
                    for i in range(5)
                ]
                return c
        return None

    def test_client_connection(self, hostname: str) -> Dict:
        return {'hostname': hostname, 'success': random.random() > 0.3, 'latency': f'{random.randint(1, 50)}ms', 'message': '连接成功' if random.random() > 0.3 else '连接超时'}

    # ==================== Policies ====================
    def get_policies(self) -> List[Dict]:
        types = ['Standard', 'Oracle', 'MSSQL', 'Standard', 'Standard', 'MSSQL', 'Standard', 'Oracle', 'Standard']
        health = ['normal', 'normal', 'error', 'normal', 'normal', 'error', 'normal', 'normal', 'warning']
        return [
            {
                'id': i + 1, 'name': p, 'type': types[i % len(types)],
                'clientCount': random.randint(1, 5), 'scheduleCount': random.randint(1, 3),
                'retention': self.RETENTION_LEVELS[i % len(self.RETENTION_LEVELS)],
                'status': 'active' if i < 8 else 'inactive',
                'lastSuccessBackup': (datetime.now() - timedelta(hours=random.randint(0, 72))).strftime('%Y-%m-%d %H:%M:%S'),
                'healthStatus': health[i % len(health)],
                'storageUnit': self.STORAGE_UNITS[i % len(self.STORAGE_UNITS)],
            }
            for i, p in enumerate(self.POLICIES)
        ]

    def get_policy_detail(self, name: str) -> Optional[Dict]:
        policies = self.get_policies()
        for p in policies:
            if p['name'] == name:
                p['clients'] = random.sample(self.CLIENTS, p['clientCount'])
                p['schedules'] = [
                    {'name': s, 'type': 'Full' if 'Full' in s else 'Incremental', 'frequency': '每天 02:00', 'window': '02:00-06:00'}
                    for s in random.sample(self.SCHEDULES, p['scheduleCount'])
                ]
                return p
        return None

    def check_policy_health(self, name: str) -> Dict:
        return {'name': name, 'healthy': random.random() > 0.3, 'lastSuccess': (datetime.now() - timedelta(hours=random.randint(0, 48))).strftime('%Y-%m-%d %H:%M:%S'), 'issues': [] if random.random() > 0.3 else ['超过24小时未成功执行']}

    # ==================== Alerts ====================
    def get_alerts(self) -> List[Dict]:
        levels = ['critical', 'critical', 'warning', 'warning', 'warning', 'info', 'info', 'info']
        types = ['任务失败', '客户端离线', '存储容量不足', '介质过期', '许可证到期', '策略异常']
        statuses = ['pending', 'pending', 'acknowledged', 'resolved']
        contents = [
            'P550-comm-front-01 客户端连续3天备份失败',
            'erp-server-01 客户端已离线超过72小时',
            'DiskPool-01 存储使用率达85%',
            '12盘磁带介质将在30天后过期',
            'NBU Enterprise License 将在90天后到期',
            'POLICY_WEB_FULL_WEEKLY 策略超过24小时未成功执行',
        ]
        return [
            {
                'id': i + 1, 'level': levels[i % len(levels)],
                'type': types[i % len(types)], 'content': contents[i % len(contents)],
                'source': 'prod-monitor', 'createdAt': (datetime.now() - timedelta(hours=i * 3)).strftime('%Y-%m-%d %H:%M:%S'),
                'status': statuses[i % len(statuses)], 'note': '',
            }
            for i in range(12)
        ]

    def get_alert_statistics(self) -> Dict:
        alerts = self.get_alerts()
        today = datetime.now().strftime('%Y-%m-%d')
        return {
            'todayNew': len([a for a in alerts if a['createdAt'].startswith(today)]) or 5,
            'pending': len([a for a in alerts if a['status'] == 'pending']),
            'resolved': len([a for a in alerts if a['status'] == 'resolved']),
            'critical': len([a for a in alerts if a['level'] == 'critical' and a['status'] != 'resolved']),
        }

    def get_alert_trend(self, days: int = 7) -> List[Dict]:
        return [
            {'date': (datetime.now() - timedelta(days=i)).strftime('%m-%d'), 'critical': random.randint(0, 3), 'warning': random.randint(2, 6), 'info': random.randint(1, 4)}
            for i in range(days - 1, -1, -1)
        ]

    def acknowledge_alert(self, alert_id: int, note: str, username: str) -> bool:
        return True

    def resolve_alert(self, alert_id: int, note: str, username: str) -> bool:
        return True

    # ==================== Reports ====================
    def get_report_templates(self) -> List[Dict]:
        return [
            {'id': 1, 'name': '每日备份摘要报表', 'description': '展示每日备份任务执行情况', 'type': 'daily', 'metrics': ['成功率', '数据量', '任务耗时', '失败任务']},
            {'id': 2, 'name': '周度SLA达成率报表', 'description': '统计各策略SLA达成情况', 'type': 'weekly', 'metrics': ['SLA达成率', '窗口内完成率', '策略合规性']},
            {'id': 3, 'name': '存储容量趋势报表', 'description': '展示存储使用趋势和容量预测', 'type': 'monthly', 'metrics': ['容量使用率', '增长率', '预测到期日']},
            {'id': 4, 'name': '客户端合规检查报表', 'description': '检查各客户端是否按计划执行备份', 'type': 'custom', 'metrics': ['合规率', '异常客户端', '漏备次数']},
        ]

    def generate_report(self, template_id: int, start_date: str, end_date: str, clients: Optional[List[str]] = None) -> Dict:
        return {
            'reportId': f'RPT-{datetime.now().strftime("%Y%m%d%H%M%S")}',
            'templateId': template_id,
            'startDate': start_date, 'endDate': end_date,
            'generatedAt': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'rows': [
                {'date': (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d'), 'client': self.CLIENTS[i % len(self.CLIENTS)], 'policy': self.POLICIES[i % len(self.POLICIES)], 'status': '成功' if random.random() > 0.15 else '失败', 'dataGB': round(random.uniform(10, 500), 1), 'duration': f'{random.randint(5, 120)}分钟'}
                for i in range(15)
            ],
        }

    def export_report(self, report_id: str, format: str) -> Dict:
        return {'reportId': report_id, 'format': format, 'downloadUrl': f'/api/v1/reports/download/{report_id}', 'expiresAt': (datetime.now() + timedelta(hours=1)).strftime('%Y-%m-%d %H:%M:%S')}

    def get_recent_reports(self) -> List[Dict]:
        return [
            {'id': f'RPT-{i}', 'name': ['每日备份摘要报表', '周度SLA达成率报表', '存储容量趋势报表', '客户端合规检查报表'][i % 4], 'time': (datetime.now() - timedelta(days=i)).strftime('%Y-%m-%d %H:%M:%S'), 'status': '已完成', 'format': ['PDF', 'Excel', 'CSV'][i % 3]}
            for i in range(5)
        ]
