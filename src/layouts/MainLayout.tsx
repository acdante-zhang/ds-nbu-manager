import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Button, theme } from 'antd';
import {
  DashboardOutlined,
  ScheduleOutlined,
  SearchOutlined,
  DatabaseOutlined,
  UserOutlined,
  TeamOutlined,
  AuditOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  SafetyCertificateOutlined,
  CloudServerOutlined,
  DesktopOutlined,
  FileProtectOutlined,
  AlertOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const { Header, Sider, Content, Footer } = Layout;

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '仪表盘' },
  { key: '/jobs', icon: <ScheduleOutlined />, label: '备份任务管理' },
  { key: '/catalog', icon: <SearchOutlined />, label: 'Catalog查询' },
  { key: '/content', icon: <DatabaseOutlined />, label: '备份内容管理' },
  { key: '/storage', icon: <CloudServerOutlined />, label: '存储管理' },
  { key: '/clients', icon: <DesktopOutlined />, label: '客户端管理' },
  { key: '/policies', icon: <FileProtectOutlined />, label: '策略管理' },
  { key: '/alerts', icon: <AlertOutlined />, label: '告警中心' },
  { key: '/reports', icon: <BarChartOutlined />, label: '报表中心' },
  {
    key: 'system-group',
    icon: <SettingOutlined />,
    label: '系统管理',
    children: [
      { key: '/users', icon: <UserOutlined />, label: '用户管理' },
      { key: '/roles', icon: <TeamOutlined />, label: '角色管理' },
      { key: '/audit', icon: <AuditOutlined />, label: '审计日志' },
      { key: '/settings', icon: <SettingOutlined />, label: '系统设置' },
    ],
  },
];

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const { token: themeToken } = theme.useToken();

  const handleMenuClick = (e: { key: string }) => {
    navigate(e.key);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
    { type: 'divider' as const },
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  const handleUserMenu = (e: { key: string }) => {
    if (e.key === 'logout') handleLogout();
  };

  // Determine selected keys and open keys
  const selectedKey = location.pathname;
  const openKeys = selectedKey.startsWith('/users') || selectedKey.startsWith('/roles') ||
    selectedKey.startsWith('/audit') || selectedKey.startsWith('/settings')
    ? ['system-group']
    : [];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        className="layout-sider"
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={220}
        style={{ position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 100 }}
      >
        <div style={{
          height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          <SafetyCertificateOutlined style={{ fontSize: 24, color: '#1677ff' }} />
          {!collapsed && (
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 600, marginLeft: 10, whiteSpace: 'nowrap' }}>
              DS-NBU备份管理平台
            </span>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={openKeys}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0 }}
        />
      </Sider>

      <Layout style={{ marginLeft: collapsed ? 80 : 220, transition: 'margin-left 0.2s' }}>
        <Header className="layout-header" style={{ padding: '0 24px', background: themeToken.colorBgContainer }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
            style={{ fontSize: 16 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: 'rgba(0,0,0,0.45)', fontSize: 13 }}>
              Veritas NetBackup 10.1.1
            </span>
            <Dropdown menu={{ items: userMenuItems, onClick: handleUserMenu }} placement="bottomRight">
              <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} />
                <span>{currentUser?.realName || '用户'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="layout-content">
          <Outlet />
        </Content>

        <Footer className="layout-footer">
          NBU备份管理平台 v1.0 &copy; 2024 | Powered by Veritas NetBackup 10
        </Footer>
      </Layout>
    </Layout>
  );
}
