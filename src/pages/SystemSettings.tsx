import { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Space, Modal, Form, Input, Select, InputNumber, Popconfirm, message, Descriptions, Badge } from 'antd';
import { PlusOutlined, ApiOutlined, CheckCircleOutlined, CloseCircleOutlined, ReloadOutlined } from '@ant-design/icons';
import { systemApi } from '../services/api';
import type { NbuConnection } from '../mock/data';

export default function SystemSettings() {
  const [connections, setConnections] = useState<NbuConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => { loadConnections(); }, []);

  const loadConnections = async () => {
    setLoading(true);
    const res = await systemApi.getConnections();
    if (res.code === 0) setConnections(res.data);
    setLoading(false);
  };

  const handleAdd = async () => {
    const values = await form.validateFields();
    const res = await systemApi.addConnection(values);
    if (res.code === 0) {
      message.success('连接已添加');
      setModalVisible(false);
      form.resetFields();
      loadConnections();
    }
  };

  const handleTest = async (id: number) => {
    const res = await systemApi.testConnection(id);
    message[res.code === 0 ? 'success' : 'error'](res.message);
    loadConnections();
  };

  const statusMap: Record<string, { color: 'success' | 'error' | 'default'; text: string }> = {
    connected: { color: 'success', text: '已连接' },
    disconnected: { color: 'default', text: '未连接' },
    error: { color: 'error', text: '异常' },
  };

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '主机', dataIndex: 'host', key: 'host', width: 140 },
    { title: '端口', dataIndex: 'port', key: 'port', width: 80 },
    {
      title: '类型', dataIndex: 'type', key: 'type', width: 120,
      render: (t: string) => <Tag color={t === 'rest_api' ? 'blue' : 'green'}>{t === 'rest_api' ? 'REST API' : 'SSH CLI'}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (s: string) => (
        <Badge status={statusMap[s]?.color || 'default'} text={statusMap[s]?.text || s} />
      ),
    },
    { title: '版本', dataIndex: 'version', key: 'version', width: 90 },
    { title: '最后同步', dataIndex: 'lastSync', key: 'lastSync', width: 170 },
    {
      title: 'Mock', dataIndex: 'mockMode', key: 'mockMode', width: 70,
      render: (v: boolean) => v ? <Tag color="orange">Mock</Tag> : <Tag>真实</Tag>,
    },
    {
      title: '操作', key: 'action', width: 120,
      render: (_: unknown, record: NbuConnection) => (
        <Space>
          <Button type="link" size="small" icon={<ApiOutlined />} onClick={() => handleTest(record.id)}>测试</Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card bordered={false} title="NBU连接配置" extra={
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadConnections}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModalVisible(true); }}>添加连接</Button>
        </Space>
      }>
        <Table columns={columns} dataSource={connections} rowKey="id" loading={loading} pagination={false} size="middle" />
      </Card>

      <Card bordered={false} title="系统信息" style={{ marginTop: 16 }}>
        <Descriptions bordered column={2} size="small">
          <Descriptions.Item label="系统版本">v1.0.0</Descriptions.Item>
          <Descriptions.Item label="NBU版本">Veritas NetBackup 10.1.1</Descriptions.Item>
          <Descriptions.Item label="一体机型号">NetBackup 5240</Descriptions.Item>
          <Descriptions.Item label="数据库">PostgreSQL 15</Descriptions.Item>
          <Descriptions.Item label="缓存">Redis 7.0</Descriptions.Item>
          <Descriptions.Item label="认证方式">JWT Token</Descriptions.Item>
        </Descriptions>
      </Card>

      <Modal title="添加NBU连接" open={modalVisible} onOk={handleAdd} onCancel={() => setModalVisible(false)} destroyOnClose>
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="连接名称" rules={[{ required: true, message: '请输入连接名称' }]}>
            <Input placeholder="如 NBU-Master-01" />
          </Form.Item>
          <Form.Item name="host" label="主机地址" rules={[{ required: true, message: '请输入主机地址' }]}>
            <Input placeholder="如 10.0.1.100" />
          </Form.Item>
          <Form.Item name="port" label="端口" rules={[{ required: true, message: '请输入端口' }]}>
            <InputNumber placeholder="1556 或 22" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="type" label="连接类型" rules={[{ required: true, message: '请选择连接类型' }]}>
            <Select placeholder="请选择" options={[
              { value: 'rest_api', label: 'REST API (端口1556)' },
              { value: 'ssh_cli', label: 'SSH CLI (端口22)' },
            ]} />
          </Form.Item>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="认证用户名" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
