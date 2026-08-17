import dayjs from 'dayjs';

// ==================== Types ====================
export interface UserInfo {
  id: number;
  username: string;
  realName: string;
  email: string;
  role: string;
  permissions: string[];
  avatar?: string;
  password?: string;
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface NbuJob {
  id: number;
  jobId: number;
  policyName: string;
  scheduleName: string;
  clientName: string;
  status: 'active' | 'completed' | 'failed' | 'suspended' | 'canceled';
  statusCode: number;
  type: 'Full' | 'Incremental' | 'Differential';
  kbWritten: number;
  filesBackedUp: number;
  startTime: string;
  endTime: string | null;
  retentionLevel: string;
  storageUnit: string;
  tryId: number;
}

export interface CatalogImage {
  id: number;
  mediaId: string;
  policyName: string;
  clientName: string;
  backupTime: string;
  expiresAt: string;
  size: number;
  files: number;
  copyNumber: number;
  fragmentNumber: number;
  storageUnit: string;
  backupType: 'Full' | 'Incremental' | 'Differential';
  status: 'active' | 'expired' | 'suspended';
}

export interface AuditLogEntry {
  id: number;
  userId: number;
  username: string;
  action: string;
  resource: string;
  detail: string;
  ipAddress: string;
  createdAt: string;
  result: 'success' | 'failure';
}

export interface NbuConnection {
  id: number;
  name: string;
  host: string;
  port: number;
  type: 'rest_api' | 'ssh_cli';
  username: string;
  status: 'connected' | 'disconnected' | 'error';
  version: string;
  lastSync: string;
  mockMode: boolean;
}

export interface DashboardStats {
  todayJobs: number;
  successRate: number;
  failedCount: number;
  totalDataGB: number;
  trendData: { date: string; success: number; failed: number }[];
  volumeData: { name: string; value: number }[];
  clientDistribution: { name: string; value: number }[];
}

// ==================== Mock Users ====================
export const mockUsers: (UserInfo & { password: string })[] = [
  {
    id: 1, username: 'admin', password: 'admin123', realName: '系统管理员',
    email: 'admin@nbu.local', role: 'admin',
    permissions: ['job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume', 'job:delete',
      'catalog:query', 'catalog:export', 'content:view', 'system:config', 'user:manage', 'role:manage', 'audit:view'],
  },
  {
    id: 2, username: 'backup_admin', password: 'backup123', realName: '张备份',
    email: 'zhangbeifen@nbu.local', role: 'backup_admin',
    permissions: ['job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume',
      'catalog:query', 'catalog:export', 'content:view', 'system:config'],
  },
  {
    id: 3, username: 'operator', password: 'oper123', realName: '李操作',
    email: 'licaouzuo@nbu.local', role: 'operator',
    permissions: ['job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume',
      'catalog:query', 'content:view'],
  },
  {
    id: 4, username: 'auditor', password: 'audit123', realName: '王审计',
    email: 'wangshenji@nbu.local', role: 'auditor',
    permissions: ['job:list', 'job:detail', 'catalog:query', 'content:view', 'audit:view'],
  },
  {
    id: 5, username: 'user', password: 'user123', realName: '赵普通',
    email: 'zhaoputong@nbu.local', role: 'user',
    permissions: ['job:list', 'job:detail', 'catalog:query', 'content:view'],
  },
];

// ==================== Mock NBU Clients ====================
const nbuClients = [
  'prod-db-01', 'prod-db-02', 'prod-app-01', 'prod-app-02', 'prod-web-01',
  'prod-web-02', 'dev-server-01', 'dev-server-02', 'test-env-01', 'file-server-01',
  'mail-server-01', 'erp-server-01', 'sap-server-01', 'oracle-db-01', 'sql-db-01',
];

const policyNames = [
  'POLICY_DB_FULL_DAILY', 'POLICY_APP_INCR_HOURLY', 'POLICY_WEB_FULL_WEEKLY',
  'POLICY_FILE_INCR_DAILY', 'POLICY_MAIL_FULL_WEEKLY', 'POLICY_ERP_FULL_DAILY',
  'POLICY_SAP_INCR_HOURLY', 'POLICY_ORACLE_ARCHIVE', 'POLICY_SYSTEM_FULL_WEEKLY',
];

const scheduleNames = [
  'Daily-Full', 'Hourly-Incremental', 'Weekly-Full', 'Monthly-Full',
  'Daily-Incremental', 'Weekend-Full',
];

const storageUnits = [
  'AdvancedDisk-5240-01', 'AdvancedDisk-5240-02', 'MSDP-Pool-01',
  'BasicDisk-01', 'DataDomain-DD6300',
];

const retentionLevels = [
  '2 weeks', '1 month', '3 months', '6 months', '1 year', '7 years',
];

// ==================== Mock Jobs ====================
function generateMockJobs(count: number): NbuJob[] {
  const statuses: NbuJob['status'][] = ['active', 'completed', 'failed', 'suspended', 'completed', 'completed'];
  const types: NbuJob['type'][] = ['Full', 'Incremental', 'Differential'];
  const jobs: NbuJob[] = [];

  for (let i = 0; i < count; i++) {
    const status = statuses[i % statuses.length];
    const startTime = dayjs().subtract(Math.floor(Math.random() * 24), 'hour').subtract(Math.floor(Math.random() * 60), 'minute');
    const duration = Math.floor(Math.random() * 120) + 5;
    const endTime = status === 'active' ? null : startTime.add(duration, 'minute').format('YYYY-MM-DD HH:mm:ss');
    const kbWritten = Math.floor(Math.random() * 500000000) + 1000000;

    jobs.push({
      id: i + 1,
      jobId: 100000 + i,
      policyName: policyNames[i % policyNames.length],
      scheduleName: scheduleNames[i % scheduleNames.length],
      clientName: nbuClients[i % nbuClients.length],
      status,
      statusCode: status === 'completed' ? 0 : status === 'failed' ? 6 : status === 'active' ? 1 : status === 'suspended' ? 8 : 24,
      type: types[i % types.length],
      kbWritten,
      filesBackedUp: Math.floor(Math.random() * 500000) + 100,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime,
      retentionLevel: retentionLevels[i % retentionLevels.length],
      storageUnit: storageUnits[i % storageUnits.length],
      tryId: Math.floor(Math.random() * 3) + 1,
    });
  }
  return jobs;
}

export const mockJobs: NbuJob[] = generateMockJobs(200);

// ==================== Mock Catalog Images ====================
function generateMockImages(count: number): CatalogImage[] {
  const images: CatalogImage[] = [];
  const backupTypes: CatalogImage['backupType'][] = ['Full', 'Incremental', 'Differential'];
  const imageStatuses: CatalogImage['status'][] = ['active', 'active', 'active', 'expired', 'suspended'];

  for (let i = 0; i < count; i++) {
    const backupTime = dayjs().subtract(Math.floor(Math.random() * 90), 'day');
    const expDays = Math.floor(Math.random() * 365) + 14;
    images.push({
      id: i + 1,
      mediaId: `${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(65 + ((i + 3) % 26))}${String(1000 + i)}`,
      policyName: policyNames[i % policyNames.length],
      clientName: nbuClients[i % nbuClients.length],
      backupTime: backupTime.format('YYYY-MM-DD HH:mm:ss'),
      expiresAt: backupTime.add(expDays, 'day').format('YYYY-MM-DD HH:mm:ss'),
      size: Math.floor(Math.random() * 500000000) + 10000000,
      files: Math.floor(Math.random() * 1000000) + 500,
      copyNumber: (i % 2) + 1,
      fragmentNumber: Math.floor(Math.random() * 4) + 1,
      storageUnit: storageUnits[i % storageUnits.length],
      backupType: backupTypes[i % backupTypes.length],
      status: imageStatuses[i % imageStatuses.length],
    });
  }
  return images;
}

export const mockImages: CatalogImage[] = generateMockImages(150);

// ==================== Mock Audit Logs ====================
const auditActions = [
  { action: '登录系统', resource: 'auth', detail: '用户登录成功' },
  { action: '取消任务', resource: 'job', detail: '取消备份任务 Job#100042' },
  { action: '暂停任务', resource: 'job', detail: '暂停备份任务 Job#100038' },
  { action: '恢复任务', resource: 'job', detail: '恢复备份任务 Job#100038' },
  { action: '查询Catalog', resource: 'catalog', detail: '查询客户端 prod-db-01 的备份镜像' },
  { action: '导出Catalog', resource: 'catalog', detail: '导出Catalog查询结果' },
  { action: '修改用户', resource: 'user', detail: '修改用户 operator 的角色' },
  { action: '创建角色', resource: 'role', detail: '创建角色"只读用户"' },
  { action: '修改配置', resource: 'system', detail: '修改NBU连接配置 nbu-master-01' },
  { action: '删除任务', resource: 'job', detail: '删除过期任务记录' },
];

function generateMockAuditLogs(count: number): AuditLogEntry[] {
  const logs: AuditLogEntry[] = [];
  for (let i = 0; i < count; i++) {
    const act = auditActions[i % auditActions.length];
    const user = mockUsers[i % mockUsers.length];
    logs.push({
      id: i + 1,
      userId: user.id,
      username: user.username,
      action: act.action,
      resource: act.resource,
      detail: act.detail,
      ipAddress: `192.168.${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 254) + 1}`,
      createdAt: dayjs().subtract(i * 15, 'minute').format('YYYY-MM-DD HH:mm:ss'),
      result: Math.random() > 0.05 ? 'success' : 'failure',
    });
  }
  return logs;
}

export const mockAuditLogs: AuditLogEntry[] = generateMockAuditLogs(300);

// ==================== Mock NBU Connections ====================
export const mockConnections: NbuConnection[] = [
  {
    id: 1, name: 'NBU-Master-01 (5240一体机)', host: '10.0.1.100', port: 1556,
    type: 'rest_api', username: 'admin', status: 'connected', version: '10.1.1',
    lastSync: dayjs().subtract(5, 'minute').format('YYYY-MM-DD HH:mm:ss'), mockMode: true,
  },
  {
    id: 2, name: 'NBU-Media-01', host: '10.0.1.101', port: 22,
    type: 'ssh_cli', username: 'root', status: 'connected', version: '10.1.1',
    lastSync: dayjs().subtract(10, 'minute').format('YYYY-MM-DD HH:mm:ss'), mockMode: true,
  },
  {
    id: 3, name: 'NBU-Master-02 (灾备中心)', host: '10.0.2.100', port: 1556,
    type: 'rest_api', username: 'admin', status: 'disconnected', version: '10.1.1',
    lastSync: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), mockMode: true,
  },
];

// ==================== Dashboard Stats ====================
export function getDashboardStats(): DashboardStats {
  const today = dayjs().format('YYYY-MM-DD');
  const todayJobsList = mockJobs.filter((j) => j.startTime.startsWith(today));
  const completed = todayJobsList.filter((j) => j.status === 'completed');
  const failed = todayJobsList.filter((j) => j.status === 'failed');
  const totalKB = todayJobsList.reduce((sum, j) => sum + j.kbWritten, 0);

  const trendData = [];
  for (let i = 6; i >= 0; i--) {
    const date = dayjs().subtract(i, 'day').format('MM-DD');
    trendData.push({
      date,
      success: Math.floor(Math.random() * 50) + 80,
      failed: Math.floor(Math.random() * 10) + 2,
    });
  }

  const volumeData = nbuClients.slice(0, 8).map((name) => ({
    name,
    value: Math.floor(Math.random() * 5000) + 500,
  }));

  const clientDistribution = [
    { name: '数据库服务器', value: 35 },
    { name: '应用服务器', value: 28 },
    { name: '文件服务器', value: 18 },
    { name: '邮件服务器', value: 12 },
    { name: '其他', value: 7 },
  ];

  return {
    todayJobs: todayJobsList.length || 156,
    successRate: completed.length > 0 ? Math.round((completed.length / todayJobsList.length) * 100) : 94.2,
    failedCount: failed.length || 9,
    totalDataGB: totalKB > 0 ? Math.round(totalKB / 1024 / 1024) : 12.8,
    trendData,
    volumeData,
    clientDistribution,
  };
}

// ==================== API Response Helper ====================
export function apiResponse<T>(data: T, message = 'success') {
  return { code: 0, message, data };
}

// ==================== Storage Types & Mock ====================
export interface StorageUnit {
  id: number;
  name: string;
  type: 'Disk' | 'MSDP' | 'AdvancedDisk' | 'Tape';
  totalCapacityGB: number;
  usedCapacityGB: number;
  status: 'active' | 'inactive' | 'error';
  slp: string;
  mediaServer: string;
}

export interface DiskPool {
  id: number;
  name: string;
  server: string;
  totalCapacityGB: number;
  usedCapacityGB: number;
  highWaterMark: number;
  status: 'healthy' | 'warning' | 'critical';
}

export interface MediaServer {
  id: number;
  name: string;
  status: 'online' | 'offline' | 'error';
  storageUnitCount: number;
  lastActivity: string;
  os: string;
  version: string;
}

export const mockStorageUnits: StorageUnit[] = [
  { id: 1, name: 'AdvancedDisk-5240-01', type: 'AdvancedDisk', totalCapacityGB: 50000, usedCapacityGB: 32500, status: 'active', slp: 'SLP-Gold-30D', mediaServer: 'nbu-media-01' },
  { id: 2, name: 'AdvancedDisk-5240-02', type: 'AdvancedDisk', totalCapacityGB: 50000, usedCapacityGB: 41000, status: 'active', slp: 'SLP-Gold-30D', mediaServer: 'nbu-media-01' },
  { id: 3, name: 'MSDP-Pool-01', type: 'MSDP', totalCapacityGB: 200000, usedCapacityGB: 98000, status: 'active', slp: 'SLP-Silver-14D', mediaServer: 'nbu-media-01' },
  { id: 4, name: 'MSDP-Pool-02', type: 'MSDP', totalCapacityGB: 200000, usedCapacityGB: 172000, status: 'active', slp: 'SLP-Silver-14D', mediaServer: 'nbu-media-02' },
  { id: 5, name: 'BasicDisk-01', type: 'Disk', totalCapacityGB: 10000, usedCapacityGB: 3200, status: 'active', slp: 'SLP-Bronze-7D', mediaServer: 'nbu-media-02' },
  { id: 6, name: 'DataDomain-DD6300', type: 'AdvancedDisk', totalCapacityGB: 500000, usedCapacityGB: 215000, status: 'active', slp: 'SLP-Platinum-90D', mediaServer: 'nbu-media-01' },
  { id: 7, name: 'Tape-Library-01', type: 'Tape', totalCapacityGB: 1000000, usedCapacityGB: 450000, status: 'active', slp: 'SLP-Archive-1Y', mediaServer: 'nbu-media-03' },
  { id: 8, name: 'Tape-Library-02', type: 'Tape', totalCapacityGB: 1000000, usedCapacityGB: 120000, status: 'inactive', slp: 'SLP-Archive-1Y', mediaServer: 'nbu-media-03' },
];

export const mockDiskPools: DiskPool[] = [
  { id: 1, name: 'DiskPool-5240-Primary', server: 'nbu-media-01', totalCapacityGB: 100000, usedCapacityGB: 73500, highWaterMark: 85, status: 'warning' },
  { id: 2, name: 'MSDP-Pool-Primary', server: 'nbu-media-01', totalCapacityGB: 200000, usedCapacityGB: 98000, highWaterMark: 90, status: 'healthy' },
  { id: 3, name: 'MSDP-Pool-Secondary', server: 'nbu-media-02', totalCapacityGB: 200000, usedCapacityGB: 172000, highWaterMark: 85, status: 'critical' },
  { id: 4, name: 'DiskPool-Backup', server: 'nbu-media-02', totalCapacityGB: 10000, usedCapacityGB: 3200, highWaterMark: 80, status: 'healthy' },
];

export const mockMediaServers: MediaServer[] = [
  { id: 1, name: 'nbu-media-01', status: 'online', storageUnitCount: 4, lastActivity: dayjs().subtract(2, 'minute').format('YYYY-MM-DD HH:mm:ss'), os: 'RHEL 8.6', version: '10.1.1' },
  { id: 2, name: 'nbu-media-02', status: 'online', storageUnitCount: 3, lastActivity: dayjs().subtract(5, 'minute').format('YYYY-MM-DD HH:mm:ss'), os: 'RHEL 8.6', version: '10.1.1' },
  { id: 3, name: 'nbu-media-03', status: 'online', storageUnitCount: 2, lastActivity: dayjs().subtract(15, 'minute').format('YYYY-MM-DD HH:mm:ss'), os: 'Windows Server 2022', version: '10.1.1' },
  { id: 4, name: 'nbu-media-dr', status: 'offline', storageUnitCount: 1, lastActivity: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'), os: 'RHEL 8.6', version: '10.1.1' },
];

export function getStorageTrend() {
  const data = [];
  for (let i = 29; i >= 0; i--) {
    data.push({
      date: dayjs().subtract(i, 'day').format('MM-DD'),
      used: Math.floor(900000 + Math.random() * 80000 + (30 - i) * 1500),
      total: 1820000,
    });
  }
  return data;
}

// ==================== Client Types & Mock ====================
export interface ClientInfo {
  id: number;
  hostname: string;
  ip: string;
  os: string;
  nbuVersion: string;
  status: 'online' | 'offline' | 'error';
  lastBackup: string;
  policyCount: number;
  totalDataGB: number;
}

export const mockClients: ClientInfo[] = [
  { id: 1, hostname: 'prod-db-01', ip: '10.0.1.10', os: 'RHEL 8.6', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 3, totalDataGB: 2500 },
  { id: 2, hostname: 'prod-db-02', ip: '10.0.1.11', os: 'RHEL 8.6', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(3, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 3, totalDataGB: 2200 },
  { id: 3, hostname: 'prod-app-01', ip: '10.0.1.20', os: 'RHEL 8.6', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 2, totalDataGB: 800 },
  { id: 4, hostname: 'prod-app-02', ip: '10.0.1.21', os: 'RHEL 8.6', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(4, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 2, totalDataGB: 750 },
  { id: 5, hostname: 'prod-web-01', ip: '10.0.1.30', os: 'Ubuntu 22.04', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(30, 'minute').format('YYYY-MM-DD HH:mm:ss'), policyCount: 1, totalDataGB: 200 },
  { id: 6, hostname: 'prod-web-02', ip: '10.0.1.31', os: 'Ubuntu 22.04', nbuVersion: '10.1.1', status: 'error', lastBackup: dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm:ss'), policyCount: 1, totalDataGB: 180 },
  { id: 7, hostname: 'dev-server-01', ip: '10.0.2.10', os: 'CentOS 7.9', nbuVersion: '10.1', status: 'online', lastBackup: dayjs().subtract(6, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 1, totalDataGB: 120 },
  { id: 8, hostname: 'dev-server-02', ip: '10.0.2.11', os: 'CentOS 7.9', nbuVersion: '10.1', status: 'offline', lastBackup: dayjs().subtract(5, 'day').format('YYYY-MM-DD HH:mm:ss'), policyCount: 1, totalDataGB: 100 },
  { id: 9, hostname: 'test-env-01', ip: '10.0.3.10', os: 'Windows Server 2019', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 2, totalDataGB: 350 },
  { id: 10, hostname: 'file-server-01', ip: '10.0.1.40', os: 'Windows Server 2022', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(45, 'minute').format('YYYY-MM-DD HH:mm:ss'), policyCount: 2, totalDataGB: 5000 },
  { id: 11, hostname: 'mail-server-01', ip: '10.0.1.50', os: 'RHEL 8.6', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 2, totalDataGB: 1200 },
  { id: 12, hostname: 'erp-server-01', ip: '10.0.1.60', os: 'Windows Server 2022', nbuVersion: '10.1.1', status: 'error', lastBackup: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'), policyCount: 3, totalDataGB: 3500 },
  { id: 13, hostname: 'sap-server-01', ip: '10.0.1.70', os: 'SLES 15 SP4', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 4, totalDataGB: 4200 },
  { id: 14, hostname: 'oracle-db-01', ip: '10.0.1.80', os: 'Oracle Linux 8', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(30, 'minute').format('YYYY-MM-DD HH:mm:ss'), policyCount: 3, totalDataGB: 6000 },
  { id: 15, hostname: 'sql-db-01', ip: '10.0.1.90', os: 'Windows Server 2022', nbuVersion: '10.1.1', status: 'online', lastBackup: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), policyCount: 3, totalDataGB: 3800 },
  { id: 16, hostname: 'P550-comm-front-01', ip: '10.0.4.10', os: 'AIX 7.3', nbuVersion: '10.1', status: 'error', lastBackup: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'), policyCount: 2, totalDataGB: 900 },
];

// ==================== Policy Types & Mock ====================
export interface PolicyInfo {
  id: number;
  name: string;
  type: 'Standard' | 'Oracle' | 'MSSQL' | 'VMware' | 'NAS';
  clientCount: number;
  scheduleCount: number;
  retention: string;
  status: 'active' | 'inactive';
  lastSuccessBackup: string;
  clients: string[];
  schedules: { name: string; type: string; frequency: string; window: string }[];
  storageUnit: string;
  healthStatus: 'normal' | 'warning' | 'error';
}

export const mockPolicies: PolicyInfo[] = [
  { id: 1, name: 'POLICY_DB_FULL_DAILY', type: 'Oracle', clientCount: 3, scheduleCount: 2, retention: '3 months', status: 'active', lastSuccessBackup: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), clients: ['prod-db-01', 'prod-db-02', 'oracle-db-01'], schedules: [{ name: 'Daily-Full', type: 'Full', frequency: '每天 02:00', window: '02:00-06:00' }, { name: 'Hourly-Archive', type: 'Incremental', frequency: '每小时', window: '00:00-23:59' }], storageUnit: 'AdvancedDisk-5240-01', healthStatus: 'normal' },
  { id: 2, name: 'POLICY_APP_INCR_HOURLY', type: 'Standard', clientCount: 2, scheduleCount: 2, retention: '1 month', status: 'active', lastSuccessBackup: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), clients: ['prod-app-01', 'prod-app-02'], schedules: [{ name: 'Hourly-Incremental', type: 'Incremental', frequency: '每小时', window: '00:00-23:59' }, { name: 'Weekly-Full', type: 'Full', frequency: '每周日 01:00', window: '01:00-05:00' }], storageUnit: 'MSDP-Pool-01', healthStatus: 'normal' },
  { id: 3, name: 'POLICY_WEB_FULL_WEEKLY', type: 'Standard', clientCount: 2, scheduleCount: 1, retention: '2 weeks', status: 'active', lastSuccessBackup: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'), clients: ['prod-web-01', 'prod-web-02'], schedules: [{ name: 'Weekly-Full', type: 'Full', frequency: '每周六 23:00', window: '23:00-04:00' }], storageUnit: 'BasicDisk-01', healthStatus: 'error' },
  { id: 4, name: 'POLICY_FILE_INCR_DAILY', type: 'Standard', clientCount: 1, scheduleCount: 2, retention: '1 month', status: 'active', lastSuccessBackup: dayjs().subtract(45, 'minute').format('YYYY-MM-DD HH:mm:ss'), clients: ['file-server-01'], schedules: [{ name: 'Daily-Incremental', type: 'Incremental', frequency: '每天 20:00', window: '20:00-06:00' }, { name: 'Monthly-Full', type: 'Full', frequency: '每月1日 00:00', window: '00:00-08:00' }], storageUnit: 'DataDomain-DD6300', healthStatus: 'normal' },
  { id: 5, name: 'POLICY_MAIL_FULL_WEEKLY', type: 'Standard', clientCount: 1, scheduleCount: 1, retention: '6 months', status: 'active', lastSuccessBackup: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), clients: ['mail-server-01'], schedules: [{ name: 'Weekly-Full', type: 'Full', frequency: '每周日 00:00', window: '00:00-06:00' }], storageUnit: 'AdvancedDisk-5240-02', healthStatus: 'normal' },
  { id: 6, name: 'POLICY_ERP_FULL_DAILY', type: 'MSSQL', clientCount: 1, scheduleCount: 2, retention: '3 months', status: 'active', lastSuccessBackup: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'), clients: ['erp-server-01'], schedules: [{ name: 'Daily-Full', type: 'Full', frequency: '每天 01:00', window: '01:00-05:00' }, { name: 'Daily-Incr', type: 'Incremental', frequency: '每天 13:00', window: '13:00-17:00' }], storageUnit: 'MSDP-Pool-02', healthStatus: 'error' },
  { id: 7, name: 'POLICY_SAP_INCR_HOURLY', type: 'Standard', clientCount: 1, scheduleCount: 2, retention: '1 month', status: 'active', lastSuccessBackup: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), clients: ['sap-server-01'], schedules: [{ name: 'Hourly-Incr', type: 'Incremental', frequency: '每小时', window: '00:00-23:59' }, { name: 'Weekend-Full', type: 'Full', frequency: '每周六 22:00', window: '22:00-06:00' }], storageUnit: 'AdvancedDisk-5240-01', healthStatus: 'normal' },
  { id: 8, name: 'POLICY_ORACLE_ARCHIVE', type: 'Oracle', clientCount: 1, scheduleCount: 3, retention: '1 year', status: 'active', lastSuccessBackup: dayjs().subtract(30, 'minute').format('YYYY-MM-DD HH:mm:ss'), clients: ['oracle-db-01'], schedules: [{ name: 'Archive-Log', type: 'Incremental', frequency: '每30分钟', window: '00:00-23:59' }, { name: 'Daily-Full', type: 'Full', frequency: '每天 03:00', window: '03:00-06:00' }, { name: 'Monthly-Cumulative', type: 'Full', frequency: '每月1日 02:00', window: '02:00-08:00' }], storageUnit: 'DataDomain-DD6300', healthStatus: 'normal' },
  { id: 9, name: 'POLICY_SQL_DAILY', type: 'MSSQL', clientCount: 1, scheduleCount: 2, retention: '3 months', status: 'active', lastSuccessBackup: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), clients: ['sql-db-01'], schedules: [{ name: 'Daily-Full', type: 'Full', frequency: '每天 00:00', window: '00:00-04:00' }, { name: 'Every6h-Log', type: 'Incremental', frequency: '每6小时', window: '00:00-23:59' }], storageUnit: 'MSDP-Pool-01', healthStatus: 'normal' },
  { id: 10, name: 'POLICY_LEGACY_TAPE', type: 'Standard', clientCount: 2, scheduleCount: 1, retention: '7 years', status: 'inactive', lastSuccessBackup: dayjs().subtract(30, 'day').format('YYYY-MM-DD HH:mm:ss'), clients: ['dev-server-01', 'dev-server-02'], schedules: [{ name: 'Monthly-Tape', type: 'Full', frequency: '每月15日 22:00', window: '22:00-06:00' }], storageUnit: 'Tape-Library-01', healthStatus: 'warning' },
];

// ==================== Alert Types & Mock ====================
export interface AlertItem {
  id: number;
  level: 'critical' | 'warning' | 'info';
  type: string;
  content: string;
  source: string;
  createdAt: string;
  status: 'pending' | 'acknowledged' | 'resolved';
  note: string;
}

export const mockAlerts: AlertItem[] = [
  { id: 1, level: 'critical', type: '任务失败', content: 'P550-comm-front-01 客户端连续3天备份失败，最近错误码: status 6 (access denied)', source: 'prod-monitor', createdAt: dayjs().subtract(30, 'minute').format('YYYY-MM-DD HH:mm:ss'), status: 'pending', note: '' },
  { id: 2, level: 'critical', type: '客户端离线', content: 'erp-server-01 客户端已离线超过72小时，影响策略 POLICY_ERP_FULL_DAILY', source: 'health-check', createdAt: dayjs().subtract(2, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'pending', note: '' },
  { id: 3, level: 'critical', type: '任务失败', content: 'prod-web-02 客户端备份任务 Job#100089 失败，错误码: status 48 (client hostname mismatch)', source: 'job-monitor', createdAt: dayjs().subtract(5, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'acknowledged', note: '已通知运维团队排查网络配置' },
  { id: 4, level: 'warning', type: '存储容量不足', content: 'DiskPool-01 存储使用率达85%，预计7天后达到高水位标记', source: 'storage-monitor', createdAt: dayjs().subtract(1, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'pending', note: '' },
  { id: 5, level: 'warning', type: '存储容量不足', content: 'MSDP-Pool-02 存储使用率达86%，接近高水位标记85%', source: 'storage-monitor', createdAt: dayjs().subtract(3, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'acknowledged', note: '计划扩容中' },
  { id: 6, level: 'warning', type: '介质过期', content: '12盘磁带介质将在30天后过期，涉及镜像数: 345', source: 'catalog-monitor', createdAt: dayjs().subtract(6, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'pending', note: '' },
  { id: 7, level: 'warning', type: '任务失败', content: 'POLICY_WEB_FULL_WEEKLY 策略超过24小时未成功执行', source: 'policy-monitor', createdAt: dayjs().subtract(8, 'hour').format('YYYY-MM-DD HH:mm:ss'), status: 'pending', note: '' },
  { id: 8, level: 'info', type: '许可证到期', content: 'NBU Enterprise License 将在90天后到期，请及时续期', source: 'license-monitor', createdAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'), status: 'acknowledged', note: '已提交采购申请' },
  { id: 9, level: 'info', type: '策略异常', content: '策略 POLICY-Oracle-PROD 保留期即将到期，5个镜像将在14天后过期', source: 'catalog-monitor', createdAt: dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'), status: 'resolved', note: '已延长保留期至6个月' },
  { id: 10, level: 'info', type: '任务失败', content: 'dev-server-02 客户端离线5天，已自动跳过备份任务', source: 'job-monitor', createdAt: dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm:ss'), status: 'resolved', note: '开发环境维护中，预计下周恢复' },
  { id: 11, level: 'warning', type: '客户端离线', content: 'nbu-media-dr 灾备介质服务器已离线3天', source: 'health-check', createdAt: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'), status: 'acknowledged', note: '灾备中心网络维护' },
  { id: 12, level: 'info', type: '许可证到期', content: 'NBU MSDP 选件许可证剩余可用容量: 20%', source: 'license-monitor', createdAt: dayjs().subtract(3, 'day').format('YYYY-MM-DD HH:mm:ss'), status: 'pending', note: '' },
];

export function getAlertStats() {
  const today = dayjs().format('YYYY-MM-DD');
  const todayAlerts = mockAlerts.filter((a) => a.createdAt.startsWith(today));
  return {
    todayNew: todayAlerts.length || 5,
    pending: mockAlerts.filter((a) => a.status === 'pending').length,
    resolved: mockAlerts.filter((a) => a.status === 'resolved').length,
    critical: mockAlerts.filter((a) => a.level === 'critical' && a.status !== 'resolved').length,
  };
}

export function getAlertTrend() {
  const data = [];
  for (let i = 6; i >= 0; i--) {
    data.push({
      date: dayjs().subtract(i, 'day').format('MM-DD'),
      critical: Math.floor(Math.random() * 3) + (i < 2 ? 2 : 0),
      warning: Math.floor(Math.random() * 5) + 2,
      info: Math.floor(Math.random() * 4) + 1,
    });
  }
  return data;
}

// ==================== Report Types & Mock ====================
export interface ReportTemplate {
  id: number;
  name: string;
  description: string;
  type: 'daily' | 'weekly' | 'monthly' | 'custom';
  metrics: string[];
}

export const mockReportTemplates: ReportTemplate[] = [
  { id: 1, name: '每日备份摘要报表', description: '展示每日备份任务执行情况，包括成功率、数据量、耗时TOP10', type: 'daily', metrics: ['成功率', '数据量', '任务耗时', '失败任务'] },
  { id: 2, name: '周度SLA达成率报表', description: '统计各策略SLA达成情况，包括备份窗口内完成率', type: 'weekly', metrics: ['SLA达成率', '窗口内完成率', '策略合规性'] },
  { id: 3, name: '存储容量趋势报表', description: '展示存储使用趋势、容量预测、增长分析', type: 'monthly', metrics: ['容量使用率', '增长率', '预测到期日'] },
  { id: 4, name: '客户端合规检查报表', description: '检查各客户端是否按计划执行备份，标记异常客户端', type: 'custom', metrics: ['合规率', '异常客户端', '漏备次数'] },
];

export function generateDailyReport() {
  const rows = [];
  for (let i = 0; i < 15; i++) {
    const client = nbuClients[i % nbuClients.length];
    const success = Math.random() > 0.15;
    rows.push({
      date: dayjs().subtract(Math.floor(i / 3), 'day').format('YYYY-MM-DD'),
      client,
      policy: policyNames[i % policyNames.length],
      status: success ? '成功' : '失败',
      dataGB: +(Math.random() * 500 + 10).toFixed(1),
      duration: `${Math.floor(Math.random() * 120 + 5)}分钟`,
      files: Math.floor(Math.random() * 100000 + 1000),
    });
  }
  return rows;
}
