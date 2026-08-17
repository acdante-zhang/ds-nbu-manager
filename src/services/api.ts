import {
  mockJobs, mockImages, mockAuditLogs, mockConnections,
  getDashboardStats, apiResponse,
  type NbuJob, type CatalogImage, type AuditLogEntry, type NbuConnection, type DashboardStats,
} from '../mock/data';

// Simulate async API calls with mock data
function delay(ms: number = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ==================== Auth API ====================
export const authApi = {
  async login(username: string, password: string) {
    await delay(500);
    const { mockUsers } = await import('../mock/data');
    const user = mockUsers.find((u) => u.username === username && u.password === password);
    if (user) {
      const token = `jwt_${user.id}_${Date.now()}`;
      return apiResponse({ token, user: { id: user.id, username: user.username, realName: user.realName, role: user.role, permissions: user.permissions } });
    }
    return { code: 401, message: '用户名或密码错误', data: null };
  },
};

// ==================== Jobs API ====================
export const jobsApi = {
  async list(params?: { status?: string; clientName?: string; page?: number; pageSize?: number }) {
    await delay();
    let filtered = [...mockJobs];
    if (params?.status && params.status !== 'all') {
      filtered = filtered.filter((j) => j.status === params.status);
    }
    if (params?.clientName) {
      filtered = filtered.filter((j) => j.clientName.includes(params.clientName!));
    }
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);
    return apiResponse({ items: data, total: filtered.length, page, pageSize });
  },

  async getDetail(jobId: number) {
    await delay();
    const job = mockJobs.find((j) => j.jobId === jobId);
    if (job) return apiResponse(job);
    return { code: 404, message: '任务不存在', data: null };
  },

  async cancelJob(jobId: number) {
    await delay(500);
    const job = mockJobs.find((j) => j.jobId === jobId);
    if (job && job.status === 'active') {
      job.status = 'canceled';
      job.statusCode = 24;
      return apiResponse(null, '任务已取消');
    }
    return { code: 400, message: '无法取消该任务', data: null };
  },

  async suspendJob(jobId: number) {
    await delay(500);
    const job = mockJobs.find((j) => j.jobId === jobId);
    if (job && job.status === 'active') {
      job.status = 'suspended';
      job.statusCode = 8;
      return apiResponse(null, '任务已暂停');
    }
    return { code: 400, message: '无法暂停该任务', data: null };
  },

  async resumeJob(jobId: number) {
    await delay(500);
    const job = mockJobs.find((j) => j.jobId === jobId);
    if (job && job.status === 'suspended') {
      job.status = 'active';
      job.statusCode = 1;
      return apiResponse(null, '任务已恢复');
    }
    return { code: 400, message: '无法恢复该任务', data: null };
  },
};

// ==================== Catalog API ====================
export const catalogApi = {
  async listImages(params?: { clientName?: string; policyName?: string; page?: number; pageSize?: number }) {
    await delay();
    let filtered = [...mockImages];
    if (params?.clientName) {
      filtered = filtered.filter((img) => img.clientName.includes(params.clientName!));
    }
    if (params?.policyName) {
      filtered = filtered.filter((img) => img.policyName.includes(params.policyName!));
    }
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const start = (page - 1) * pageSize;
    return apiResponse({ items: filtered.slice(start, start + pageSize), total: filtered.length, page, pageSize });
  },

  async getImageDetail(imageId: number) {
    await delay();
    const image = mockImages.find((img) => img.id === imageId);
    if (image) return apiResponse(image);
    return { code: 404, message: '镜像不存在', data: null };
  },

  async getImageContents(imageId: number) {
    await delay();
    const image = mockImages.find((img) => img.id === imageId);
    if (!image) return { code: 404, message: '镜像不存在', data: null };
    const contents = Array.from({ length: 20 }, (_, i) => ({
      path: `/data/${image.clientName}/backup_${i + 1}/`,
      files: Math.floor(Math.random() * 10000) + 100,
      size: Math.floor(Math.random() * 10000000) + 100000,
    }));
    return apiResponse(contents);
  },

  async getStats() {
    await delay();
    return apiResponse({
      totalImages: mockImages.length,
      activeImages: mockImages.filter((i) => i.status === 'active').length,
      totalSize: mockImages.reduce((s, i) => s + i.size, 0),
      clients: [...new Set(mockImages.map((i) => i.clientName))].length,
    });
  },
};

// ==================== Audit API ====================
export const auditApi = {
  async getLogs(params?: { username?: string; action?: string; page?: number; pageSize?: number }) {
    await delay();
    let filtered = [...mockAuditLogs];
    if (params?.username) {
      filtered = filtered.filter((l) => l.username.includes(params.username!));
    }
    if (params?.action) {
      filtered = filtered.filter((l) => l.action.includes(params.action!));
    }
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 20;
    const start = (page - 1) * pageSize;
    return apiResponse({ items: filtered.slice(start, start + pageSize), total: filtered.length, page, pageSize });
  },
};

// ==================== System API ====================
export const systemApi = {
  async getConnections() {
    await delay();
    return apiResponse(mockConnections);
  },

  async addConnection(conn: Partial<NbuConnection>) {
    await delay(500);
    const newConn: NbuConnection = {
      id: mockConnections.length + 1,
      name: conn.name || '',
      host: conn.host || '',
      port: conn.port || 1556,
      type: conn.type || 'rest_api',
      username: conn.username || '',
      status: 'disconnected',
      version: '10.1.1',
      lastSync: '-',
      mockMode: true,
    };
    mockConnections.push(newConn);
    return apiResponse(newConn, '连接已添加');
  },

  async testConnection(id: number) {
    await delay(1000);
    const conn = mockConnections.find((c) => c.id === id);
    if (conn) {
      conn.status = 'connected';
      conn.lastSync = new Date().toISOString().replace('T', ' ').slice(0, 19);
      return apiResponse(null, '连接测试成功');
    }
    return { code: 404, message: '连接不存在', data: null };
  },

  async getDashboard(): Promise<{ code: number; message: string; data: DashboardStats }> {
    await delay();
    return apiResponse(getDashboardStats());
  },
};

// ==================== User Management API ====================
export const userApi = {
  async list() {
    await delay();
    const { mockUsers } = await import('../mock/data');
    const users = mockUsers.map((u) => ({
      id: u.id, username: u.username, realName: u.realName,
      email: u.email, role: u.role, status: 'active',
      lastLogin: dayjs().subtract(Math.floor(Math.random() * 7), 'day').format('YYYY-MM-DD HH:mm:ss'),
    }));
    return apiResponse({ items: users, total: users.length });
  },
};

import dayjs from 'dayjs';
