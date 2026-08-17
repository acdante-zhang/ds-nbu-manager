import { useState, useMemo } from 'react';
import { Card, Table, Tag, Row, Col, Statistic, Button, Select, Space, Modal, Input, message, Badge } from 'antd';
import { BellOutlined, ExclamationCircleOutlined, WarningOutlined, InfoCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import ReactECharts from 'echarts-for-react';
import { mockAlerts, getAlertStats, getAlertTrend } from '../mock/data';
import type { AlertItem } from '../mock/data';

export default function AlertCenter() {
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [noteModal, setNoteModal] = useState<{ visible: boolean; alert: AlertItem | null; action: string }>({ visible: false, alert: null, action: '' });
  const [noteText, setNoteText] = useState('');
  const [alerts, setAlerts] = useState<AlertItem[]>(mockAlerts);

  const stats = useMemo(() => getAlertStats(), []);
  const trendData = useMemo(() => getAlertTrend(), []);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const matchLevel = !levelFilter || a.level === levelFilter;
      const matchStatus = !statusFilter || a.status === statusFilter;
      return matchLevel && matchStatus;
    });
  }, [alerts, levelFilter, statusFilter]);

  const handleAction = (alert: AlertItem, action: string) => {
    setNoteModal({ visible: true, alert, action });
    setNoteText(alert.note || '');
  };

  const handleConfirm = () => {
    if (!noteModal.alert) return;
    const newStatus = noteModal.action === 'acknowledge' ? 'acknowledged' : 'resolved';
    setAlerts((prev) => prev.map((a) => a.id === noteModal.alert!.id ? { ...a, status: newStatus as AlertItem['status'], note: noteText } : a));
    message.success(noteModal.action === 'acknowledge' ? '告警已确认' : '告警已标记为已解决');
    setNoteModal({ visible: false, alert: null, action: '' });
  };

  const columns: ColumnsType<AlertItem> = [
    {
      title: '级别', dataIndex: 'level', key: 'level', width: 80,
      render: (l: string) => {
        const map: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
          critical: { color: 'error', icon: <ExclamationCircleOutlined />, label: '严重' },
          warning: { color: 'warning', icon: <WarningOutlined />, label: '警告' },
          info: { color: 'processing', icon: <InfoCircleOutlined />, label: '提示' },
        };
        const cfg = map[l];
        return <Tag color={cfg.color} icon={cfg.icon}>{cfg.label}</Tag>;
      },
      filters: [{ text: '严重', value: 'critical' }, { text: '警告', value: 'warning' }, { text: '提示', value: 'info' }],
      onFilter: (value, record) => record.level === value,
    },
    { title: '告警类型', dataIndex: 'type', key: 'type', width: 130 },
    { title: '告警内容', dataIndex: 'content', key: 'content', ellipsis: true },
    { title: '来源', dataIndex: 'source', key: 'source', width: 130 },
    { title: '发生时间', dataIndex: 'createdAt', key: 'createdAt', width: 180, sorter: (a, b) => a.createdAt.localeCompare(b.createdAt) },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => {
        const map: Record<string, { color: string; label: string }> = {
          pending: { color: 'error', label: '未处理' },
          acknowledged: { color: 'warning', label: '已确认' },
          resolved: { color: 'success', label: '已解决' },
        };
        const cfg = map[s];
        return <Tag color={cfg.color}>{cfg.label}</Tag>;
      },
      filters: [{ text: '未处理', value: 'pending' }, { text: '已确认', value: 'acknowledged' }, { text: '已解决', value: 'resolved' }],
      onFilter: (value, record) => record.status === value,
    },
    {
      title: '操作', key: 'action', width: 160, fixed: 'right',
      render: (_, r) => (
        <Space size="small">
          {r.status === 'pending' && <Button type="link" size="small" onClick={() => handleAction(r, 'acknowledge')}>确认</Button>}
          {r.status !== 'resolved' && <Button type="link" size="small" onClick={() => handleAction(r, 'resolve')}>解决</Button>}
          {r.status === 'resolved' && <span style={{ color: 'rgba(0,0,0,0.25)', fontSize: 12 }}>已关闭</span>}
        </Space>
      ),
    },
  ];

  const trendOption = {
    tooltip: { trigger: 'axis' as const, axisPointer: { type: 'shadow' as const } },
    legend: { data: ['严重', '警告', '提示'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category' as const, data: trendData.map((d) => d.date) },
    yAxis: { type: 'value' as const, minInterval: 1 },
    series: [
      { name: '严重', type: 'bar', stack: 'total', data: trendData.map((d) => d.critical), itemStyle: { color: '#ff4d4f' } },
      { name: '警告', type: 'bar', stack: 'total', data: trendData.map((d) => d.warning), itemStyle: { color: '#faad14' } },
      { name: '提示', type: 'bar', stack: 'total', data: trendData.map((d) => d.info), itemStyle: { color: '#1677ff' } },
    ],
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card><Statistic title="今日新增" value={stats.todayNew} prefix={<BellOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="未处理" value={stats.pending} valueStyle={{ color: '#cf1322' }} prefix={<ExclamationCircleOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="已解决" value={stats.resolved} valueStyle={{ color: '#3f8600' }} prefix={<CheckCircleOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="严重告警" value={stats.critical} valueStyle={{ color: '#cf1322' }} prefix={<WarningOutlined />} /></Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>告警趋势（近7天）</div>
        <ReactECharts option={trendOption} style={{ height: 280 }} />
      </Card>

      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <Space wrap>
            <Select placeholder="告警级别" allowClear style={{ width: 130 }} onChange={(v) => setLevelFilter(v || '')}>
              <Select.Option value="critical">严重</Select.Option>
              <Select.Option value="warning">警告</Select.Option>
              <Select.Option value="info">提示</Select.Option>
            </Select>
            <Select placeholder="处理状态" allowClear style={{ width: 130 }} onChange={(v) => setStatusFilter(v || '')}>
              <Select.Option value="pending">未处理</Select.Option>
              <Select.Option value="acknowledged">已确认</Select.Option>
              <Select.Option value="resolved">已解决</Select.Option>
            </Select>
          </Space>
          <Badge count={filteredAlerts.length} style={{ backgroundColor: '#1677ff' }}>
            <Button>刷新</Button>
          </Badge>
        </div>
        <Table columns={columns} dataSource={filteredAlerts} rowKey="id" size="small" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} scroll={{ x: 1000 }} />
      </Card>

      <Modal
        title={noteModal.action === 'acknowledge' ? '确认告警' : '标记已解决'}
        open={noteModal.visible}
        onOk={handleConfirm}
        onCancel={() => setNoteModal({ visible: false, alert: null, action: '' })}
        okText="确认"
        cancelText="取消"
      >
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>告警内容：</div>
          <div style={{ color: 'rgba(0,0,0,0.65)' }}>{noteModal.alert?.content}</div>
        </div>
        <div>
          <div style={{ fontWeight: 500, marginBottom: 4 }}>处理备注：</div>
          <Input.TextArea rows={3} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="请输入处理备注..." />
        </div>
      </Modal>
    </div>
  );
}
