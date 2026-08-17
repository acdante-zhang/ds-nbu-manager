import { useState, useMemo } from 'react';
import { Card, Table, Tag, Row, Col, Statistic, Button, Input, Select, Space, Drawer, Descriptions, Badge, Popconfirm, message } from 'antd';
import { DesktopOutlined, CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined, ApiOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { mockClients } from '../mock/data';
import type { ClientInfo } from '../mock/data';

export default function ClientManagement() {
  const [searchText, setSearchText] = useState('');
  const [osFilter, setOsFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedClient, setSelectedClient] = useState<ClientInfo | null>(null);

  const onlineCount = useMemo(() => mockClients.filter((c) => c.status === 'online').length, []);
  const offlineCount = useMemo(() => mockClients.filter((c) => c.status === 'offline').length, []);
  const errorCount = useMemo(() => mockClients.filter((c) => c.status === 'error').length, []);

  const filteredClients = useMemo(() => {
    return mockClients.filter((c) => {
      const matchSearch = !searchText || c.hostname.toLowerCase().includes(searchText.toLowerCase()) || c.ip.includes(searchText);
      const matchOs = !osFilter || c.os === osFilter;
      const matchStatus = !statusFilter || c.status === statusFilter;
      return matchSearch && matchOs && matchStatus;
    });
  }, [searchText, osFilter, statusFilter]);

  const osOptions = useMemo(() => [...new Set(mockClients.map((c) => c.os))], []);

  const columns: ColumnsType<ClientInfo> = [
    { title: '主机名', dataIndex: 'hostname', key: 'hostname', width: 180, render: (t, r) => <a onClick={() => setSelectedClient(r)}>{t}</a> },
    { title: 'IP地址', dataIndex: 'ip', key: 'ip', width: 130 },
    { title: '操作系统', dataIndex: 'os', key: 'os', width: 160 },
    { title: 'NBU版本', dataIndex: 'nbuVersion', key: 'nbuVersion', width: 100 },
    {
      title: '连接状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => {
        const map: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
          online: { color: 'success', icon: <CheckCircleOutlined />, label: '在线' },
          offline: { color: 'default', icon: <CloseCircleOutlined />, label: '离线' },
          error: { color: 'error', icon: <ExclamationCircleOutlined />, label: '异常' },
        };
        const cfg = map[s];
        return <Tag color={cfg.color} icon={cfg.icon}>{cfg.label}</Tag>;
      },
      filters: [{ text: '在线', value: 'online' }, { text: '离线', value: 'offline' }, { text: '异常', value: 'error' }],
      onFilter: (value, record) => record.status === value,
    },
    { title: '最后备份时间', dataIndex: 'lastBackup', key: 'lastBackup', width: 180, sorter: (a, b) => a.lastBackup.localeCompare(b.lastBackup) },
    { title: '关联策略数', dataIndex: 'policyCount', key: 'policyCount', width: 110, sorter: (a, b) => a.policyCount - b.policyCount },
    { title: '数据量(GB)', dataIndex: 'totalDataGB', key: 'totalDataGB', width: 110, sorter: (a, b) => a.totalDataGB - b.totalDataGB },
  ];

  const handleTestConnection = () => {
    message.loading({ content: '正在测试连接...', key: 'conn', duration: 1.5 });
    setTimeout(() => {
      message.success({ content: `${selectedClient?.hostname} 连接测试成功`, key: 'conn' });
    }, 1500);
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card><Statistic title="客户端总数" value={mockClients.length} suffix="台" prefix={<DesktopOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="在线" value={onlineCount} suffix="台" valueStyle={{ color: '#3f8600' }} prefix={<CheckCircleOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="离线" value={offlineCount} suffix="台" valueStyle={{ color: '#8c8c8c' }} prefix={<CloseCircleOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="异常" value={errorCount} suffix="台" valueStyle={{ color: '#cf1322' }} prefix={<ExclamationCircleOutlined />} /></Card>
        </Col>
      </Row>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <Space wrap>
            <Input.Search placeholder="搜索主机名/IP" allowClear style={{ width: 250 }} onSearch={setSearchText} />
            <Select placeholder="操作系统" allowClear style={{ width: 180 }} onChange={(v) => setOsFilter(v || '')}>
              {osOptions.map((os) => <Select.Option key={os} value={os}>{os}</Select.Option>)}
            </Select>
            <Select placeholder="连接状态" allowClear style={{ width: 140 }} onChange={(v) => setStatusFilter(v || '')}>
              <Select.Option value="online">在线</Select.Option>
              <Select.Option value="offline">离线</Select.Option>
              <Select.Option value="error">异常</Select.Option>
            </Select>
          </Space>
          <Button>刷新</Button>
        </div>
        <Table columns={columns} dataSource={filteredClients} rowKey="id" size="small" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
      </Card>

      <Drawer
        title={`客户端详情 - ${selectedClient?.hostname || ''}`}
        open={!!selectedClient}
        onClose={() => setSelectedClient(null)}
        width={600}
      >
        {selectedClient && (
          <>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="主机名">{selectedClient.hostname}</Descriptions.Item>
              <Descriptions.Item label="IP地址">{selectedClient.ip}</Descriptions.Item>
              <Descriptions.Item label="操作系统">{selectedClient.os}</Descriptions.Item>
              <Descriptions.Item label="NBU版本">{selectedClient.nbuVersion}</Descriptions.Item>
              <Descriptions.Item label="连接状态">
                <Badge status={selectedClient.status === 'online' ? 'success' : selectedClient.status === 'error' ? 'error' : 'default'} text={selectedClient.status === 'online' ? '在线' : selectedClient.status === 'error' ? '异常' : '离线'} />
              </Descriptions.Item>
              <Descriptions.Item label="最后备份时间">{selectedClient.lastBackup}</Descriptions.Item>
              <Descriptions.Item label="关联策略数">{selectedClient.policyCount}</Descriptions.Item>
              <Descriptions.Item label="总数据量">{selectedClient.totalDataGB} GB</Descriptions.Item>
            </Descriptions>

            <div style={{ marginTop: 24 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>关联策略</div>
              <Table
                size="small"
                pagination={false}
                dataSource={[
                  { key: 1, name: 'POLICY_DB_FULL_DAILY', schedule: 'Daily-Full', status: '成功', lastRun: selectedClient.lastBackup },
                  { key: 2, name: 'POLICY_APP_INCR_HOURLY', schedule: 'Hourly-Incremental', status: selectedClient.status === 'error' ? '失败' : '成功', lastRun: selectedClient.lastBackup },
                ]}
                columns={[
                  { title: '策略名称', dataIndex: 'name', key: 'name' },
                  { title: '调度', dataIndex: 'schedule', key: 'schedule' },
                  { title: '最近状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === '成功' ? 'success' : 'error'}>{s}</Tag> },
                  { title: '最近执行', dataIndex: 'lastRun', key: 'lastRun' },
                ]}
              />
            </div>

            <div style={{ marginTop: 24 }}>
              <div style={{ fontWeight: 500, marginBottom: 12 }}>最近备份历史</div>
              <Table
                size="small"
                pagination={false}
                dataSource={[
                  { key: 1, time: selectedClient.lastBackup, type: 'Full', status: 'completed', dataGB: 125.5, duration: '45分钟' },
                  { key: 2, time: '2024-01-14 02:00:15', type: 'Incremental', status: 'completed', dataGB: 12.3, duration: '8分钟' },
                  { key: 3, time: '2024-01-13 14:00:08', type: 'Incremental', status: selectedClient.status === 'error' ? 'failed' : 'completed', dataGB: 15.1, duration: selectedClient.status === 'error' ? '-' : '10分钟' },
                ]}
                columns={[
                  { title: '执行时间', dataIndex: 'time', key: 'time' },
                  { title: '类型', dataIndex: 'type', key: 'type' },
                  { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color={s === 'completed' ? 'success' : 'error'}>{s === 'completed' ? '成功' : '失败'}</Tag> },
                  { title: '数据量(GB)', dataIndex: 'dataGB', key: 'dataGB' },
                  { title: '耗时', dataIndex: 'duration', key: 'duration' },
                ]}
              />
            </div>

            <div style={{ marginTop: 24, textAlign: 'right' }}>
              <Popconfirm title="确认对该客户端执行连接测试？" onConfirm={handleTestConnection}>
                <Button type="primary" icon={<ApiOutlined />}>连接测试</Button>
              </Popconfirm>
            </div>
          </>
        )}
      </Drawer>
    </div>
  );
}
