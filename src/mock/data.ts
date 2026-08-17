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
