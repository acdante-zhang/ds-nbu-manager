import { useState, useMemo } from 'react';
import { Card, Table, Tag, Progress, Row, Col, Statistic, Tabs, Space, Button, Input } from 'antd';
import { DatabaseOutlined, CloudServerOutlined, HddOutlined, ReloadOutlined, DownloadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import ReactECharts from 'echarts-for-react';
import { mockStorageUnits, mockDiskPools, mockMediaServers, getStorageTrend } from '../mock/data';
import type { StorageUnit, DiskPool, MediaServer } from '../mock/data';

export default function StorageManagement() {
  const [searchText, setSearchText] = useState('');

  const storageTrend = useMemo(() => getStorageTrend(), []);

  const totalCapacity = useMemo(() => mockStorageUnits.reduce((s, u) => s + u.totalCapacityGB, 0), []);
  const totalUsed = useMemo(() => mockStorageUnits.reduce((s, u) => s + u.usedCapacityGB, 0), []);
  const usageRate = ((totalUsed / totalCapacity) * 100).toFixed(1);

  const filteredUnits = mockStorageUnits.filter((u) =>
    u.name.toLowerCase().includes(searchText.toLowerCase()) ||
    u.type.toLowerCase().includes(searchText.toLowerCase())
  );

  const unitColumns: ColumnsType<StorageUnit> = [
    { title: '存储单元名称', dataIndex: 'name', key: 'name', width: 220 },
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 130,
      render: (t: string) => {
        const colors: Record<string, string> = { AdvancedDisk: 'blue', MSDP: 'purple', Disk: 'cyan', Tape: 'orange' };
        return <Tag color={colors[t] || 'default'}>{t}</Tag>;
      },
      filters: [
        { text: 'AdvancedDisk', value: 'AdvancedDisk' },
        { text: 'MSDP', value: 'MSDP' },
        { text: 'Disk', value: 'Disk' },
        { text: 'Tape', value: 'Tape' },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: '容量(已用/总量)', key: 'capacity', width: 220,
      render: (_, r) => {
        const pct = +((r.usedCapacityGB / r.totalCapacityGB) * 100).toFixed(1);
        return (
          <div>
            <Progress percent={pct} size="small" status={pct > 85 ? 'exception' : 'active'} />
            <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>
              {(r.usedCapacityGB / 1000).toFixed(1)} TB / {(r.totalCapacityGB / 1000).toFixed(1)} TB
            </span>
          </div>
        );
      },
      sorter: (a, b) => (a.usedCapacityGB / a.totalCapacityGB) - (b.usedCapacityGB / b.totalCapacityGB),
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (s: string) => <Tag color={s === 'active' ? 'success' : s === 'error' ? 'error' : 'default'}>{s === 'active' ? '活跃' : s === 'error' ? '异常' : '停用'}</Tag>,
    },
    { title: '关联SLP', dataIndex: 'slp', key: 'slp', width: 150 },
    { title: '介质服务器', dataIndex: 'mediaServer', key: 'mediaServer', width: 150 },
  ];

  const poolColumns: ColumnsType<DiskPool> = [
    { title: '磁盘池名称', dataIndex: 'name', key: 'name', width: 220 },
    { title: '服务器', dataIndex: 'server', key: 'server', width: 150 },
    {
      title: '容量使用率', key: 'usage', width: 260,
      render: (_, r) => {
        const pct = +((r.usedCapacityGB / r.totalCapacityGB) * 100).toFixed(1);
        return (
          <div>
            <Progress percent={pct} size="small" status={pct > r.highWaterMark ? 'exception' : 'active'} />
            <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>
              高水位标记: {r.highWaterMark}%
            </span>
          </div>
        );
      },
      sorter: (a, b) => (a.usedCapacityGB / a.totalCapacityGB) - (b.usedCapacityGB / b.totalCapacityGB),
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => {
        const colors: Record<string, string> = { healthy: 'success', warning: 'warning', critical: 'error' };
        const labels: Record<string, string> = { healthy: '健康', warning: '警告', critical: '严重' };
        return <Tag color={colors[s]}>{labels[s]}</Tag>;
      },
    },
    {
      title: '可用容量', key: 'available', width: 120,
      render: (_, r) => `${((r.totalCapacityGB - r.usedCapacityGB) / 1000).toFixed(1)} TB`,
    },
  ];

  const serverColumns: ColumnsType<MediaServer> = [
    { title: '服务器名称', dataIndex: 'name', key: 'name', width: 180 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => {
        const colors: Record<string, string> = { online: 'success', offline: 'default', error: 'error' };
        const labels: Record<string, string> = { online: '在线', offline: '离线', error: '异常' };
        return <Tag color={colors[s]}>{labels[s]}</Tag>;
      },
    },
    { title: '操作系统', dataIndex: 'os', key: 'os', width: 180 },
    { title: 'NBU版本', dataIndex: 'version', key: 'version', width: 100 },
    { title: '关联存储单元数', dataIndex: 'storageUnitCount', key: 'storageUnitCount', width: 140, sorter: (a, b) => a.storageUnitCount - b.storageUnitCount },
    { title: '最近活动时间', dataIndex: 'lastActivity', key: 'lastActivity', width: 180, sorter: (a, b) => a.lastActivity.localeCompare(b.lastActivity) },
  ];

  const trendOption = {
    tooltip: { trigger: 'axis' as const },
    legend: { data: ['已使用', '总容量'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category' as const, data: storageTrend.map((d) => d.date), boundaryGap: false },
    yAxis: { type: 'value' as const, axisLabel: { formatter: (v: number) => `${(v / 1000).toFixed(0)} TB` } },
    series: [
      { name: '已使用', type: 'line', smooth: true, areaStyle: { opacity: 0.3 }, data: storageTrend.map((d) => d.used), itemStyle: { color: '#1677ff' } },
      { name: '总容量', type: 'line', smooth: true, lineStyle: { type: 'dashed' as const }, data: storageTrend.map((d) => d.total), itemStyle: { color: '#d9d9d9' } },
    ],
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card><Statistic title="存储总容量" value={totalCapacity / 1000} precision={1} suffix="TB" prefix={<DatabaseOutlined />} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="已使用容量" value={totalUsed / 1000} precision={1} suffix="TB" prefix={<HddOutlined />} valueStyle={{ color: '#cf1322' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="使用率" value={usageRate} suffix="%" valueStyle={{ color: +usageRate > 80 ? '#cf1322' : '#3f8600' }} /></Card>
        </Col>
        <Col span={6}>
          <Card><Statistic title="介质服务器" value={mockMediaServers.length} suffix="台" prefix={<CloudServerOutlined />} /></Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 8, fontWeight: 500 }}>存储使用趋势（近30天）</div>
        <ReactECharts option={trendOption} style={{ height: 300 }} />
      </Card>

      <Card>
        <Tabs
          defaultActiveKey="units"
          items={[
            {
              key: 'units',
              label: '存储单元',
              children: (
                <div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                    <Input.Search placeholder="搜索存储单元名称或类型" allowClear style={{ width: 300 }} onSearch={setSearchText} />
                    <Space>
                      <Button icon={<ReloadOutlined />}>刷新</Button>
                      <Button icon={<DownloadOutlined />}>导出</Button>
                    </Space>
                  </div>
                  <Table columns={unitColumns} dataSource={filteredUnits} rowKey="id" size="small" pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }} />
                </div>
              ),
            },
            {
              key: 'pools',
              label: '磁盘池',
              children: (
                <div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                    <Space><Button icon={<ReloadOutlined />}>刷新</Button></Space>
                  </div>
                  <Table columns={poolColumns} dataSource={mockDiskPools} rowKey="id" size="small" pagination={false} />
                </div>
              ),
            },
            {
              key: 'servers',
              label: '介质服务器',
              children: (
                <div>
                  <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                    <Space><Button icon={<ReloadOutlined />}>刷新</Button></Space>
                  </div>
                  <Table columns={serverColumns} dataSource={mockMediaServers} rowKey="id" size="small" pagination={false} />
                </div>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}
