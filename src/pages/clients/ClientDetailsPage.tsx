import React, { useEffect, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd'
import {
  ArrowLeftOutlined,
  BankOutlined,
  DollarOutlined,
  MailOutlined,
  PhoneOutlined,
  ShopOutlined,
  UserOutlined,
  WalletOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import { fetchClientById, clearCurrentClient } from '@redux/features/client'
import { fetchQuotes } from '@redux/features/quote/quote.slice'
import { fetchInvoices } from '@redux/features/invoice/invoice.slice'
import { getQuoteStatusLabel, getQuoteStatusColor } from '@redux/features/quote'
import {
  getInvoiceStatusLabel,
  getInvoiceStatusColor,
  getInvoiceTypeLabel,
} from '@redux/features/invoice'
import type { QuoteSummary } from '@redux/features/quote/quote.types'
import type { InvoiceSummary } from '@redux/features/invoice/invoice.types'
import { formatMoney, formatMoneyCompact, formatDate } from '@pages/quotes/utils/formatters'
import Seo from '@/shared/layouts-components/seo/seo'
import Pageheader from '@/shared/layouts-components/pageheader/pageheader'

const { Title, Text } = Typography

const ClientDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()
  const [messageApi, contextHolder] = message.useMessage()

  const { currentClient: client, isLoading } = useSelector((state: RootState) => state.clients)
  const { items: quotes, loading: quotesLoading } = useSelector(
    (state: RootState) => state.quotes
  )
  const { items: invoices, loading: invoicesLoading } = useSelector(
    (state: RootState) => state.invoices
  )

  const clientId = id ? Number(id) : null

  useEffect(() => {
    if (!clientId) return
    void dispatch(fetchClientById(clientId))
    void dispatch(fetchQuotes({ filters: { clientId } }))
    void dispatch(fetchInvoices({ filters: { clientId } }))
    return () => {
      dispatch(clearCurrentClient())
    }
  }, [dispatch, clientId])

  // ─── Metrics ────────────────────────────────────────────────────────────────
  const metrics = useMemo(() => {
    const totalQuoted = quotes.reduce((sum, q) => sum + parseFloat(q.totalTtc || '0'), 0)
    const totalInvoiced = invoices.reduce((sum, i) => sum + parseFloat(i.totalTtc || '0'), 0)
    const totalPaid = invoices.reduce((sum, i) => sum + parseFloat(i.paidAmount || '0'), 0)
    const totalOutstanding = invoices.reduce(
      (sum, i) => sum + parseFloat(i.remainingAmount || '0'),
      0
    )
    const overdueCount = invoices.filter(i => i.status === 'OVERDUE').length
    return { totalQuoted, totalInvoiced, totalPaid, totalOutstanding, overdueCount }
  }, [quotes, invoices])

  // ─── Quote columns ───────────────────────────────────────────────────────────
  const quoteColumns = useMemo(
    () => [
      {
        title: 'N°',
        dataIndex: 'number',
        key: 'number',
        render: (num: string, record: QuoteSummary) => (
          <Button
            type="link"
            size="small"
            style={{ padding: 0 }}
            onClick={() => navigate(`/devis/${record.id}`)}
          >
            {num}
          </Button>
        ),
      },
      {
        title: 'Objet',
        dataIndex: 'subject',
        key: 'subject',
        ellipsis: true,
      },
      {
        title: 'Statut',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
          <Tag color={getQuoteStatusColor(status as never)}>{getQuoteStatusLabel(status as never)}</Tag>
        ),
      },
      {
        title: 'Total TTC',
        dataIndex: 'totalTtc',
        key: 'totalTtc',
        render: (v: string) => formatMoney(parseFloat(v)),
        align: 'right' as const,
      },
      {
        title: 'Date',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (d: string) => formatDate(d),
      },
    ],
    [navigate]
  )

  // ─── Invoice columns ─────────────────────────────────────────────────────────
  const invoiceColumns = useMemo(
    () => [
      {
        title: 'N°',
        dataIndex: 'number',
        key: 'number',
        render: (num: string, record: InvoiceSummary) => (
          <Button
            type="link"
            size="small"
            style={{ padding: 0 }}
            onClick={() => navigate(`/factures/${record.id}`)}
          >
            {num}
          </Button>
        ),
      },
      {
        title: 'Objet',
        dataIndex: 'subject',
        key: 'subject',
        ellipsis: true,
      },
      {
        title: 'Type',
        dataIndex: 'invoiceType',
        key: 'invoiceType',
        render: (t: string) => <Tag>{getInvoiceTypeLabel(t as never)}</Tag>,
      },
      {
        title: 'Statut',
        dataIndex: 'status',
        key: 'status',
        render: (status: string) => (
          <Tag color={getInvoiceStatusColor(status as never)}>
            {getInvoiceStatusLabel(status as never)}
          </Tag>
        ),
      },
      {
        title: 'Total TTC',
        dataIndex: 'totalTtc',
        key: 'totalTtc',
        render: (v: string) => formatMoney(parseFloat(v)),
        align: 'right' as const,
      },
      {
        title: 'Payé',
        dataIndex: 'paidAmount',
        key: 'paidAmount',
        render: (v: string) => formatMoney(parseFloat(v)),
        align: 'right' as const,
      },
      {
        title: 'Échéance',
        dataIndex: 'dueDate',
        key: 'dueDate',
        render: (d?: string | null) => (d ? formatDate(d) : '—'),
      },
    ],
    [navigate]
  )

  if (!isLoading && !client && clientId) {
    messageApi.error('Client introuvable')
  }

  const activeTabList = [
    { key: 'quotes', tab: `Devis (${quotes.length})` },
    { key: 'invoices', tab: `Factures (${invoices.length})` },
  ]

  const [activeTab, setActiveTab] = React.useState('quotes')

  return (
    <>
      {contextHolder}
      <Seo title={`Client — ${client?.name ?? '...'}`} />
      <Pageheader
        title="Clients"
        subtitle="Détail client"
        currentPage={client?.name ?? '...'}
        activePage="Clients"
      />

      {/* Back button */}
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        Retour
      </Button>

      {/* Overdue alert */}
      {metrics.overdueCount > 0 && (
        <Alert
          type="error"
          showIcon
          message={`${metrics.overdueCount} facture(s) en retard pour ce client`}
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Header card */}
      <Card loading={isLoading} style={{ marginBottom: 16 }}>
        <Space size="large" align="start">
          <Avatar
            size={72}
            src={client?.contact?.imageUrl}
            icon={!client?.contact?.imageUrl && <UserOutlined />}
            style={{ border: '2px solid #d9d9d9' }}
          />
          <div>
            <Title level={4} style={{ margin: 0 }}>
              {client?.name ?? '—'}
            </Title>
            <Space direction="vertical" size={2} style={{ marginTop: 4 }}>
              {client?.email && (
                <Space size="small">
                  <MailOutlined style={{ color: '#8c8c8c' }} />
                  <Text type="secondary">{client.email}</Text>
                </Space>
              )}
              {client?.contact?.phone && (
                <Space size="small">
                  <PhoneOutlined style={{ color: '#8c8c8c' }} />
                  <Text type="secondary">{client.contact.phone}</Text>
                </Space>
              )}
              {client?.contact?.personalAddress && (
                <Text type="secondary">{client.contact.personalAddress}</Text>
              )}
            </Space>
          </div>
          {client?.company && (
            <>
              <div style={{ borderLeft: '1px solid #f0f0f0', paddingLeft: 24 }}>
                <Space align="start" size="middle">
                  <Avatar
                    size={48}
                    shape="square"
                    src={client.company.logo}
                    icon={!client.company.logo && <ShopOutlined />}
                    style={{ border: '1px solid #d9d9d9' }}
                  />
                  <div>
                    <Text strong>{client.company.name}</Text>
                    {client.company.legalName && (
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {client.company.legalName}
                        </Text>
                      </div>
                    )}
                    <div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {[client.company.city, client.company.address].filter(Boolean).join(' — ')}
                      </Text>
                    </div>
                    {client.company.ice && (
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          ICE : {client.company.ice}
                        </Text>
                      </div>
                    )}
                  </div>
                </Space>
              </div>
            </>
          )}
        </Space>
      </Card>

      {/* Metrics strip */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="Total devisé"
              value={formatMoneyCompact(metrics.totalQuoted)}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="Total facturé"
              value={formatMoneyCompact(metrics.totalInvoiced)}
              prefix={<WalletOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="Total payé"
              value={formatMoneyCompact(metrics.totalPaid)}
              valueStyle={{ color: '#52c41a' }}
              prefix={<BankOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="Reste dû"
              value={formatMoneyCompact(metrics.totalOutstanding)}
              valueStyle={metrics.totalOutstanding > 0 ? { color: '#faad14' } : undefined}
            />
          </Card>
        </Col>
      </Row>

      {/* Company details card (if company exists) */}
      {client?.company && (
        <Card
          size="small"
          title={
            <Space>
              <BankOutlined />
              Informations légales & bancaires
            </Space>
          }
          style={{ marginBottom: 16 }}
        >
          <Descriptions size="small" column={{ xs: 1, sm: 2, md: 3 }} bordered>
            {client.company.ice && (
              <Descriptions.Item label="ICE">{client.company.ice}</Descriptions.Item>
            )}
            {client.company.rc && (
              <Descriptions.Item label="RC">{client.company.rc}</Descriptions.Item>
            )}
            {client.company.patente && (
              <Descriptions.Item label="Patente">{client.company.patente}</Descriptions.Item>
            )}
            {client.company.cnss && (
              <Descriptions.Item label="CNSS">{client.company.cnss}</Descriptions.Item>
            )}
            {client.company.taxId && (
              <Descriptions.Item label="IF">{client.company.taxId}</Descriptions.Item>
            )}
            {client.company.bankName && (
              <Descriptions.Item label="Banque">{client.company.bankName}</Descriptions.Item>
            )}
            {client.company.bankAccount && (
              <Descriptions.Item label="RIB / IBAN">{client.company.bankAccount}</Descriptions.Item>
            )}
            {client.company.bankSwift && (
              <Descriptions.Item label="SWIFT">{client.company.bankSwift}</Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}

      {/* Tabs: Devis / Factures */}
      <Card
        tabList={activeTabList}
        activeTabKey={activeTab}
        onTabChange={setActiveTab}
        variant="borderless"
      >
        {activeTab === 'quotes' && (
          <Table<QuoteSummary>
            rowKey="id"
            size="small"
            loading={quotesLoading}
            columns={quoteColumns}
            dataSource={quotes}
            locale={{ emptyText: <Empty description="Aucun devis pour ce client" /> }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
          />
        )}
        {activeTab === 'invoices' && (
          <Table<InvoiceSummary>
            rowKey="id"
            size="small"
            loading={invoicesLoading}
            columns={invoiceColumns}
            dataSource={invoices}
            locale={{ emptyText: <Empty description="Aucune facture pour ce client" /> }}
            pagination={{ pageSize: 10, showSizeChanger: false }}
          />
        )}
      </Card>
    </>
  )
}

export default ClientDetailsPage
