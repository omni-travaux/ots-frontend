import { useEffect, useState } from 'react'
import {
  Drawer,
  Descriptions,
  Tag,
  Button,
  Select,
  message,
  Spin,
  Avatar,
  Divider,
  Space,
} from 'antd'
import { MailOutlined } from '@ant-design/icons'
import { useAppDispatch } from '@redux/store'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import {
  fetchUserById,
  assignUserRole,
  resendUserInvite,
  clearCurrentUser,
} from '@redux/features/user'

const ROLE_COLORS: Record<string, string> = { ADMIN: 'red', MANAGER: 'blue', USER: 'green' }
const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Manager',
  USER: 'Utilisateur',
}

interface Props {
  userId: number
  onClose: () => void
}

export default function UserDetailDrawer({ userId, onClose }: Props) {
  const dispatch = useAppDispatch()
  const user = useSelector((s: RootState) => s.users.currentUser)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    void dispatch(fetchUserById(userId)).finally(() => setLoading(false))
    return () => {
      dispatch(clearCurrentUser())
    }
  }, [userId])

  const handleRoleChange = async (role: string) => {
    await dispatch(assignUserRole({ id: userId, role })).unwrap()
    message.success('Rôle mis à jour')
  }

  const handleResend = async () => {
    await dispatch(resendUserInvite(userId)).unwrap()
    message.success("Email d'invitation renvoyé")
  }

  return (
    <Drawer
      title="Détail utilisateur"
      open
      onClose={onClose}
      width={480}
      extra={
        <Button icon={<MailOutlined />} onClick={handleResend} size="small">
          Renvoyer invitation
        </Button>
      }
    >
      {loading || !user ? (
        <div className="d-flex justify-content-center p-4">
          <Spin />
        </div>
      ) : (
        <>
          <div className="text-center mb-4">
            <Avatar src={user.avatarUrl} size={80} style={{ background: '#722ED1', fontSize: 28 }}>
              {user.fullName.slice(0, 2).toUpperCase()}
            </Avatar>
            <div style={{ fontWeight: 700, fontSize: 18, marginTop: 8 }}>{user.fullName}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>@{user.username}</div>
            <Tag color={user.isActive ? 'success' : 'default'} style={{ marginTop: 6 }}>
              {user.isActive ? 'Actif' : 'Désactivé'}
            </Tag>
          </div>

          <Divider />

          <Descriptions column={1} size="small" labelStyle={{ fontWeight: 600, width: 140 }}>
            <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
            <Descriptions.Item label="Téléphone">{user.phone ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Département">{user.department ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Créé par">{user.createdBy ?? 'Système'}</Descriptions.Item>
          </Descriptions>

          <Divider />

          <div style={{ fontWeight: 600, marginBottom: 10 }}>Rôles par client</div>
          {user.clientRoles.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
              Aucun rôle assigné
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
              {user.clientRoles.map(cr => (
                <div
                  key={cr.clientId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--default-border)',
                    background: 'var(--default-body-bg-color)',
                  }}
                >
                  <span
                    style={{ fontSize: 13, color: 'var(--text-muted)', fontFamily: 'monospace' }}
                  >
                    {cr.clientId}
                  </span>
                  <Tag color={ROLE_COLORS[cr.role] ?? 'default'} style={{ margin: 0 }}>
                    {ROLE_LABELS[cr.role] ?? cr.role}
                  </Tag>
                </div>
              ))}
            </div>
          )}

          <div style={{ fontWeight: 600, marginBottom: 8 }}>Changer le rôle</div>
          <Space>
            <Select
              size="small"
              placeholder="Sélectionner un rôle"
              style={{ width: 220 }}
              onChange={handleRoleChange}
              options={[
                { label: 'Administrateur', value: 'ADMIN' },
                { label: 'Manager', value: 'MANAGER' },
                { label: 'Utilisateur', value: 'USER' },
              ]}
            />
          </Space>
        </>
      )}
    </Drawer>
  )
}
