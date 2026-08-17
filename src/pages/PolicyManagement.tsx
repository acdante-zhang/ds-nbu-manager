import { useState, useMemo } from 'react';
import { Card, Table, Tag, Button, Input, Select, Space, Drawer, Descriptions, Badge, Timeline } from 'antd';
import { SafetyCertificateOutlined, WarningOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { mockPolicies } from '../mock/data';
import type { PolicyInfo } from '../mock/data';

export default function PolicyManagement() {
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedPolicy, setSelectedPolicy] = useState<PolicyInfo | null>(null);

  const filteredPolicies = useMemo(() => {
    return mockPolicies.filter((p) => {
      const matchSearch = !searchText || p.name.toLowerCase().includes(searchText.toLowerCase());
      const matchType = !typeFilter || p.type === typeFilter;
      const matchStatus = !statusFilter || p.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    });
  }, [searchText, typeFilter, statusFilter]);

  const activeCount = useMemo(() => mockPolicies.filter((p) => p.status === 'active').length, []);
  const errorCount = useMemo(() => mockPolicies.filter((p) => p.healthStatus === 'error').length, []);

  const columns: ColumnsType<PolicyInfo> = [
    {
      title: '策略名称', dataIndex: 'name', key: 'name', width: 240,
      render: (t, r) => <a onClick={() => setSelectedPolicy(r)}>{t}</a>,
    },
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 100,
      render: (t: string) => {
        const colors: Record<string, string> = { Standard: 'blue', Oracle: 'red', MSSQL: 'purple', VMware: 'cyan', NAS: 'green' };
        return <Tag color={colors[t]}>{t}</Tag>;
      },
      filters: [
        { text: 'Standard', value: 'Standard' },
        { text: 'Oracle', value: 'Oracle' },
        { text: 'MSSQL', value: 'MSSQL' },
        { text: 'VMware', value: 'VMware' },
        { text: 'NAS', value: 'NAS' },
      ],
      onFilter: (value, record) => record.type === value,
    },
    { title: '客户端数', dataIndex: 'clientCount', key: 'clientCount', width: 100, sorter: (a, b) => a.clientCount - b.clientCount },
    { title: '调度数', dataIndex: 'scheduleCount', key: 'scheduleCount', width: 80 },
    { title: '保留周期', dataIndex: 'retention', key: 'retention', width: 100 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (s: string) => <Tag color={s === 'active' ? 'success' : 'default'}>{s === 'active' ? '活跃' : '停用'}</Tag>,
      filters: [{ text: '活跃', value: 'active' }, { text: '停用', value: 'inactive' }],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '健康状态', key: 'health', width: 100,
      render: (_, r) => {
        const map = {
          normal: { color: 'success', text: '正常', icon: <SafetyCertificateOutlined /> },
          warning: { color: 'warning', text: '警告', icon: <WarningOutlined /> },
          error: { color: 'error', text: '异常', icon: <WarningOutlined /> },
        };
        const cfg = map[r.healthStatus];
        return <Tag color={cfg.color} icon={cfg.icon}>{cfg.text}</Tag>;
      },
    },
    { title: '最后成功备份', dataIndex: 'lastSuccessBackup', key: 'lastSuccessBackup', width: 180, sorter: (a, b) => a.lastSuccessBackup.localeCompare(b.lastSuccessBackup) },
    { title: '存储单元', dataIndex: 'storageUnit', key: 'storageUnit', width: 200 },
  ];

  return (
    <div>
      <Space style={{ marginBottom: 16 }} size={16}>
        <Card size="small" style={{ minWidth: 160 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#3f8600' }}>{activeCount}</div>
            <div style={{ color: 'rgba(0,0,0,0.45)' }}>活跃策略</div>
          </div>
        </Card>
        <Card size="small" style={{ minWidth: 160 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#cf1322' }}>{errorCount}</div>
            <div style={{ color: 'rgba(0,0,0,0.45)' }}>异常策略</div>
          </div>
        </Card>
        <Card size="small" style={{ minWidth: 160 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 600 }}>{mockPolicies.length}</div>
            <div style={{ color: 'rgba(0,0,0,0.45)' }}>策略总数</div>
          </div>
        </Card>
      </Space>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <Space wrap>
            <Input.Search placeholder="搜索策略名称" allowClear style={{ width: 280 }} onSearch={setSearchText} />
            <Select placeholder="策略类型" allowClear style={{ width: 140 }} onChange={(v) => setTypeFilter(v || '')}>
              <Select.Option value="Standard">Standard</Select.Option>
              <Select.Option value="Oracle">Oracle</Select.Option>
              <Select.Option value="MSSQL">MSSQL</Select.Option>
              <Select.Option value="VMware">VMware</Select.Option>
              <Select.Option value="NAS">NAS</Select.Option>
            </Select>
            <Select placeholder="状态" allowClear style={{ width: 120 }} onChange={(v) => setStatusFilter(v || '')}>
              <Select.Option value="active">活跃</Select.Option>
              <Select.Option value="inactive">停用</Select.Option>
            </Select>
          </Space>
          <Button>刷新</Button>
        </div>
        <Table columns={columns} dataSource={filteredPolicies} rowKey="id" size="small" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Drawer
        title={`策略详情 - ${selectedPolicy?.name || ''}`}
        open={!!selectedPolicy}
        onClose={() => setSelectedPolicy(null)}
        width={650}
      >
        {selectedPolicy && (
          <>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="策略名称">{selectedPolicy.name}</Descriptions.Item>
              <Descriptions.Item label="类型"><Tag color="blue">{selectedPolicy.type}</Tag></Descriptions.Item>
              <Descriptions.Item label="状态">
                <Badge status={selectedPolicy.status === 'active' ? 'success' : 'default'} text={selectedPolicy.status === 'active' ? '活跃' : '停用'} />
              </Descriptions.Item>
              <Descriptions.Item label="健康状态">
                <Tag color={selectedPolicy.healthStatus === 'normal' ? 'success' : selectedPolicy.healthStatus === 'error' ? 'error' : 'warning'}>
                  {selectedPolicy.healthStatus === 'normal' ? '正常' : selectedPolicy.healthStatus === 'error' ? '异常' : '警告'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="保留周期">{selectedPolicy.retention}</Descriptions.Item>
              <Descriptions.Item label="存储单元">{selectedPolicy.storageUnit}</Descriptions.Item>
              <Descriptions.Item label="最后成功备份" span={2}>{selectedPolicy.lastSuccessBackup}</Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>客户端列表 ({selectedPolicy.clients.length})</div>
              <Space wrap>
                {selectedPolicy.clients.map((c) => <Tag key={c} color="processing">{c}</Tag>)}
              </Space>
            </div>

            <div style={{ marginTop: 24 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>调度列表</div>
              <Table
                size="small"
                pagination={false}
                dataSource={selectedPolicy.schedules.map((s, i) => ({ ...s, key: i }))}
                columns={[
                  { title: '调度名称', dataIndex: 'name', key: 'name' },
                  { title: '类型', dataIndex: 'type', key: 'type', render: (t: string) => <Tag>{t}</Tag> },
                  { title: '频率', dataIndex: 'frequency', key: 'frequency' },
                  { title: '备份窗口', dataIndex: 'window', key: 'window' },
                ]}
              />
            </div>

            <div style={{ marginTop: 24 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>执行时间线</div>
              <Timeline
                items={[
                  { color: 'green', children: `${selectedPolicy.lastSuccessBackup} - 备份成功完成` },
                  { color: 'green', children: '2024-01-14 02:00:15 - 备份成功完成' },
                  { color: selectedPolicy.healthStatus === 'error' ? 'red' : 'green', children: selectedPolicy.healthStatus === 'error' ? '2024-01-13 02:00:08 - 备份失败 (status 6)' : '2024-01-13 02:00:08 - 备份成功完成' },
                  { color: 'green', children: '2024-01-12 02:00:12 - 备份成功完成' },
                ]}
              />
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}
