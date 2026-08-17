import { useState } from 'react';
import { Table, Card, Tag, Button, Space, Modal, Form, Input, Transfer, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

interface RoleRecord {
  id: number;
  name: string;
  label: string;
  description: string;
  permissions: string[];
  userCount: number;
}

const allPermissions = [
  { key: 'job:list', title: '查看任务列表' },
  { key: 'job:detail', title: '查看任务详情' },
  { key: 'job:cancel', title: '取消任务' },
  { key: 'job:suspend', title: '暂停任务' },
  { key: 'job:resume', title: '恢复任务' },
  { key: 'job:delete', title: '删除任务' },
  { key: 'catalog:query', title: '查询Catalog' },
  { key: 'catalog:export', title: '导出Catalog' },
  { key: 'content:view', title: '查看备份内容' },
  { key: 'system:config', title: '系统配置' },
  { key: 'user:manage', title: '用户管理' },
  { key: 'role:manage', title: '角色管理' },
  { key: 'audit:view', title: '审计日志' },
];

const initialRoles: RoleRecord[] = [
  { id: 1, name: 'admin', label: '系统管理员', description: '拥有所有权限', permissions: allPermissions.map((p) => p.key), userCount: 1 },
  { id: 2, name: 'backup_admin', label: '备份管理员', description: '管理备份策略和任务', permissions: ['job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume', 'catalog:query', 'catalog:export', 'content:view', 'system:config'], userCount: 1 },
  { id: 3, name: 'operator', label: '备份操作员', description: '执行日常备份操作', permissions: ['job:list', 'job:detail', 'job:cancel', 'job:suspend', 'job:resume', 'catalog:query', 'content:view'], userCount: 1 },
  { id: 4, name: 'auditor', label: '审计员', description: '查看日志和审计信息', permissions: ['job:list', 'job:detail', 'catalog:query', 'content:view', 'audit:view'], userCount: 1 },
  { id: 5, name: 'user', label: '普通用户', description: '只读查看权限', permissions: ['job:list', 'job:detail', 'catalog:query', 'content:view'], userCount: 1 },
];

export default function RoleManagement() {
  const [roles, setRoles] = useState<RoleRecord[]>(initialRoles);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleRecord | null>(null);
  const [form] = Form.useForm();
  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);

  const handleAdd = () => {
    setEditingRole(null);
    form.resetFields();
    setSelectedPerms([]);
    setModalVisible(true);
  };

  const handleEdit = (role: RoleRecord) => {
    setEditingRole(role);
    form.setFieldsValue({ name: role.name, label: role.label, description: role.description });
    setSelectedPerms(role.permissions);
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    setRoles(roles.filter((r) => r.id !== id));
    message.success('角色已删除');
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    if (editingRole) {
      setRoles(roles.map((r) => r.id === editingRole.id ? { ...r, ...values, permissions: selectedPerms } : r));
      message.success('角色已更新');
    } else {
      const newRole: RoleRecord = {
        id: roles.length + 1, ...values, permissions: selectedPerms, userCount: 0,
      };
      setRoles([...roles, newRole]);
      message.success('角色已创建');
    }
    setModalVisible(false);
  };

  const columns = [
    { title: '角色名称', dataIndex: 'label', key: 'label', width: 140 },
    { title: '标识', dataIndex: 'name', key: 'name', width: 140, render: (v: string) => <Tag>{v}</Tag> },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '权限数', key: 'permCount', width: 80,
      render: (_: unknown, r: RoleRecord) => <Tag color="blue">{r.permissions.length}</Tag>,
    },
    { title: '用户数', dataIndex: 'userCount', key: 'userCount', width: 80 },
    {
      title: '操作', key: 'action', width: 140,
      render: (_: unknown, record: RoleRecord) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          {record.name !== 'admin' && (
            <Popconfirm title="确认删除该角色？" onConfirm={() => handleDelete(record.id)}>
              <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  const permColumns = [
    { title: '权限标识', dataIndex: 'key', key: 'key' },
    { title: '权限名称', dataIndex: 'title', key: 'title' },
    {
      title: '已分配', key: 'assigned', width: 80,
      render: (_: unknown, record: { key: string }) => selectedPerms.includes(record.key) ? <Tag color="green">是</Tag> : <Tag>否</Tag>,
    },
  ];

  return (
    <Card bordered={false}>
      <div className="table-toolbar">
        <span style={{ fontSize: 16, fontWeight: 600 }}>角色列表</span>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新建角色</Button>
      </div>
      <Table columns={columns} dataSource={roles} rowKey="id" pagination={false} size="middle" />

      <Modal
        title={editingRole ? '编辑角色' : '新建角色'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={700}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="角色标识" rules={[{ required: true }]}>
            <Input placeholder="如 backup_admin" disabled={!!editingRole} />
          </Form.Item>
          <Form.Item name="label" label="角色名称" rules={[{ required: true }]}>
            <Input placeholder="如 备份管理员" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea placeholder="角色描述" rows={2} />
          </Form.Item>
        </Form>
        <div style={{ marginTop: 16, marginBottom: 8, fontWeight: 500 }}>权限配置</div>
        <Table
          columns={permColumns}
          dataSource={allPermissions}
          rowKey="key"
          size="small"
          pagination={false}
          scroll={{ y: 250 }}
          onRow={(record) => ({
            onClick: () => {
              setSelectedPerms((prev) =>
                prev.includes(record.key) ? prev.filter((k) => k !== record.key) : [...prev, record.key]
              );
            },
            style: { cursor: 'pointer' },
          })}
        />
      </Modal>
    </Card>
  );
}
