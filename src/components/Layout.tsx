import {
  ApartmentOutlined,
  BarChartOutlined,
  DashboardOutlined,
  IdcardOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Avatar, Button, Layout as AntLayout, Menu, Space, Typography } from 'antd'
import { useLocation, useNavigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'

const navItems = [
  { key: '/', label: 'Панель', icon: <DashboardOutlined /> },
  { key: '/users', label: 'Пользователи', icon: <UserOutlined /> },
  { key: '/teams', label: 'Команды', icon: <TeamOutlined /> },
  { key: '/departments', label: 'Отделы', icon: <ApartmentOutlined /> },
  { key: '/positions', label: 'Должности', icon: <IdcardOutlined /> },
]

export function Layout() {
  const { username, realm, clientId, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <AntLayout className="layout">
      <AntLayout.Sider width={264} theme="dark" breakpoint="lg" collapsedWidth={80}>
        <div className="brand">
          <span className="dot" aria-hidden />
          <div>
            <div className="brand-title">Naliv</div>
            <div className="brand-sub">Employee Console</div>
          </div>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={navItems}
          onClick={(info) => navigate(info.key)}
        />
      </AntLayout.Sider>

      <AntLayout>
        <AntLayout.Header className="topbar">
          <div>
            <div className="eyebrow">Keycloak realm {realm}</div>
            <Typography.Title level={4} style={{ margin: 0 }}>
              {clientId}
            </Typography.Title>
          </div>
          <Space size="middle">
            <Avatar style={{ backgroundColor: '#2563eb' }} icon={<BarChartOutlined />} />
            <Typography.Text strong>{username ?? 'user'}</Typography.Text>
            <Button onClick={() => logout()}>Выход</Button>
          </Space>
        </AntLayout.Header>

        <AntLayout.Content className="content">
          <Outlet />
        </AntLayout.Content>
      </AntLayout>
    </AntLayout>
  )
}
