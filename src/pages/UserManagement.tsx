import { useState, useEffect } from 'react';
import { Table, Card, Tag, Button, Space, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { mockUsers } from '../mock/data';

const roleMap: Record<string, string> = {
  admin: '系统管理员',
  backup_admin: '备份管理员',
  operator: '备份操作员',
  auditor: '审计员',
  user: '普通用户',
};

const roleColorMap: Record<string, string> = {
  admin: 'red',
  backup_admin: 'blue',
  operator: 'green',
  auditor: 'purple',
  user: 'default',
};

interface UserRecord {
  id: number;
  username: string;
  realName: string;
  email: string;
  role: string;
  status: string;
  lastLogin: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [form] = Form.useForm();

  useEffect(() => { loadUsers(); }, []);

  const loadUsers = async () => {
    setLoading(true);
    const data = mockUsers.map((u) => ({
      id: u.id, username: u.username, realName: u.realName,
      email: u.email, role: u.role, status: 'active',
      lastLogin: '2024-01-15 10:30:00',
    }));
    setUsers(data);
    setLoading(false);
  };

  const handleAdd = () => {
    setEditingUser(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (user: UserRecord) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    setUsers(users.filter((u) => u.id !== id));
    message.success('用户已删除');
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    if (editingUser) {
      setUsers(users.map((u) => u.id === editingUser.id ? { ...u, ...values } : u));
      message.success('用户已更新');
    } else {
      const newUser: UserRecord = {
        id: users.length + 1, ...values, status: 'active',
        lastLogin: '-',
      };
      setUsers([...users, newUser]);
      message.success('用户已创建');
    }
    setModalVisible(false);
  };

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username', width: 120 },
    { title: '姓名', dataIndex: 'realName', key: 'realName', width: 120 },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色', dataIndex: 'role', key: 'role', width: 120,
      render: (r: string) => <Tag color={roleColorMap[r]}>{roleMap[r] || r}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 80,
      render: (s: string) => <Tag color={s === 'active' ? 'success' : 'default'}>{s === 'active' ? '正常' : '禁用'}</Tag>,
    },
    { title: '最后登录', dataIndex: 'lastLogin', key: 'lastLogin', width: 170 },
    {
      title: '操作', key: 'action', width: 140,
      render: (_: unknown, record: UserRecord) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除该用户？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card bordered={false}>
      <div className="table-toolbar">
        <span style={{ fontSize: 16, fontWeight: 600 }}>用户列表</span>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={loadUsers}>刷新</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新建用户</Button>
        </Space>
      </div>
      <Table columns={columns} dataSource={users} rowKey="id" loading={loading} pagination={false} size="middle" />

      <Modal
        title={editingUser ? '编辑用户' : '新建用户'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input placeholder="请输入用户名" disabled={!!editingUser} />
          </Form.Item>
          <Form.Item name="realName" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email', message: '请输入有效邮箱' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="role" label="角色" rules={[{ required: true, message: '请选择角色' }]}>
            <Select placeholder="请选择角色" options={[
              { value: 'admin', label: '系统管理员' },
              { value: 'backup_admin', label: '备份管理员' },
              { value: 'operator', label: '备份操作员' },
              { value: 'auditor', label: '审计员' },
              { value: 'user', label: '普通用户' },
            ]} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
