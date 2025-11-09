import React, { useCallback, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import ClientModal from '@components/pages/core/crm/ClientModal.tsx'
import type { Contact } from '@redux/slices/clientTypes'
import type { RootState } from '@redux/store.tsx'
import {
  Avatar,
  Button,
  Card,
  Descriptions,
  Dropdown,
  Input,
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
  SearchOutlined,
} from '@ant-design/icons'

type SortKey = 'recent' | 'name' | 'company'

const formatDate = (value: string) => {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) {
    return '—'
  }
  return parsed.toLocaleDateString()
}

const ClientComponent: React.FC = () => {
  const { data, isLoading } = useSelector((state: RootState) => state.contacts)
  const [messageApi, contextHolder] = message.useMessage()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [sortKey, setSortKey] = useState<SortKey>('recent')

  const sortedContacts = useMemo(() => {
    const list = [...data]
    const sorters: Record<SortKey, (a: Contact, b: Contact) => number> = {
      recent: (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      name: (a, b) => a.name.localeCompare(b.name),
      company: (a, b) =>
        (a.company?.name ?? '').localeCompare(b.company?.name ?? ''),
    }
    return list.sort(sorters[sortKey])
  }, [data, sortKey])

  const filteredContacts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return sortedContacts
    return sortedContacts.filter(contact => {
  const nameMatch = (contact.name ?? '').toLowerCase().includes(query)
  const emailMatch = (contact.email ?? '').toLowerCase().includes(query)
  const phoneMatch = (contact.phone ?? '').toLowerCase().includes(query)
      const companyName = contact.company?.name ?? ''
      const companyMatch = companyName.toLowerCase().includes(query)
      return nameMatch || emailMatch || phoneMatch || companyMatch
    })
  }, [sortedContacts, searchTerm])

  const columns: ColumnsType<Contact> = useMemo(() => {
    return [
      {
        title: 'Contact',
        dataIndex: 'name',
        key: 'name',
        render: (_: string, record: Contact) => (
          <Space size="middle">
            <Avatar src={record.image_url} alt={record.name}>
              {record.name?.[0]?.toUpperCase()}
            </Avatar>
            <Space direction="vertical" size={0}>
              <Typography.Text strong>{record.name}</Typography.Text>
              {record.role && (
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {record.role}
                </Typography.Text>
              )}
            </Space>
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
        render: (value: string) => (
          <Space>
            <PhoneOutlined />
            <Typography.Text style={{ whiteSpace: 'nowrap' }}>{value}</Typography.Text>
          </Space>
        ),
      },
      {
        title: 'Organization',
        key: 'organization',
        render: (_: string, record: Contact) => {
          if (record.company) {
            const details = [
              'Company client',
              record.company.city,
            ].filter(Boolean)
            return (
              <Space size="middle">
                <Avatar
                  src={record.company.logo}
                  alt={record.company.name}
                  shape="square"
                >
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

          const roleDetail = record.role ? ` • ${record.role}` : ''
          const addressDetail = record.personal_address ?? 'No address on file'

          return (
            <Space direction="vertical" size={0}>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {`Individual client${roleDetail}`}
              </Typography.Text>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {addressDetail}
              </Typography.Text>
            </Space>
          )
        },
      },
      {
        title: 'Actions',
        key: 'actions',
        render: () => (
          <Space>
            <Button type="text" icon={<EditOutlined />} disabled />
            <Button type="text" danger icon={<DeleteOutlined />} disabled />
          </Space>
        ),
      },
    ]
  }, [])

  const expandedRowRender = (record: Contact) => {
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
        <Descriptions.Item label="Phone">{record.phone}</Descriptions.Item>
        <Descriptions.Item label="Role">{record.role ?? '—'}</Descriptions.Item>
        <Descriptions.Item label="Personal Address">
          {record.personal_address ?? '—'}
        </Descriptions.Item>
        <Descriptions.Item label="Created">
          {formatDate(record.created_at)}
        </Descriptions.Item>
        <Descriptions.Item label="Updated">
          {formatDate(record.updated_at)}
        </Descriptions.Item>

        {company && (
          <>
            <Descriptions.Item label="Company Name">
              {company.name}
            </Descriptions.Item>
            <Descriptions.Item label="Legal Name">
              {company.legal_name ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Headquarters">
              {company.address ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="City">{company.city ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Primary Contact">
              {company.primary_contact ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="ICE">{company.ice ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="RC">{company.rc ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Patente">
              {company.patente ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="CNSS">{company.cnss ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Tax ID">{company.tax_id ?? '—'}</Descriptions.Item>
            <Descriptions.Item label="Bank Name">
              {company.bank_name ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Bank Account">
              {company.bank_account ?? '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Bank SWIFT">
              {company.bank_swift ?? '—'}
            </Descriptions.Item>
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
    } else if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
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
    if (!filteredContacts.length) {
      messageApi.info('No contacts to export')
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

    const rows = filteredContacts.map(contact => [
      contact.id,
      contact.name,
      contact.email,
      contact.phone,
      contact.company ? 'Company' : 'Individual',
      contact.company?.name ?? '',
      contact.company?.city ?? '',
      contact.company?.address ?? '',
      contact.created_at,
      contact.updated_at,
    ])

    const csv = [header, ...rows]
      .map(row => row.map(escapeCsvValue).join(','))
      .join('\r\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    const timestamp = new Date().toISOString().slice(0, 10)
    anchor.download = `contacts-${timestamp}.csv`
    anchor.click()
    window.URL.revokeObjectURL(url)
  }, [filteredContacts, messageApi])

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
      <Seo title="Dashboards-Contacts" />
      <Pageheader title="Dashboards" subtitle="CRM" currentPage="Contacts" activePage="Contacts" />
  <Card variant="borderless" style={{ marginBottom: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Space size="middle" wrap>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalOpen(true)}>
              Create Contact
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
              placeholder="Search contacts"
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />
          </Space.Compact>
        </Space>
      </Card>
  <Card variant="borderless">
        <Table<Contact>
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={filteredContacts}
          rowSelection={rowSelection}
          expandable={{ expandedRowRender, expandRowByClick: true }}
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{ emptyText: 'No contacts yet' }}
        />
      </Card>
      <ClientModal show={isModalOpen} handleClose={() => setIsModalOpen(false)} />
    </>
  )
}

export default ClientComponent
