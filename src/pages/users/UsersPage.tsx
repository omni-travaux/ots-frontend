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
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  UserAddOutlined,
  MailOutlined,
  SearchOutlined,
  ReloadOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@redux/store'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import { fetchUsers, setUserStatus, resendUserInvite } from '@redux/features/user'
import type { UserSummaryDto } from '@redux/features/user'
import axiosInstance from '../../services/api/axiosConfig'
import CreateUserModal from './CreateUserModal'
import UserDetailDrawer from './UserDetailDrawer'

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
  const dispatch = useAppDispatch()
  const { items, loading, pagination } = useSelector((s: RootState) => s.users)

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

  const columns: ColumnsType<UserSummaryDto> = [
    {
      title: 'Utilisateur',
      key: 'user',
      render: (_, u) => (
        <Space>
          <Avatar
            src={u.avatarUrl}
            style={{ background: '#722ED1', cursor: 'pointer' }}
            onClick={() => setSelectedUserId(u.id)}
          >
            {u.fullName.slice(0, 2).toUpperCase()}
          </Avatar>
          <div>
            <div
              style={{ fontWeight: 600, cursor: 'pointer', color: 'var(--primary-color)' }}
              onClick={() => setSelectedUserId(u.id)}
            >
              {u.fullName}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.username}</div>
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
      render: (v: string | null) => v ?? <span style={{ color: 'var(--text-muted)' }}>—</span>,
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
          <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>—</span>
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
      render: (_, u) => (
        <Tooltip title="Renvoyer l'invitation">
          <Button
            size="small"
            icon={<MailOutlined />}
            style={{ color: '#722ed1' }}
            onClick={() => handleResendInvite(u.id)}
          />
        </Tooltip>
      ),
    },
  ]

  return (
    <div className="container-fluid">
      <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
        <div>
          <h4 className="fw-semibold mb-0">Utilisateurs</h4>
          <p className="text-muted mb-0" style={{ fontSize: 13 }}>
            Gestion des comptes et accès
          </p>
        </div>
        <Space>
          <Tooltip title="Synchroniser depuis Keycloak">
            <Button icon={<SyncOutlined spin={syncing} />} onClick={handleSync} loading={syncing}>
              Sync Keycloak
            </Button>
          </Tooltip>
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => setCreateOpen(true)}>
            Nouvel utilisateur
          </Button>
        </Space>
      </div>

      {}
      <div className="card custom-card mb-3">
        <div className="card-body py-2">
          <Space wrap>
            <Input
              prefix={<SearchOutlined />}
              placeholder="Nom, email, identifiant…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              allowClear
              style={{ width: 260 }}
            />
            <Select
              placeholder="Rôle"
              allowClear
              style={{ width: 160 }}
              value={roleFilter}
              onChange={setRoleFilter}
              options={[
                { label: 'Administrateur', value: 'ADMIN' },
                { label: 'Manager', value: 'MANAGER' },
                { label: 'Utilisateur', value: 'USER' },
              ]}
            />
            <Select
              placeholder="Statut"
              allowClear
              style={{ width: 140 }}
              value={activeFilter}
              onChange={setActiveFilter}
              options={[
                { label: 'Actif', value: true },
                { label: 'Désactivé', value: false },
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={() => load(0)} />
          </Space>
        </div>
      </div>

      <div className="card custom-card">
        <div className="card-body p-0">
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
        </div>
      </div>

      <CreateUserModal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false)
          load(0)
        }}
      />
      {selectedUserId && (
        <UserDetailDrawer userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}
    </div>
  )
}
