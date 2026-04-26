import React, { useState, useEffect } from 'react'
import { Layout, Menu, Button, Dropdown, Avatar, Badge, Space, Typography, theme } from 'antd'
import type { MenuProps } from 'antd'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  SearchOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/services/auth'
import { useAppDispatch } from '@/redux/store'
import { fetchClients } from '@/redux/features/client'
import { fetchProjects } from '@/redux/features/project'
import { fetchSettings } from '@/redux/features/settings'
import { MENUITEMS } from '@/shared/layouts-components/sidebar/nav'
import GlobalSearchModal from '@/components/GlobalSearch/GlobalSearchModal'

const { Header, Sider, Content } = Layout

const AppLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const { token } = theme.useToken()
  const { colorBgContainer } = token

  useEffect(() => {
    void dispatch(fetchClients({}))
    void dispatch(fetchProjects({}))
    void dispatch(fetchSettings())
  }, [dispatch])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  }

  const userMenu = {
    items: [
      {
        key: 'profile',
        icon: <UserOutlined />,
        label: 'Profil',
      },
      {
        key: 'settings',
        icon: <SettingOutlined />,
        label: 'Paramètres',
        onClick: () => navigate('/parametres'),
      },
      {
        type: 'divider' as const,
      },
      {
        key: 'logout',
        icon: <LogoutOutlined />,
        label: 'Déconnexion',
        onClick: handleLogout,
        danger: true,
      },
    ],
  }

  const mapMenuItems = (items: any[]): MenuProps['items'] => {
    return items.map((item, index) => {
      if (item.menutitle) {
        return {
          type: 'group' as const,
          label: item.menutitle,
          key: `group-${index}`,
          children: [],
        }
      }
      return {
        key: item.path || `item-${index}`,
        icon: item.icon ? (
          <span style={{ width: 16, display: 'inline-flex', justifyContent: 'center' }}>
            {item.icon}
          </span>
        ) : null,
        label: item.title,
        onClick: () => {
          if (item.path) {
            navigate(item.path.replace(import.meta.env.BASE_URL, '/'))
          }
        },
      }
    }) as MenuProps['items']
  }

  const activeKey = location.pathname

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        width={260}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          borderRight: '1px solid #f0f0f0',
        }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <Typography.Title level={4} style={{ margin: 0, color: '#1677ff' }}>
            {collapsed ? 'OTS' : 'OTS ERP'}
          </Typography.Title>
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={[activeKey]}
          items={mapMenuItems(MENUITEMS)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 260, transition: 'margin-left 0.2s' }}>
        <Header
          style={{
            padding: '0 24px',
            background: colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 1,
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
            height: 64,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{
                fontSize: '16px',
                width: 64,
                height: 64,
                marginLeft: -24,
              }}
            />
            <Button
              type="default"
              variant="outlined"
              icon={<SearchOutlined />}
              onClick={() => setSearchOpen(true)}
              style={{
                width: 260,
                height: 40,
                justifyContent: 'space-between',
                borderColor: token.colorBorderSecondary,
                color: token.colorTextSecondary,
                background: token.colorFillQuaternary,
              }}
            >
              <span style={{ fontStyle: 'italic', color: token.colorTextQuaternary }}>
                Rechercher…
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  background: token.colorBgContainer,
                  padding: '2px 7px',
                  borderRadius: token.borderRadiusSM,
                  color: token.colorTextSecondary,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                ⌘K
              </span>
            </Button>
          </div>

          <Space size="large">
            <Badge count={0}>
              <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
            </Badge>
            <Dropdown menu={userMenu} placement="bottomRight" trigger={['click']}>
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1677ff' }} />
                <span style={{ fontWeight: 500 }}>
                  {user?.firstName} {user?.lastName}
                </span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content
          style={{
            margin: '24px 16px',
            minHeight: 280,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </Layout>
  )
}

export default AppLayout
