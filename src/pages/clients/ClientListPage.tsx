import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { ClientModal } from './components'
import type { Client } from '@redux/features/client'
import { fetchClients } from '@redux/features/client'
import type { RootState, AppDispatch } from '@redux/store.tsx'
import { useClientActions } from '@pages/clients/hooks'
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Dropdown,
  Input,
  Popconfirm,
  Space,
  Table,
  Typography,
  message,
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
} from '@ant-design/icons'
import { formatDate } from './utils/formatters'
import { useClientFilters } from '@pages/clients/hooks'
import type { SortKey } from '@pages/clients/hooks'
import { Can } from '@services/auth'

const ClientComponent: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const { data, isLoading, error, isSaving } = useSelector((state: RootState) => state.clients)
  const [messageApi, contextHolder] = message.useMessage()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingClient, setEditingClient] = useState<Client | null>(null)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>()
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

  const columns: ColumnsType<Client> = useMemo(() => {
    return [
      {
        title: 'Client',
        dataIndex: 'name',
        key: 'name',
        render: (_: string, record: Client) => (
          <Space size="middle">
            <Avatar src={record.contact?.imageUrl} alt={record.name}>
              {record.name?.[0]?.toUpperCase()}
            </Avatar>
            <Typography.Link onClick={() => navigate(`/clients/${record.id}`)}>
              {record.name}
            </Typography.Link>
          </Space>
        ),
      },
      {
        title: 'Email',
        dataIndex: 'email',
        key: 'email',
        render: (value: string) => (
          <Space>
            <MailOutlined />
            <Typography.Text>{value}</Typography.Text>
          </Space>
        ),
      },
      {
        title: 'Phone',
        dataIndex: 'phone',
        key: 'phone',
        width: 180,
        render: (_: string, record: Client) => (
          <Space>
            <PhoneOutlined />
            <Typography.Text style={{ whiteSpace: 'nowrap' }}>
              {record.contact?.phone}
            </Typography.Text>
          </Space>
        ),
      },
      {
        title: 'Organization',
        key: 'organization',
        render: (_: string, record: Client) => {
          if (record.company) {
            const details = ['Company client', record.company.city].filter(Boolean)
            return (
              <Space size="middle">
                <Avatar src={record.company.logo} alt={record.company.name} shape="square">
                  {record.company.name?.[0]?.toUpperCase()}
                </Avatar>
                <Space direction="vertical" size={0}>
                  <Typography.Text>{record.company.name}</Typography.Text>
                  <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                    {details.join(' • ')}
                  </Typography.Text>
                </Space>
              </Space>
            )
          }
        },
      },
      {
        title: 'Actions',
        key: 'actions',
        render: (_: string, record: Client) => (
          <Space>
            <Can do="edit" on="clients">
              <Button
                type="text"
                icon={<EditOutlined />}
                style={{ color: '#fa8c16' }}
                onClick={() => handleEdit(record)}
              />
            </Can>
            <Can do="delete" on="clients">
              <Popconfirm
                title="Delete client"
                description="Are you sure you want to delete this client?"
                onConfirm={() => handleDelete(record.id)}
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <Button type="text" danger icon={<DeleteOutlined />} loading={isSaving} />
              </Popconfirm>
            </Can>
          </Space>
        ),
      },
    ]
  }, [handleDelete, handleEdit, isSaving, navigate])

  const expandedRowRender = (record: Client) => {
    const company = record.company

    return (
      <Descriptions
        size="small"
        column={company ? 2 : 1}
        bordered
        styles={{ label: { width: 180 }, content: { minWidth: 200 } }}
      >
        <Descriptions.Item label="Client Type">
          {company ? 'Company' : 'Individual'}
        </Descriptions.Item>
        <Descriptions.Item label="Email">{record.email}</Descriptions.Item>
        <Descriptions.Item label="Phone">{record.contact?.phone ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="Role">{'—'}</Descriptions.Item>
        <Descriptions.Item label="Personal Address">
          {record.contact?.personalAddress ?? '—'}
        </Descriptions.Item>
        <Descriptions.Item label="Created">{formatDate(record.createdAt ?? '')}</Descriptions.Item>

        {company && (
          <>
            <Descriptions.Item label="Company Name">{company.name}</Descriptions.Item>
            <Descriptions.Item label="Legal Name">{company.legalName ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Headquarters">{company.address ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="City">{company.city ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="ICE">{company.ice ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="RC">{company.rc ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Patente">{company.patente ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="CNSS">{company.cnss ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Tax ID">{company.taxId ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Bank Name">{company.bankName ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Bank Account">{company.bankAccount ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Bank SWIFT">{company.bankSwift ?? '—'}</Descriptions.Item>
          </>
        )}
      </Descriptions>
    )
  }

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
      messageApi.info('No clients to export')
      return
    }

    const header = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'Client Type',
      'Company Name',
      'Company City',
      'Company Address',
      'Created At',
      'Updated At',
    ]

    const rows = filteredClients.map(client => [
      client.id,
      client.name,
      client.email,
      client.contact?.phone,
      client.company ? 'Company' : 'Individual',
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

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  }

  const sortMenuItems = [
    { key: 'recent', label: 'Recently Added' },
    { key: 'name', label: 'Alphabetical' },
    { key: 'company', label: 'Company Name' },
  ]

  return (
    <>
      {contextHolder}
      <Seo title="Dashboards-Clients" />
      <Pageheader title="Dashboards" subtitle="CRM" currentPage="Clients" activePage="Clients" />
      <Card variant="borderless" style={{ marginBottom: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Space size="middle" wrap>
            <Can do="create" on="clients">
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
                Create Client
              </Button>
            </Can>
            <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={isLoading}>
              Refresh
            </Button>
            <Button onClick={handleExportCsv}>Export As CSV</Button>
            <Dropdown
              menu={{
                items: sortMenuItems,
                selectable: true,
                selectedKeys: [sortKey],
                onClick: ({ key }) => setSortKey(key as SortKey),
              }}
            >
              <Button icon={<DownOutlined />}>Sort By</Button>
            </Dropdown>
          </Space>
          <Space.Compact style={{ maxWidth: 320, width: '100%' }}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search clients"
              value={filters.search ?? ''}
              onChange={event => updateFilter('search', event.target.value)}
            />
          </Space.Compact>
        </Space>
      </Card>
      <Card variant="borderless">
        <Table<Client>
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={filteredClients}
          rowSelection={rowSelection}
          expandable={{ expandedRowRender, expandRowByClick: true }}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} clients`,
            pageSizeOptions: ['10', '20', '50', '100'],
            onChange: (page, size) => {
              setCurrentPage(page)
              setPageSize(size)
            },
          }}
          locale={{ emptyText: 'No clients yet' }}
        />
      </Card>
      <ClientModal show={isModalOpen} handleClose={handleCloseModal} editClient={editingClient} />
    </>
  )
}

export default ClientComponent
