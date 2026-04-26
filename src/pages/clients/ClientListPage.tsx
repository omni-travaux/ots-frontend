import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import { PageHero, KpiCard } from '@/components/ui'
import { ClientModal } from './components'
import type { Client } from '@redux/features/client'
import { fetchClients } from '@redux/features/client'
import type { RootState, AppDispatch } from '@redux/store.tsx'
import { useClientActions } from '@pages/clients/hooks'
import {
  Avatar,
  Button,
  Card,
  Col,
  Dropdown,
  Input,
  Popconfirm,
  Space,
  Row,
  Table,
  Tooltip,
  Typography,
  message,
  theme,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  DeleteOutlined,
  DownOutlined,
  EditOutlined,
  MailOutlined,
  PhoneOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  ShopOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { formatDate } from './utils/formatters'
import { useClientFilters } from '@pages/clients/hooks'
import type { SortKey } from '@pages/clients/hooks'
import { Can } from '@services/auth'

const { Text } = Typography

const ClientComponent: React.FC = () => {
  const { token } = theme.useToken()
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { data, isLoading, error, isSaving } = useSelector((state: RootState) => state.clients)
  const [messageApi, contextHolder] = message.useMessage()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const { filters, sortKey, setSortKey, updateFilter, sortedAndFilteredClients } = useClientFilters(
    data,
    {}
  )
  const { handleDelete: deleteClientAction } = useClientActions()

  useEffect(() => {
    void dispatch(fetchClients({ page: currentPage - 1, size: pageSize, search: filters.search }))
  }, [dispatch, currentPage, pageSize, filters.search])

  useEffect(() => {
    if (error) {
      messageApi.error(error)
    }
  }, [error, messageApi])

  const handleRefresh = useCallback(() => {
    void dispatch(fetchClients({ page: currentPage - 1, size: pageSize, search: filters.search }))
  }, [dispatch, currentPage, pageSize, filters.search])

  const handleDelete = useCallback(
    async (clientId: number) => {
      await deleteClientAction(clientId)
    },
    [deleteClientAction]
  )

  const handleEdit = useCallback((client: Client) => {
    setEditingClient(client)
    setIsModalOpen(true)
  }, [])

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false)
    setEditingClient(null)
  }, [])

  const filteredClients = sortedAndFilteredClients

  const companyKpiCount = useMemo(
    () => filteredClients.filter(c => c.company && Object.keys(c.company).length > 0).length,
    [filteredClients]
  )

  const columns: ColumnsType<Client> = useMemo(() => {
    return [
      {
        title: 'Client',
        dataIndex: 'name',
        key: 'name',
        ellipsis: true,
        render: (_: string, record: Client) => (
          <Space size="middle">
            <Avatar src={record.contact?.imageUrl} alt={record.name} size={40}>
              {record.name?.[0]?.toUpperCase()}
            </Avatar>
            <Text strong style={{ color: token.colorText }}>
              {record.name}
            </Text>
          </Space>
        ),
      },
      {
        title: 'E-mail',
        dataIndex: 'email',
        key: 'email',
        ellipsis: true,
        render: (value: string | undefined) =>
          value ? (
            <Space size="small">
              <MailOutlined style={{ color: token.colorTextSecondary }} />
              <Text>{value}</Text>
            </Space>
          ) : (
            <Text type="secondary">—</Text>
          ),
      },
      {
        title: 'Téléphone',
        dataIndex: 'phone',
        key: 'phone',
        width: 168,
        render: (_: string, record: Client) =>
          record.contact?.phone ? (
            <Space size="small">
              <PhoneOutlined style={{ color: token.colorTextSecondary }} />
              <Text style={{ whiteSpace: 'nowrap' }}>{record.contact.phone}</Text>
            </Space>
          ) : (
            <Text type="secondary">—</Text>
          ),
      },
      {
        title: 'Organisation',
        key: 'organization',
        ellipsis: true,
        render: (_: string, record: Client) => {
          if (record.company?.name) {
            return (
              <Space size="middle">
                <Avatar
                  src={record.company.logo}
                  alt={record.company.name}
                  shape="square"
                  size={36}
                >
                  {record.company.name?.[0]?.toUpperCase()}
                </Avatar>
                <Space direction="vertical" size={0}>
                  <Text>{record.company.name}</Text>
                  {record.company.city && (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {record.company.city}
                    </Text>
                  )}
                </Space>
              </Space>
            )
          }
          return (
            <Text type="secondary">
              <ShopOutlined style={{ marginRight: 6 }} />
              Particulier
            </Text>
          )
        },
      },
      {
        title: 'Créé le',
        key: 'createdAt',
        width: 120,
        responsive: ['lg'] as const,
        render: (_: unknown, record: Client) =>
          record.createdAt ? (
            <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatDate(record.createdAt)}
            </Text>
          ) : (
            <Text type="secondary">—</Text>
          ),
      },
      {
        title: '',
        key: 'actions',
        width: 100,
        fixed: 'right',
        render: (_: string, record: Client) => (
          <div role="presentation" onClick={e => e.stopPropagation()}>
            <Space size={4} className="erp-table-row-actions">
              <Can do="edit" on="clients">
                <Tooltip title="Modifier">
                  <Button
                    type="text"
                    variant="text"
                    color="orange"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(record)}
                    size="small"
                  />
                </Tooltip>
              </Can>
              <Can do="delete" on="clients">
                <Popconfirm
                  title="Supprimer ce client ?"
                  description="Cette action est définitive."
                  onConfirm={() => handleDelete(record.id)}
                  okText="Supprimer"
                  cancelText="Annuler"
                  okButtonProps={{ danger: true }}
                >
                  <Tooltip title="Supprimer">
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      loading={isSaving}
                      size="small"
                    />
                  </Tooltip>
                </Popconfirm>
              </Can>
            </Space>
          </div>
        ),
      },
    ]
  }, [handleDelete, handleEdit, isSaving, token.colorText, token.colorTextSecondary])

  const escapeCsvValue = (value: unknown) => {
    if (value === null || value === undefined) return '""'
    let stringValue = ''
    if (typeof value === 'string') {
      stringValue = value
    } else if (
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      typeof value === 'bigint'
    ) {
      stringValue = value.toString()
    } else if (value instanceof Date) {
      stringValue = value.toISOString()
    } else if (typeof value === 'object') {
      stringValue = JSON.stringify(value)
    }
    const escapedValue = stringValue.replace(/"/g, '""')
    return `"${escapedValue}"`
  }

  const handleExportCsv = useCallback(() => {
    if (!filteredClients.length) {
      messageApi.info('Aucun client à exporter')
      return
    }

    const header = [
      'ID',
      'Nom',
      'Email',
      'Téléphone',
      'Type',
      'Société',
      'Ville',
      'Adresse société',
      'Créé le',
    ]

    const rows = filteredClients.map(client => [
      client.id,
      client.name,
      client.email,
      client.contact?.phone,
      client.company ? 'Société' : 'Particulier',
      client.company?.name ?? '',
      client.company?.city ?? '',
      client.company?.address ?? '',
      client.createdAt,
    ])

    const csv = [header, ...rows].map(row => row.map(escapeCsvValue).join(',')).join('\r\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    const timestamp = new Date().toISOString().slice(0, 10)
    anchor.download = `clients-${timestamp}.csv`
    anchor.click()
    window.URL.revokeObjectURL(url)
  }, [filteredClients, messageApi])

  const sortMenuItems = [
    { key: 'recent', label: 'Plus récents' },
    { key: 'name', label: 'Ordre alphabétique' },
    { key: 'company', label: 'Raison sociale' },
  ]

  return (
    <div className="erp-page-shell">
      {contextHolder}
      <Seo title="Clients" />
      <PageHero
        eyebrow="CRM"
        title="Clients"
        subtitle="Annuaire — recherche et tri sur la page courante"
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <KpiCard
            tone="primary"
            title="Affichés"
            value={filteredClients.length}
            icon={<TeamOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <KpiCard
            tone="default"
            title="Avec société"
            value={companyKpiCount}
            icon={<ShopOutlined />}
          />
        </Col>
      </Row>

      <Card
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
        }}
        title={<span style={{ fontWeight: 600 }}>Liste des clients</span>}
        extra={
          <Space wrap className="erp-list-toolbar">
            <Can do="create" on="clients">
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={() => setIsModalOpen(true)}
              >
                Nouveau client
              </Button>
            </Can>
            <Button
              variant="outlined"
              size="large"
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
              loading={isLoading}
            >
              Actualiser
            </Button>
            <Button variant="outlined" size="large" onClick={handleExportCsv}>
              Export CSV
            </Button>
            <Dropdown
              menu={{
                items: sortMenuItems,
                selectable: true,
                selectedKeys: [sortKey],
                onClick: ({ key }) => setSortKey(key as SortKey),
              }}
            >
              <Button variant="outlined" size="large" icon={<DownOutlined />}>
                Trier
              </Button>
            </Dropdown>
          </Space>
        }
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Row gutter={[12, 12]} align="middle" style={{ width: '100%', minWidth: 0 }} wrap>
            <Col xs={24} lg={12} xl={14} style={{ minWidth: 0 }}>
              <Input.Search
                allowClear
                size="large"
                placeholder="Nom, e-mail, téléphone, société…"
                className="erp-list-search erp-app-search"
                style={{ width: '100%', maxWidth: 480 }}
                value={filters.search ?? ''}
                onChange={e => updateFilter('search', e.target.value)}
                onSearch={v => updateFilter('search', v)}
                enterButton={
                  <Button variant="outlined" color="primary" size="large" icon={<SearchOutlined />}>
                    Rechercher
                  </Button>
                }
              />
            </Col>
          </Row>

          <Table<Client>
            className="erp-clients-list-table"
            rowKey="id"
            loading={isLoading}
            columns={columns}
            dataSource={filteredClients}
            scroll={{ x: 960 }}
            onRow={record => ({
              onClick: () => void navigate(`/clients/${record.id}`),
              style: { cursor: 'pointer' },
            })}
            pagination={{
              current: currentPage,
              pageSize: pageSize,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} sur ${total} client${total > 1 ? 's' : ''}`,
              pageSizeOptions: ['10', '20', '50', '100'],
              onChange: (page, size) => {
                setCurrentPage(page)
                setPageSize(size ?? 10)
              },
            }}
            locale={{ emptyText: 'Aucun client pour le moment' }}
          />
        </Space>
      </Card>

      <style>{`
        .erp-clients-list-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-clients-list-table .ant-table-tbody > tr:nth-child(even) > td {
          background: ${token.colorFillAlter};
        }
        .erp-clients-list-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorPrimaryBg} !important;
        }
        .erp-clients-list-table .ant-table-row {
          transition: background 0.15s ease;
        }
      `}</style>

      <ClientModal show={isModalOpen} handleClose={handleCloseModal} editClient={editingClient} />
    </div>
  )
}

export default ClientComponent
