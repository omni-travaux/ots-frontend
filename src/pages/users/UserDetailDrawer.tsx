import { useEffect, useState } from 'react'
import {
  Avatar,
  Button,
  Card,
  Drawer,
  Flex,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
  theme,
  Divider,
  Tooltip,
  message,
  Popconfirm,
} from 'antd'
import type { GlobalToken } from 'antd/es/theme/interface'
import {
  BankOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  IdcardOutlined,
  MailOutlined,
  PhoneOutlined,
  SafetyCertificateOutlined,
  SendOutlined,
  TeamOutlined,
  UserOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@redux/store'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import {
  fetchUserById,
  fetchMe,
  assignUserRole,
  resendUserInvite,
  deleteUser,
  clearCurrentUser,
} from '@redux/features/user'
import type { UserDto } from '@redux/features/user'
import { formatDate } from '@pages/quotes/utils/formatters'

const { Text, Title } = Typography

const ROLE_COLORS: Record<string, string> = {
  ADMIN: '#f5222d',
  MANAGER: '#1677ff',
  USER: '#52c41a',
}

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Administrateur',
  MANAGER: 'Manager',
  USER: 'Utilisateur',
}

function shortClientId(id: string) {
  return id.replace(/^ots-erp-/, '') || id
}

function MetaRow({
  icon,
  label,
  value,
  token,
}: {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  token: GlobalToken
}) {
  return (
    <Flex align="flex-start" gap={12} style={{ padding: '10px 0' }}>
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: token.borderRadiusLG,
          background: token.colorFillQuaternary,
          color: token.colorTextSecondary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 16,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ minWidth: 0, flex: 1 }}>
        <Text type="secondary" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em' }}>
          {label}
        </Text>
        <div
          style={{ fontSize: 14, color: token.colorText, marginTop: 2, wordBreak: 'break-word' }}
        >
          {value}
        </div>
      </div>
    </Flex>
  )
}

interface Props {
  userId: number
  onClose: () => void
  onDeleted?: () => void
}

export default function UserDetailDrawer({ userId, onClose, onDeleted }: Props) {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const user = useSelector((s: RootState) => s.users.currentUser)
  const me = useSelector((s: RootState) => s.users.me)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [roleBusy, setRoleBusy] = useState(false)
  const canDelete = me?.role === 'ADMIN' && me.id !== userId

  useEffect(() => {
    setLoading(true)
    void dispatch(fetchUserById(userId)).finally(() => setLoading(false))
    return () => {
      dispatch(clearCurrentUser())
    }
  }, [dispatch, userId])

  useEffect(() => {
    if (!me) {
      void dispatch(fetchMe())
    }
  }, [dispatch, me])

  const handleRoleChange = async (role: string) => {
    setRoleBusy(true)
    try {
      await dispatch(assignUserRole({ id: userId, role })).unwrap()
      message.success('Rôle mis à jour')
    } catch {
      message.error('Impossible de mettre à jour le rôle')
    } finally {
      setRoleBusy(false)
    }
  }

  const handleResend = async () => {
    setResending(true)
    try {
      await dispatch(resendUserInvite(userId)).unwrap()
      message.success("Email d'invitation renvoyé")
    } catch {
      message.error("Envoi impossible pour l'instant")
    } finally {
      setResending(false)
    }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await dispatch(deleteUser(userId)).unwrap()
      message.success('Utilisateur supprimé')
      onDeleted?.()
      onClose()
    } catch {
      message.error('Suppression impossible')
    } finally {
      setDeleting(false)
    }
  }

  const renderBody = (u: UserDto) => {
    const accent = u.role ? (ROLE_COLORS[u.role] ?? token.colorPrimary) : token.colorTextSecondary

    return (
      <div>
        {}
        <div
          style={{
            margin: '-24px -24px 20px',
            padding: '28px 24px 32px',
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(135deg, ${token.colorPrimaryBg} 0%, ${token.colorInfoBg} 45%, ${token.colorBgContainer} 100%)`,
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse 70% 55% at 100% 0%, ${token.colorPrimary}18 0%, transparent 50%)`,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              width: 160,
              height: 160,
              borderRadius: '50%',
              background: `${token.colorPrimary}0a`,
              right: -40,
              bottom: -50,
              pointerEvents: 'none',
            }}
          />

          <Flex vertical align="center" gap={14} style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ position: 'relative' }}>
              <Avatar
                src={u.avatarUrl}
                size={96}
                style={{
                  fontSize: 32,
                  fontWeight: 600,
                  border: `4px solid ${token.colorBgContainer}`,
                  boxShadow: `0 8px 28px ${token.colorPrimary}35`,
                  background: `linear-gradient(145deg, ${token.colorPrimary} 0%, ${token.colorInfo} 100%)`,
                }}
              >
                {u.fullName.slice(0, 2).toUpperCase()}
              </Avatar>
              <div
                style={{
                  position: 'absolute',
                  bottom: 2,
                  right: 2,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: u.isActive ? token.colorSuccess : token.colorTextQuaternary,
                  border: `3px solid ${token.colorBgContainer}`,
                  boxShadow: token.boxShadowTertiary,
                }}
              />
            </div>

            <div style={{ textAlign: 'center', maxWidth: '100%' }}>
              <Title level={4} style={{ margin: 0, color: token.colorTextHeading }}>
                {u.fullName}
              </Title>
              <Text type="secondary" style={{ fontSize: 14 }}>
                @{u.username}
              </Text>
            </div>

            <Flex gap={8} wrap="wrap" justify="center">
              <Tag
                style={{
                  margin: 0,
                  padding: '4px 12px',
                  borderRadius: token.borderRadiusLG,
                  border: 'none',
                  fontWeight: 600,
                  background: u.isActive ? token.colorSuccessBg : token.colorFillQuaternary,
                  color: u.isActive ? token.colorSuccess : token.colorTextSecondary,
                }}
              >
                {u.isActive ? 'Compte actif' : 'Compte désactivé'}
              </Tag>
              {u.role && (
                <Tag
                  style={{
                    margin: 0,
                    padding: '4px 12px',
                    borderRadius: token.borderRadiusLG,
                    border: `1px solid ${accent}55`,
                    color: accent,
                    background: `${accent}14`,
                    fontWeight: 600,
                  }}
                >
                  <SafetyCertificateOutlined style={{ marginRight: 6 }} />
                  {ROLE_LABELS[u.role] ?? u.role}
                </Tag>
              )}
            </Flex>
          </Flex>
        </div>

        {}
        <Flex
          gap={10}
          wrap="wrap"
          style={{
            marginBottom: 20,
            padding: 12,
            borderRadius: token.borderRadiusLG,
            background: token.colorFillQuaternary,
            border: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          {[
            {
              k: 'Créé',
              v: u.createdAt ? formatDate(u.createdAt) : '—',
              i: <CalendarOutlined />,
            },
            {
              k: 'Modifié',
              v: u.updatedAt ? formatDate(u.updatedAt) : '—',
              i: <ClockCircleOutlined />,
            },
            {
              k: 'Dernière activité',
              v: u.lastSeenAt ? formatDate(u.lastSeenAt) : '—',
              i: <TeamOutlined />,
            },
          ].map(row => (
            <div
              key={row.k}
              style={{
                flex: '1 1 120px',
                minWidth: 0,
                padding: '8px 10px',
                borderRadius: token.borderRadius,
                background: token.colorBgContainer,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
            >
              <Flex align="center" gap={8}>
                <span style={{ color: token.colorPrimary, fontSize: 16 }}>{row.i}</span>
                <div style={{ minWidth: 0 }}>
                  <Text
                    type="secondary"
                    style={{ fontSize: 10, display: 'block', lineHeight: 1.2 }}
                  >
                    {row.k}
                  </Text>
                  <Text ellipsis style={{ fontSize: 12, fontWeight: 600 }}>
                    {row.v}
                  </Text>
                </div>
              </Flex>
            </div>
          ))}
        </Flex>

        <Card
          size="small"
          title={
            <Space>
              <IdcardOutlined style={{ color: token.colorPrimary }} />
              <span>Coordonnées</span>
            </Space>
          }
          style={{
            marginBottom: 16,
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
          }}
          styles={{ body: { paddingTop: 4, paddingBottom: 8 } }}
        >
          <MetaRow
            token={token}
            icon={<MailOutlined />}
            label="EMAIL"
            value={
              <a href={`mailto:${u.email}`} style={{ color: token.colorPrimary }}>
                {u.email}
              </a>
            }
          />
          <Divider style={{ margin: '4px 0' }} />
          <MetaRow
            token={token}
            icon={<PhoneOutlined />}
            label="TÉLÉPHONE"
            value={u.phone ?? '—'}
          />
          <Divider style={{ margin: '4px 0' }} />
          <MetaRow
            token={token}
            icon={<BankOutlined />}
            label="DÉPARTEMENT"
            value={u.department ?? '—'}
          />
          <Divider style={{ margin: '4px 0' }} />
          <MetaRow
            token={token}
            icon={<UserOutlined />}
            label="CRÉÉ PAR"
            value={u.createdBy ?? 'Système'}
          />
        </Card>

        <Card
          size="small"
          title={
            <Space>
              <TeamOutlined style={{ color: token.colorInfo }} />
              <span>Rôles par client</span>
            </Space>
          }
          style={{
            marginBottom: 16,
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
          }}
        >
          {u.clientRoles.length === 0 ? (
            <Text type="secondary" style={{ display: 'block', padding: '8px 0' }}>
              Aucun rôle client assigné pour l’instant.
            </Text>
          ) : (
            <Flex vertical gap={10}>
              {u.clientRoles.map(cr => {
                const c = ROLE_COLORS[cr.role] ?? token.colorPrimary
                return (
                  <div
                    key={cr.clientId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      padding: '12px 14px',
                      borderRadius: token.borderRadiusLG,
                      border: `1px solid ${token.colorBorderSecondary}`,
                      background: `linear-gradient(90deg, ${c}0d 0%, ${token.colorBgContainer} 40%)`,
                    }}
                  >
                    <Tooltip title={cr.clientId}>
                      <Flex align="center" gap={10} style={{ minWidth: 0 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: 10,
                            background: `${c}22`,
                            color: c,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <BankOutlined />
                        </div>
                        <Text strong ellipsis style={{ fontFamily: 'monospace', fontSize: 13 }}>
                          {shortClientId(cr.clientId)}
                        </Text>
                      </Flex>
                    </Tooltip>
                    <Tag
                      style={{
                        margin: 0,
                        borderColor: c,
                        color: c,
                        background: `${c}12`,
                        fontWeight: 600,
                      }}
                    >
                      {ROLE_LABELS[cr.role] ?? cr.role}
                    </Tag>
                  </div>
                )
              })}
            </Flex>
          )}
        </Card>

        <Card
          size="small"
          title={
            <Space>
              <SafetyCertificateOutlined style={{ color: token.colorWarning }} />
              <span>Rôle global</span>
            </Space>
          }
          style={{
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
          }}
        >
          <Text type="secondary" style={{ display: 'block', marginBottom: 10, fontSize: 12 }}>
            Ce rôle s’applique à l’ensemble de l’application (hors périmètre client spécifique).
          </Text>
          <Select
            size="large"
            loading={roleBusy}
            placeholder="Choisir un rôle"
            style={{ width: '100%' }}
            value={u.role ?? undefined}
            onChange={handleRoleChange}
            options={[
              { label: 'Administrateur', value: 'ADMIN' },
              { label: 'Manager', value: 'MANAGER' },
              { label: 'Utilisateur', value: 'USER' },
            ]}
          />
        </Card>
      </div>
    )
  }

  return (
    <Drawer
      title={
        <Flex align="center" gap={10}>
          <span style={{ fontWeight: 700 }}>Fiche utilisateur</span>
          {user && (
            <Text type="secondary" style={{ fontSize: 13, fontWeight: 400 }}>
              #{user.id}
            </Text>
          )}
        </Flex>
      }
      open
      onClose={onClose}
      width={520}
      destroyOnHidden
      styles={{
        body: { paddingTop: 12 },
      }}
      extra={
        <Space>
          {canDelete && (
            <Popconfirm
              title="Supprimer cet utilisateur ?"
              description="Le compte sera retiré de l’application et de Keycloak si possible."
              okText="Supprimer"
              cancelText="Annuler"
              okButtonProps={{ danger: true }}
              onConfirm={() => void handleDelete()}
            >
              <Button danger icon={<DeleteOutlined />} loading={deleting}>
                Supprimer
              </Button>
            </Popconfirm>
          )}
          <Button
            type="primary"
            icon={<SendOutlined />}
            loading={resending}
            onClick={() => void handleResend()}
          >
            Renvoyer l’invitation
          </Button>
        </Space>
      }
    >
      {loading || !user ? (
        <Flex align="center" justify="center" style={{ minHeight: 320 }}>
          <Spin size="large" />
        </Flex>
      ) : (
        renderBody(user)
      )}
    </Drawer>
  )
}
