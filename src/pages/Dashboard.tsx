import { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Spin } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ScheduleOutlined,
  CloudServerOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
} from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { systemApi } from '../services/api';
import type { DashboardStats, NbuJob } from '../mock/data';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<NbuJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [dashRes, jobsRes] = await Promise.all([
      systemApi.getDashboard(),
      systemApi.getConnections().then(() => import('../services/api').then((api) => api.jobsApi.list({ page: 1, pageSize: 10 }))),
    ]);
    if (dashRes.code === 0) setStats(dashRes.data);
    if (jobsRes.code === 0) setRecentJobs(jobsRes.data.items);
    setLoading(false);
  };

  const statusMap: Record<string, { color: string; text: string }> = {
    active: { color: 'processing', text: '运行中' },
    completed: { color: 'success', text: '已完成' },
    failed: { color: 'error', text: '失败' },
    suspended: { color: 'warning', text: '已暂停' },
    canceled: { color: 'default', text: '已取消' },
  };

  const jobColumns = [
    { title: '任务ID', dataIndex: 'jobId', key: 'jobId', width: 90 },
    { title: '策略名称', dataIndex: 'policyName', key: 'policyName', ellipsis: true },
    { title: '客户端', dataIndex: 'clientName', key: 'clientName', width: 130 },
    { title: '类型', dataIndex: 'type', key: 'type', width: 100 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 90,
      render: (s: string) => <Tag color={statusMap[s]?.color}>{statusMap[s]?.text || s}</Tag>,
    },
    { title: '开始时间', dataIndex: 'startTime', key: 'startTime', width: 160 },
  ];

  if (loading || !stats) {
    return <div style={{ textAlign: 'center', padding: 100 }}><Spin size="large" /></div>;
  }

  // Trend line chart
  const trendOption = {
    tooltip: { trigger: 'axis' as const },
    legend: { data: ['成功', '失败'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category' as const, data: stats.trendData.map((d) => d.date) },
    yAxis: { type: 'value' as const },
    series: [
      { name: '成功', type: 'line', smooth: true, data: stats.trendData.map((d) => d.success), areaStyle: { opacity: 0.1 }, color: '#52c41a' },
      { name: '失败', type: 'line', smooth: true, data: stats.trendData.map((d) => d.failed), color: '#ff4d4f' },
    ],
  };

  // Volume bar chart
  const volumeOption = {
    tooltip: { trigger: 'axis' as const },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category' as const, data: stats.volumeData.map((d) => d.name), axisLabel: { rotate: 30 } },
    yAxis: { type: 'value' as const, name: '数据量(GB)' },
    series: [{ type: 'bar', data: stats.volumeData.map((d) => d.value), color: '#1677ff', barMaxWidth: 40 }],
  };

  // Client distribution pie chart
  const pieOption = {
    tooltip: { trigger: 'item' as const },
    legend: { orient: 'vertical' as const, left: 'left' },
    series: [{
      type: 'pie', radius: ['40%', '70%'], avoidLabelOverlap: false,
      label: { show: true, formatter: '{b}: {d}%' },
      data: stats.clientDistribution,
    }],
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <Statistic
              title="今日任务数"
              value={stats.todayJobs}
              prefix={<ScheduleOutlined />}
              valueStyle={{ color: '#1677ff' }}
              suffix={<span style={{ fontSize: 12, color: '#52c41a' }}><ArrowUpOutlined /> 12%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <Statistic
              title="成功率"
              value={stats.successRate}
              precision={1}
              suffix="%"
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <Statistic
              title="失败任务"
              value={stats.failedCount}
              prefix={<CloseCircleOutlined />}
              valueStyle={{ color: '#ff4d4f' }}
              suffix={<span style={{ fontSize: 12, color: '#ff4d4f' }}><ArrowDownOutlined /> 3%</span>}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <Statistic
              title="今日数据量"
              value={stats.totalDataGB}
              precision={1}
              suffix="TB"
              prefix={<CloudServerOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card className="chart-card" title="备份成功率趋势（近7天）" bordered={false}>
            <ReactECharts option={trendOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card className="chart-card" title="客户端分布" bordered={false}>
            <ReactECharts option={pieOption} style={{ height: 300 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card className="chart-card" title="各客户端备份数据量(GB)" bordered={false}>
            <ReactECharts option={volumeOption} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card className="chart-card" title="最近任务" bordered={false} bodyStyle={{ padding: '0' }}>
            <Table
              columns={jobColumns}
              dataSource={recentJobs}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ y: 250 }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
