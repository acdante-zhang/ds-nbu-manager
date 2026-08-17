import { useState, useMemo } from 'react';
import { Card, Table, Tag, Row, Col, Button, Select, Space, DatePicker, Modal, message, Tabs, Descriptions } from 'antd';
import { FileTextOutlined, BarChartOutlined, DownloadOutlined, SettingOutlined, EyeOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { mockReportTemplates, generateDailyReport } from '../mock/data';
import type { ReportTemplate } from '../mock/data';

const { RangePicker } = DatePicker;

export default function ReportCenter() {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [customVisible, setCustomVisible] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [reportData, setReportData] = useState<ReturnType<typeof generateDailyReport>>([]);

  const dailyReport = useMemo(() => generateDailyReport(), []);

  const handlePreview = (template: ReportTemplate) => {
    setSelectedTemplate(template);
    const data = generateDailyReport();
    setReportData(data);
    setPreviewVisible(true);
  };

  const handleExport = (format: string) => {
    message.success(`报表已导出为 ${format} 格式`);
  };

  const templateColumns: ColumnsType<ReportTemplate> = [
    { title: '报表名称', dataIndex: 'name', key: 'name', width: 220, render: (t) => <span style={{ fontWeight: 500 }}>{t}</span> },
    { title: '说明', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 100,
      render: (t: string) => {
        const map: Record<string, { color: string; label: string }> = {
          daily: { color: 'blue', label: '日报' },
          weekly: { color: 'green', label: '周报' },
          monthly: { color: 'purple', label: '月报' },
          custom: { color: 'orange', label: '自定义' },
        };
        const cfg = map[t];
        return <Tag color={cfg.color}>{cfg.label}</Tag>;
      },
    },
    {
      title: '包含指标', dataIndex: 'metrics', key: 'metrics', width: 260,
      render: (m: string[]) => m.map((metric) => <Tag key={metric} style={{ marginBottom: 2 }}>{metric}</Tag>),
    },
    {
      title: '操作', key: 'action', width: 200, fixed: 'right',
      render: (_, r) => (
        <Space size="small">
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handlePreview(r)}>预览</Button>
          <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => handleExport('CSV')}>CSV</Button>
          <Button type="link" size="small" icon={<DownloadOutlined />} onClick={() => handleExport('Excel')}>Excel</Button>
        </Space>
      ),
    },
  ];

  const reportColumns: ColumnsType<ReturnType<typeof generateDailyReport>[0]> = [
    { title: '日期', dataIndex: 'date', key: 'date', width: 120 },
    { title: '客户端', dataIndex: 'client', key: 'client', width: 160 },
    { title: '策略', dataIndex: 'policy', key: 'policy', width: 200 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (s: string) => <Tag color={s === '成功' ? 'success' : 'error'}>{s}</Tag>,
    },
    { title: '数据量(GB)', dataIndex: 'dataGB', key: 'dataGB', width: 110 },
    { title: '耗时', dataIndex: 'duration', key: 'duration', width: 100 },
    { title: '文件数', dataIndex: 'files', key: 'files', width: 100, render: (v: number) => v.toLocaleString() },
  ];

  const summaryStats = useMemo(() => {
    const total = dailyReport.length;
    const success = dailyReport.filter((r) => r.status === '成功').length;
    const totalData = dailyReport.reduce((s, r) => s + r.dataGB, 0);
    return { total, success, failed: total - success, rate: ((success / total) * 100).toFixed(1), totalData: totalData.toFixed(1) };
  }, [dailyReport]);

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <FileTextOutlined style={{ fontSize: 28, color: '#1677ff', marginBottom: 8 }} />
              <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.45)' }}>预置报表模板</div>
              <div style={{ fontSize: 24, fontWeight: 600 }}>{mockReportTemplates.length}</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <BarChartOutlined style={{ fontSize: 28, color: '#52c41a', marginBottom: 8 }} />
              <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.45)' }}>今日备份成功率</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: '#3f8600' }}>{summaryStats.rate}%</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small">
            <div style={{ textAlign: 'center' }}>
              <BarChartOutlined style={{ fontSize: 28, color: '#722ed1', marginBottom: 8 }} />
              <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.45)' }}>今日备份数据量</div>
              <div style={{ fontSize: 24, fontWeight: 600 }}>{summaryStats.totalData} GB</div>
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card size="small" style={{ cursor: 'pointer' }} onClick={() => setCustomVisible(true)}>
            <div style={{ textAlign: 'center' }}>
              <SettingOutlined style={{ fontSize: 28, color: '#fa8c16', marginBottom: 8 }} />
              <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.45)' }}>自定义报表</div>
              <div style={{ fontSize: 16, fontWeight: 500, color: '#fa8c16' }}>点击配置</div>
            </div>
          </Card>
        </Col>
      </Row>

      <Card>
        <Tabs
          defaultActiveKey="templates"
          items={[
            {
              key: 'templates',
              label: '报表模板',
              children: (
                <Table columns={templateColumns} dataSource={mockReportTemplates} rowKey="id" size="small" pagination={false} scroll={{ x: 1000 }} />
              ),
            },
            {
              key: 'recent',
              label: '最近生成',
              children: (
                <Table
                  size="small"
                  pagination={{ pageSize: 10 }}
                  dataSource={[
                    { key: 1, name: '每日备份摘要报表', time: '2024-01-15 08:00:00', status: '已完成', format: 'PDF' },
                    { key: 2, name: '周度SLA达成率报表', time: '2024-01-14 09:00:00', status: '已完成', format: 'Excel' },
                    { key: 3, name: '存储容量趋势报表', time: '2024-01-01 10:00:00', status: '已完成', format: 'PDF' },
                    { key: 4, name: '客户端合规检查报表', time: '2024-01-15 07:30:00', status: '已完成', format: 'CSV' },
                  ]}
                  columns={[
                    { title: '报表名称', dataIndex: 'name', key: 'name' },
                    { title: '生成时间', dataIndex: 'time', key: 'time' },
                    { title: '状态', dataIndex: 'status', key: 'status', render: (s: string) => <Tag color="success">{s}</Tag> },
                    { title: '格式', dataIndex: 'format', key: 'format', render: (f: string) => <Tag>{f}</Tag> },
                    {
                      title: '操作', key: 'action', render: () => (
                        <Space>
                          <Button type="link" size="small" icon={<EyeOutlined />}>查看</Button>
                          <Button type="link" size="small" icon={<DownloadOutlined />}>下载</Button>
                        </Space>
                      ),
                    },
                  ]}
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal
        title={`报表预览 - ${selectedTemplate?.name || ''}`}
        open={previewVisible}
        onCancel={() => setPreviewVisible(false)}
        width={1000}
        footer={[
          <Button key="csv" icon={<DownloadOutlined />} onClick={() => handleExport('CSV')}>导出CSV</Button>,
          <Button key="excel" type="primary" icon={<DownloadOutlined />} onClick={() => handleExport('Excel')}>导出Excel</Button>,
          <Button key="close" onClick={() => setPreviewVisible(false)}>关闭</Button>,
        ]}
      >
        <Descriptions size="small" bordered column={4} style={{ marginBottom: 16 }}>
          <Descriptions.Item label="总任务数">{summaryStats.total}</Descriptions.Item>
          <Descriptions.Item label="成功">{summaryStats.success}</Descriptions.Item>
          <Descriptions.Item label="失败">{summaryStats.failed}</Descriptions.Item>
          <Descriptions.Item label="成功率">{summaryStats.rate}%</Descriptions.Item>
          <Descriptions.Item label="总数据量" span={4}>{summaryStats.totalData} GB</Descriptions.Item>
        </Descriptions>
        <Table columns={reportColumns} dataSource={reportData} rowKey={(_, i) => String(i)} size="small" pagination={{ pageSize: 10 }} scroll={{ x: 900 }} />
      </Modal>

      <Modal
        title="自定义报表配置"
        open={customVisible}
        onCancel={() => setCustomVisible(false)}
        onOk={() => { message.success('自定义报表生成中...'); setCustomVisible(false); }}
        okText="生成报表"
        cancelText="取消"
        width={600}
      >
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>报表类型</div>
          <Select style={{ width: '100%' }} defaultValue="daily">
            <Select.Option value="daily">每日备份摘要</Select.Option>
            <Select.Option value="weekly">周度SLA达成率</Select.Option>
            <Select.Option value="storage">存储容量趋势</Select.Option>
            <Select.Option value="compliance">客户端合规检查</Select.Option>
          </Select>
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>时间范围</div>
          <RangePicker style={{ width: '100%' }} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>客户端范围</div>
          <Select mode="multiple" style={{ width: '100%' }} placeholder="选择客户端（留空为全部）" options={[
            { label: 'prod-db-01', value: 'prod-db-01' },
            { label: 'prod-app-01', value: 'prod-app-01' },
            { label: 'file-server-01', value: 'file-server-01' },
            { label: 'oracle-db-01', value: 'oracle-db-01' },
          ]} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 500, marginBottom: 8 }}>导出格式</div>
          <Select style={{ width: '100%' }} defaultValue="pdf">
            <Select.Option value="pdf">PDF</Select.Option>
            <Select.Option value="excel">Excel</Select.Option>
            <Select.Option value="csv">CSV</Select.Option>
          </Select>
        </div>
      </Modal>
    </div>
  );
}
