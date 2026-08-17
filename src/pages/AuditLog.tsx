import { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Input, Select, Button } from 'antd';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { auditApi } from '../services/api';
import type { AuditLogEntry } from '../mock/data';

export default function AuditLog() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [usernameSearch, setUsernameSearch] = useState('');
  const [actionSearch, setActionSearch] = useState('');

  useEffect(() => { loadLogs(); }, [page]);

  const loadLogs = async () => {
    setLoading(true);
    const res = await auditApi.getLogs({ username: usernameSearch, action: actionSearch, page, pageSize: 20 });
    if (res.code === 0) {
      setLogs(res.data.items);
      setTotal(res.data.total);
    }
    setLoading(false);
  };

  const columns = [
    { title: '时间', dataIndex: 'createdAt', key: 'createdAt', width: 170, sorter: (a: AuditLogEntry, b: AuditLogEntry) => a.createdAt.localeCompare(b.createdAt) },
    { title: '用户', dataIndex: 'username', key: 'username', width: 100 },
    { title: '操作', dataIndex: 'action', key: 'action', width: 120 },
    { title: '资源', dataIndex: 'resource', key: 'resource', width: 100, render: (v: string) => <Tag>{v}</Tag> },
    { title: '详情', dataIndex: 'detail', key: 'detail', ellipsis: true },
    { title: 'IP地址', dataIndex: 'ipAddress', key: 'ipAddress', width: 140 },
    {
      title: '结果', dataIndex: 'result', key: 'result', width: 80,
      render: (r: string) => <Tag color={r === 'success' ? 'success' : 'error'}>{r === 'success' ? '成功' : '失败'}</Tag>,
    },
  ];

  return (
    <Card bordered={false}>
      <div className="table-toolbar">
        <Space>
          <Input placeholder="搜索用户" allowClear prefix={<SearchOutlined />} onChange={(e) => setUsernameSearch(e.target.value)} style={{ width: 160 }} />
          <Select placeholder="操作类型" allowClear style={{ width: 150 }} onChange={(v) => setActionSearch(v || '')}
            options={[
              { value: '登录系统', label: '登录系统' },
              { value: '取消任务', label: '取消任务' },
              { value: '暂停任务', label: '暂停任务' },
              { value: '恢复任务', label: '恢复任务' },
              { value: '查询Catalog', label: '查询Catalog' },
              { value: '导出Catalog', label: '导出Catalog' },
              { value: '修改用户', label: '修改用户' },
              { value: '创建角色', label: '创建角色' },
              { value: '修改配置', label: '修改配置' },
            ]}
          />
          <Button icon={<SearchOutlined />} onClick={() => { setPage(1); loadLogs(); }}>查询</Button>
        </Space>
        <Button icon={<ReloadOutlined />} onClick={loadLogs}>刷新</Button>
      </div>
      <Table
        columns={columns}
        dataSource={logs}
        rowKey="id"
        loading={loading}
        pagination={{ current: page, pageSize: 20, total, onChange: setPage, showTotal: (t) => `共 ${t} 条` }}
        size="middle"
      />
    </Card>
  );
}
