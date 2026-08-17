import { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Space, Select, Input, Popconfirm, message, Modal, Descriptions } from 'antd';
import { ReloadOutlined, StopOutlined, PauseOutlined, PlayCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { jobsApi } from '../services/api';
import type { NbuJob } from '../mock/data';

export default function JobManagement() {
  const [jobs, setJobs] = useState<NbuJob[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [clientSearch, setClientSearch] = useState('');
  const [detailVisible, setDetailVisible] = useState(false);
  const [currentJob, setCurrentJob] = useState<NbuJob | null>(null);

  useEffect(() => { loadJobs(); }, [page, statusFilter]);

  const loadJobs = async () => {
    setLoading(true);
    const res = await jobsApi.list({ status: statusFilter, clientName: clientSearch, page, pageSize: 15 });
    if (res.code === 0) {
      setJobs(res.data.items);
      setTotal(res.data.total);
    }
    setLoading(false);
  };

  const handleCancel = async (jobId: number) => {
    const res = await jobsApi.cancelJob(jobId);
    message[res.code === 0 ? 'success' : 'error'](res.message);
    loadJobs();
  };

  const handleSuspend = async (jobId: number) => {
    const res = await jobsApi.suspendJob(jobId);
    message[res.code === 0 ? 'success' : 'error'](res.message);
    loadJobs();
  };

  const handleResume = async (jobId: number) => {
    const res = await jobsApi.resumeJob(jobId);
    message[res.code === 0 ? 'success' : 'error'](res.message);
    loadJobs();
  };

  const showDetail = async (job: NbuJob) => {
    const res = await jobsApi.getDetail(job.jobId);
    if (res.code === 0) {
      setCurrentJob(res.data);
      setDetailVisible(true);
    }
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    active: { color: 'processing', text: '运行中' },
    completed: { color: 'success', text: '已完成' },
    failed: { color: 'error', text: '失败' },
    suspended: { color: 'warning', text: '已暂停' },
    canceled: { color: 'default', text: '已取消' },
  };

  const formatSize = (kb: number) => {
    if (kb > 1024 * 1024) return `${(kb / 1024 / 1024).toFixed(1)} TB`;
    if (kb > 1024) return `${(kb / 1024).toFixed(1)} GB`;
    return `${kb} KB`;
  };

  const columns = [
    { title: '任务ID', dataIndex: 'jobId', key: 'jobId', width: 90, sorter: (a: NbuJob, b: NbuJob) => a.jobId - b.jobId },
    { title: '策略名称', dataIndex: 'policyName', key: 'policyName', ellipsis: true },
    { title: '调度', dataIndex: 'scheduleName', key: 'scheduleName', width: 140 },
    { title: '客户端', dataIndex: 'clientName', key: 'clientName', width: 130 },
    { title: '类型', dataIndex: 'type', key: 'type', width: 100 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 90,
      render: (s: string) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text || s}</Tag>,
      filters: [
        { text: '运行中', value: 'active' },
        { text: '已完成', value: 'completed' },
        { text: '失败', value: 'failed' },
        { text: '已暂停', value: 'suspended' },
      ],
    },
    { title: '数据量', dataIndex: 'kbWritten', key: 'kbWritten', width: 100, render: (v: number) => formatSize(v) },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 160 },
    {
      title: '操作', key: 'action', width: 200, fixed: 'right' as const,
      render: (_: unknown, record: NbuJob) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => showDetail(record)}>详情</Button>
          {record.status === 'active' && (
            <>
              <Popconfirm title="确认暂停该任务？" onConfirm={() => handleSuspend(record.jobId)}>
                <Button type="link" size="small" icon={<PauseOutlined />} style={{ color: '#faad14' }}>暂停</Button>
              </Popconfirm>
              <Popconfirm title="确认取消该任务？" onConfirm={() => handleCancel(record.jobId)}>
                <Button type="link" size="small" danger icon={<StopOutlined />}>取消</Button>
              </Popconfirm>
            </>
          )}
          {record.status === 'suspended' && (
            <Popconfirm title="确认恢复该任务？" onConfirm={() => handleResume(record.jobId)}>
              <Button type="link" size="small" icon={<PlayCircleOutlined />} style={{ color: '#52c41a' }}>恢复</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card bordered={false}>
        <div className="table-toolbar">
          <Space>
            <Select value={statusFilter} onChange={setStatusFilter} style={{ width: 130 }}
              options={[
                { value: 'all', label: '全部状态' },
                { value: 'active', label: '运行中' },
                { value: 'completed', label: '已完成' },
                { value: 'failed', label: '失败' },
                { value: 'suspended', label: '已暂停' },
              ]}
            />
            <Input.Search placeholder="搜索客户端" allowClear onSearch={(v) => { setClientSearch(v); setPage(1); }} style={{ width: 200 }} />
          </Space>
          <Button icon={<ReloadOutlined />} onClick={loadJobs}>刷新</Button>
        </div>
        <Table
          columns={columns}
          dataSource={jobs}
          rowKey="id"
          loading={loading}
          pagination={{ current: page, pageSize: 15, total, onChange: setPage, showTotal: (t) => `共 ${t} 条` }}
          scroll={{ x: 1200 }}
          size="middle"
        />
      </Card>

      <Modal title={`任务详情 - Job#${currentJob?.jobId}`} open={detailVisible} onCancel={() => setDetailVisible(false)} footer={null} width={700}>
        {currentJob && (
          <Descriptions bordered column={2} size="small">
            <Descriptions.Item label="任务ID">{currentJob.jobId}</Descriptions.Item>
            <Descriptions.Item label="状态"><Tag color={statusMap[currentJob.status]?.color}>{statusMap[currentJob.status]?.text}</Tag></Descriptions.Item>
            <Descriptions.Item label="策略名称">{currentJob.policyName}</Descriptions.Item>
            <Descriptions.Item label="调度名称">{currentJob.scheduleName}</Descriptions.Item>
            <Descriptions.Item label="客户端">{currentJob.clientName}</Descriptions.Item>
            <Descriptions.Item label="备份类型">{currentJob.type}</Descriptions.Item>
            <Descriptions.Item label="存储单元">{currentJob.storageUnit}</Descriptions.Item>
            <Descriptions.Item label="保留级别">{currentJob.retentionLevel}</Descriptions.Item>
            <Descriptions.Item label="开始时间">{currentJob.startTime}</Descriptions.Item>
            <Descriptions.Item label="结束时间">{currentJob.endTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="写入数据量">{formatSize(currentJob.kbWritten)}</Descriptions.Item>
            <Descriptions.Item label="备份文件数">{currentJob.filesBackedUp.toLocaleString()}</Descriptions.Item>
            <Descriptions.Item label="状态码">{currentJob.statusCode}</Descriptions.Item>
            <Descriptions.Item label="尝试次数">{currentJob.tryId}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}
