import { useState } from 'react'
import { Layout, Menu, Avatar, Dropdown, Badge, theme } from 'antd'
import {
  DashboardOutlined,
  ThunderboltOutlined,
  ShopOutlined,
  TeamOutlined,
  InboxOutlined,
  CloudOutlined,
  ScheduleOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  MonitorOutlined,
  BarChartOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  EnvironmentOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useAppStore } from '../../store/useAppStore'

const { Header, Sider, Content } = Layout

const menuItems = [
  {
    key: '/dashboard',
    icon: <DashboardOutlined />,
    label: '运营总览',
  },
  {
    key: '/monitoring',
    icon: <MonitorOutlined />,
    label: '实时监控',
  },
  {
    key: '/map',
    icon: <EnvironmentOutlined />,
    label: '海图监控',
  },
  {
    key: '/turbines',
    icon: <ThunderboltOutlined />,
    label: '风机管理',
  },
  {
    key: '/boats',
    icon: <ShopOutlined />,
    label: '运维船只',
  },
  {
    key: '/personnel',
    icon: <TeamOutlined />,
    label: '人员管理',
  },
  {
    key: '/inventory',
    icon: <InboxOutlined />,
    label: '备件库存',
  },
  {
    key: '/weather',
    icon: <CloudOutlined />,
    label: '天气海况',
  },
  {
    key: '/scheduling',
    icon: <ScheduleOutlined />,
    label: '智能调度',
  },
  {
    key: '/workorders',
    icon: <FileTextOutlined />,
    label: '作业工单',
  },
  {
    key: '/approval',
    icon: <CheckCircleOutlined />,
    label: '审批中心',
  },
  {
    key: '/statistics',
    icon: <BarChartOutlined />,
    label: '统计分析',
  },
]

const MainLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken()
  const [collapsed, setCollapsed] = useState(false)
  const alerts = useAppStore((state) => state.alerts)
  const unreadCount = alerts.filter((a) => !a.read).length
  const currentUser = useAppStore((state) => state.currentUser)
  const markAlertAsRead = useAppStore((state) => state.markAlertAsRead)

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人中心',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '系统设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
    },
  ]

  const notificationItems = alerts.slice(0, 5).map((alert) => ({
    key: alert.id,
    label: (
      <div onClick={() => markAlertAsRead(alert.id)}>
        <div style={{ fontWeight: alert.read ? 'normal' : 'bold' }}>
          {alert.title}
        </div>
        <div style={{ fontSize: '12px', color: '#999' }}>{alert.message}</div>
      </div>
    ),
  }))

  return (
    <Layout style={{ height: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        width={220}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: collapsed ? 14 : 16,
            fontWeight: 'bold',
            borderBottom: '1px solid #333',
          }}
        >
          {collapsed ? '风电场' : '海上风电场运维系统'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: '0 24px',
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 600 }}>
            {menuItems.find((m) => m.key === location.pathname)?.label ||
              '系统'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Dropdown
              menu={{ items: notificationItems }}
              placement="bottomRight"
              trigger={['click']}
            >
              <Badge count={unreadCount} size="small">
                <BellOutlined
                  style={{ fontSize: 20, cursor: 'pointer', color: '#666' }}
                />
              </Badge>
            </Dropdown>
            <Dropdown
              menu={{ items: userMenuItems }}
              placement="bottomRight"
              trigger={['click']}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  gap: 8,
                }}
              >
                <Avatar icon={<UserOutlined />} />
                <span>{currentUser.name}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content
          style={{
            margin: 16,
            padding: 24,
            background: colorBgContainer,
            borderRadius: borderRadiusLG,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout
