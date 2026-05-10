import { useEffect, useState } from 'react'
import {
  Table,
  Button,
  Tag,
  Switch,
  Tooltip,
  Input,
  Select,
  Space,
  Avatar,
  Popconfirm,
  message,
  Card,
  Typography,
  theme,
  Flex,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  UserAddOutlined,
  MailOutlined,
  SearchOutlined,
  ReloadOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  SafetyOutlined,
  CloudSyncOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@redux/store'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import { fetchUsers, fetchMe, setUserStatus, resendUserInvite, deleteUser } from '@redux/features/user'
import type { UserSummaryDto } from '@redux/features/user'
import axiosInstance from '../../services/api/axiosConfig'
import CreateUserModal from './CreateUserModal'
import UserDetailDrawer from './UserDetailDrawer'
import Seo from '@/shared/layouts-components/seo/seo'

const { Title, Text } = Typography

const ROLE_COLORS: Record<string, string> = {
  ADMIN: 'red',
  MANAGER: 'blue',
  USER: 'green',
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Manager',
  USER: 'Utilisateur',
}

export default function UsersPage() {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const { items, loading, pagination, me } = useSelector((s: RootState) => s.users)
  const isAdminUser = me?.role === 'ADMIN'

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<string | undefined>()
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>()
  const [page, setPage] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null)
  const [syncing, setSyncing] = useState(false)

  const load = (p = page) => {
    void dispatch(
      fetchUsers({ page: p, search: search || undefined, role: roleFilter, isActive: activeFilter })
    )
  }

  useEffect(() => {
    load(0)
  }, [search, roleFilter, activeFilter])

  useEffect(() => {
    if (!me) {
      void dispatch(fetchMe())
    }
  }, [dispatch, me])

  const handleToggleStatus = async (user: UserSummaryDto) => {
    await dispatch(setUserStatus({ id: user.id, isActive: !user.isActive })).unwrap()
    message.success(user.isActive ? 'Utilisateur désactivé' : 'Utilisateur activé')
  }

  const handleSync = async () => {
    setSyncing(true)
    try {
      const res = await axiosInstance.post<{
        created: number
        updated: number
        skipped: number
        errors: number
      }>('/users/sync')
      const { created, updated, skipped, errors } = res.data
      message.success(
        `Sync terminé — ${created} créés, ${updated} mis à jour, ${skipped} inchangés${errors ? `, ${errors} erreurs` : ''}`
      )
      load(0)
    } catch {
      message.error('Erreur lors de la synchronisation Keycloak')
    } finally {
      setSyncing(false)
    }
  }

  const handleResendInvite = async (id: number) => {
    await dispatch(resendUserInvite(id)).unwrap()
    message.success("Email d'invitation renvoyé")
  }

  const handleDeleteUser = async (u: UserSummaryDto) => {
    const curPage = page
    const curLen = items.length
    try {
      await dispatch(deleteUser(u.id)).unwrap()
      message.success('Utilisateur supprimé')
      if (selectedUserId === u.id) {
        setSelectedUserId(null)
      }
      const nextPage = curLen <= 1 && curPage > 0 ? curPage - 1 : curPage
      if (nextPage !== curPage) {
        setPage(nextPage)
      }
      void dispatch(
        fetchUsers({
          page: nextPage,
          search: search || undefined,
          role: roleFilter,
          isActive: activeFilter,
        })
      )
    } catch {
      message.error('Suppression impossible')
    }
  }

  const refetchListAfterDrawerDelete = () => {
    const curPage = page
    const curLen = items.length
    const nextPage = curLen <= 1 && curPage > 0 ? curPage - 1 : curPage
    if (nextPage !== curPage) {
      setPage(nextPage)
    }
    void dispatch(
      fetchUsers({
        page: nextPage,
        search: search || undefined,
        role: roleFilter,
        isActive: activeFilter,
      })
    )
  }

  const columns: ColumnsType<UserSummaryDto> = [
    {
      title: 'Utilisateur',
      key: 'user',
      render: (_, u) => (
        <Space>
          <Avatar
            src={u.avatarUrl}
            style={{
              background: token.colorPrimary,
              cursor: 'pointer',
              border: `2px solid ${token.colorBgContainer}`,
              boxShadow: `0 0 0 1px ${token.colorBorderSecondary}`,
            }}
            onClick={() => setSelectedUserId(u.id)}
          >
            {u.fullName.slice(0, 2).toUpperCase()}
          </Avatar>
          <div>
            <div
              style={{
                fontWeight: 600,
                cursor: 'pointer',
                color: token.colorPrimary,
              }}
              onClick={() => setSelectedUserId(u.id)}
            >
              {u.fullName}
            </div>
            <div style={{ fontSize: 12, color: token.colorTextSecondary }}>{u.username}</div>
          </div>
        </Space>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      render: (email: string) => <a href={`mailto:${email}`}>{email}</a>,
    },
    {
      title: 'Département',
      dataIndex: 'department',
      render: (v: string | null) => v ?? <span style={{ color: token.colorTextSecondary }}>—</span>,
    },
    {
      title: 'Rôle',
      dataIndex: 'role',
      render: (role: string | null) =>
        role ? (
          <Tag color={ROLE_COLORS[role] ?? 'default'}>{ROLE_LABELS[role] ?? role}</Tag>
        ) : (
          <Tag>—</Tag>
        ),
    },
    {
      title: 'Clients',
      key: 'clientRoles',
      render: (_: unknown, u: UserSummaryDto) =>
        u.clientRoles.length === 0 ? (
          <span style={{ color: token.colorTextSecondary, fontSize: 12 }}>—</span>
        ) : (
          <Space size={4} wrap>
            {u.clientRoles.map(cr => (
              <Tooltip key={cr.clientId} title={cr.clientId}>
                <Tag color={ROLE_COLORS[cr.role] ?? 'default'} style={{ fontSize: 11, margin: 0 }}>
                  {cr.clientId.replace('ots-erp-', '')}
                </Tag>
              </Tooltip>
            ))}
          </Space>
        ),
    },
    {
      title: 'Statut',
      dataIndex: 'isActive',
      render: (isActive: boolean, u) => (
        <Popconfirm
          title={isActive ? 'Désactiver cet utilisateur ?' : 'Activer cet utilisateur ?'}
          onConfirm={() => handleToggleStatus(u)}
          okText="Oui"
          cancelText="Non"
        >
          <Switch checked={isActive} size="small" />
        </Popconfirm>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, u) => {
        const isSelf = me != null && me.id === u.id
        const deleteReady = me != null
        return (
          <Space size={0}>
            <Tooltip title="Renvoyer l'invitation">
              <Button
                size="small"
                type="text"
                icon={<MailOutlined />}
                style={{ color: token.colorPrimary }}
                onClick={() => void handleResendInvite(u.id)}
              />
            </Tooltip>
            {isAdminUser &&
              (!deleteReady ? (
                <Tooltip title="Chargement du profil…">
                  <Button size="small" type="text" danger icon={<DeleteOutlined />} disabled />
                </Tooltip>
              ) : isSelf ? (
                <Tooltip title="Vous ne pouvez pas supprimer votre propre compte">
                  <Button size="small" type="text" danger icon={<DeleteOutlined />} disabled />
                </Tooltip>
              ) : (
                <Popconfirm
                  title="Supprimer cet utilisateur ?"
                  description="Le compte sera retiré de l’application et de Keycloak si possible."
                  okText="Supprimer"
                  cancelText="Annuler"
                  okButtonProps={{ danger: true }}
                  onConfirm={() => void handleDeleteUser(u)}
                >
                  <Tooltip title="Supprimer">
                    <Button size="small" type="text" danger icon={<DeleteOutlined />} />
                  </Tooltip>
                </Popconfirm>
              ))}
          </Space>
        )
      },
    },
  ]

  const totalUsers = pagination?.total ?? 0
  const activeOnPage = items.filter(u => u.isActive).length

  const statTile = (
    icon: React.ReactNode,
    label: string,
    value: React.ReactNode,
    accent: string
  ) => (
    <div
      style={{
        flex: '1 1 160px',
        minWidth: 0,
        padding: '18px 20px',
        borderRadius: token.borderRadiusLG,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderLeft: `4px solid ${accent}`,
        boxShadow: token.boxShadowTertiary,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
    >
      <Flex align="flex-start" gap={14}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: token.borderRadiusLG,
            background: `${accent}18`,
            color: accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <Text type="secondary" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em' }}>
            {label}
          </Text>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              lineHeight: 1.15,
              fontVariantNumeric: 'tabular-nums',
              color: token.colorTextHeading,
              marginTop: 4,
            }}
          >
            {value}
          </div>
        </div>
      </Flex>
    </div>
  )

  return (
    <div className="erp-page-shell">
      <Seo title="Utilisateurs" />

      <div
        style={{
          marginBottom: 24,
          padding: '32px 36px',
          borderRadius: 20,
          position: 'relative',
          overflow: 'hidden',
          background: `linear-gradient(125deg, ${token.colorPrimaryBg} 0%, ${token.colorBgContainer} 45%, ${token.colorFillQuaternary} 100%)`,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowSecondary,
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: 220,
            height: 220,
            borderRadius: '50%',
            background: token.colorPrimary,
            opacity: 0.07,
            right: -60,
            top: -80,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: token.colorSuccess,
            opacity: 0.08,
            left: '12%',
            bottom: -40,
            pointerEvents: 'none',
          }}
        />
        <Flex
          justify="space-between"
          align="flex-start"
          gap={24}
          wrap="wrap"
          style={{ position: 'relative', zIndex: 1 }}
        >
          <div style={{ flex: '1 1 280px', minWidth: 0 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: token.colorPrimary,
                textTransform: 'uppercase',
              }}
            >
              Annuaire & accès
            </Text>
            <Title level={3} style={{ margin: '8px 0 6px', color: token.colorTextHeading }}>
              Votre équipe
            </Title>
            <Text
              type="secondary"
              style={{ fontSize: 15, lineHeight: 1.55, display: 'block', maxWidth: 520 }}
            >
              Rôles Keycloak, invitations et statuts — gardez une vue claire sur qui accède à quoi.
            </Text>
          </div>
          <Flex gap={12} wrap>
            <Button
              variant="outlined"
              size="large"
              icon={<CloudSyncOutlined />}
              onClick={handleSync}
              loading={syncing}
              style={{
                height: 44,
                borderRadius: token.borderRadiusLG,
              }}
            >
              Sync Keycloak
            </Button>
            <Button
              type="primary"
              size="large"
              icon={<UserAddOutlined />}
              onClick={() => setCreateOpen(true)}
              style={{
                height: 44,
                borderRadius: token.borderRadiusLG,
                boxShadow: `0 6px 16px ${token.colorPrimary}40`,
              }}
            >
              Inviter
            </Button>
          </Flex>
        </Flex>
      </div>

      <Flex gap={16} wrap="wrap" style={{ marginBottom: 24 }}>
        {statTile(<TeamOutlined />, 'Total référencé', totalUsers, token.colorPrimary)}
        {statTile(<CheckCircleOutlined />, 'Actifs (cette page)', activeOnPage, token.colorSuccess)}
        {statTile(<SafetyOutlined />, 'Lignes affichées', items.length, token.colorInfo)}
      </Flex>

      <Card
        title={
          <Space>
            <SearchOutlined style={{ color: token.colorTextSecondary }} />
            <span style={{ fontWeight: 600 }}>Filtrer</span>
          </Space>
        }
        size="small"
        styles={{ body: { paddingBottom: 12 } }}
        style={{
          marginBottom: 16,
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
        }}
      >
        <Space wrap size={[12, 12]} className="erp-list-toolbar">
          <Input
            className="erp-input-hint"
            size="large"
            prefix={<SearchOutlined style={{ color: token.colorTextQuaternary }} />}
            placeholder="Nom, email, identifiant…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            allowClear
            style={{ width: 280 }}
          />
          <Select
            size="large"
            placeholder="Rôle"
            allowClear
            style={{ width: 170 }}
            value={roleFilter}
            onChange={setRoleFilter}
            options={[
              { label: 'Administrateur', value: 'ADMIN' },
              { label: 'Manager', value: 'MANAGER' },
              { label: 'Utilisateur', value: 'USER' },
            ]}
          />
          <Select
            size="large"
            placeholder="Statut"
            allowClear
            style={{ width: 150 }}
            value={activeFilter}
            onChange={setActiveFilter}
            options={[
              { label: 'Actif', value: true },
              { label: 'Désactivé', value: false },
            ]}
          />
          <Button variant="outlined" size="large" icon={<ReloadOutlined />} onClick={() => load(0)}>
            Actualiser
          </Button>
        </Space>
      </Card>

      <Card
        title={<span style={{ fontWeight: 600, fontSize: 16 }}>Membres</span>}
        extra={
          <Text type="secondary" style={{ fontSize: 13 }}>
            {pagination?.total != null ? `${pagination.total} au total` : null}
          </Text>
        }
        styles={{ body: { padding: 0 } }}
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          overflow: 'hidden',
        }}
      >
        <Table
          columns={columns}
          dataSource={items}
          rowKey="id"
          loading={loading}
          pagination={{
            current: (pagination?.page ?? 0) + 1,
            pageSize: pagination?.size ?? 20,
            total: pagination?.total ?? 0,
            onChange: p => {
              setPage(p - 1)
              load(p - 1)
            },
            showSizeChanger: false,
          }}
        />
      </Card>

      <CreateUserModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false)
          load(0)
        }}
      />
      {selectedUserId && (
        <UserDetailDrawer
          userId={selectedUserId}
          onClose={() => setSelectedUserId(null)}
          onDeleted={refetchListAfterDrawerDelete}
        />
      )}
    </div>
  )
}
