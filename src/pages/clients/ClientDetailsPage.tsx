import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Avatar,
  Button,
  Card,
  Col,
  Descriptions,
  Divider,
  Empty,
  Flex,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  message,
  theme,
} from 'antd'
import {
  ArrowLeftOutlined,
  BankOutlined,
  DollarOutlined,
  EditOutlined,
  IdcardOutlined,
  SafetyCertificateOutlined,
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
import type { Company } from '@redux/features/client/client.types'
import { formatMoney, formatMoneyCompact, formatDate } from '@pages/quotes/utils/formatters'
import Seo from '@/shared/layouts-components/seo/seo'
import { PageHero, KpiCard } from '@/components/ui'
import { ClientModal } from './components'

const { Title, Text } = Typography

function FieldValue({ value }: { value?: string | null }) {
  if (value == null || String(value).trim() === '') {
    return (
      <Text type="secondary" style={{ fontStyle: 'italic' }}>
        Non renseigné
      </Text>
    )
  }
  return <Text>{value}</Text>
}

function CompanyFiscalBlock({ company }: { company: Company }) {
  return (
    <Descriptions
      size="small"
      column={{ xs: 1, sm: 2, md: 3 }}
      bordered
      styles={{ label: { width: 120, fontWeight: 500 } }}
    >
      <Descriptions.Item label="ICE">
        <FieldValue value={company.ice} />
      </Descriptions.Item>
      <Descriptions.Item label="RC">
        <FieldValue value={company.rc} />
      </Descriptions.Item>
      <Descriptions.Item label="Patente">
        <FieldValue value={company.patente} />
      </Descriptions.Item>
      <Descriptions.Item label="CNSS">
        <FieldValue value={company.cnss} />
      </Descriptions.Item>
      <Descriptions.Item label="IF">
        <FieldValue value={company.taxId} />
      </Descriptions.Item>
    </Descriptions>
  )
}

function CompanyBankBlock({ company }: { company: Company }) {
  return (
    <Descriptions
      size="small"
      column={{ xs: 1, sm: 2 }}
      bordered
      styles={{ label: { width: 140, fontWeight: 500 } }}
    >
      <Descriptions.Item label="Banque">
        <FieldValue value={company.bankName} />
      </Descriptions.Item>
      <Descriptions.Item label="RIB / IBAN">
        <FieldValue value={company.bankAccount} />
      </Descriptions.Item>
      <Descriptions.Item label="SWIFT / BIC" span={2}>
        <FieldValue value={company.bankSwift} />
      </Descriptions.Item>
    </Descriptions>
  )
}

const ClientDetailsPage: React.FC = () => {
  const { token } = theme.useToken()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()
  const [messageApi, contextHolder] = message.useMessage()
  const [editModalOpen, setEditModalOpen] = useState(false)

  const { currentClient: client, isLoading } = useSelector((state: RootState) => state.clients)
  const settings = useSelector((state: RootState) => state.settings.data)
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'
  const { items: quotes, loading: quotesLoading } = useSelector((state: RootState) => state.quotes)
  const { items: invoices, loading: invoicesLoading } = useSelector(
    (state: RootState) => state.invoices
  )

  const clientId = id ? Number(id) : null

  const refetchClient = useCallback(() => {
    if (clientId) void dispatch(fetchClientById(clientId))
  }, [dispatch, clientId])

  useEffect(() => {
    if (!clientId) return
    let cancelled = false
    void dispatch(fetchClientById(clientId))
      .unwrap()
      .catch(() => {
        if (!cancelled) messageApi.error('Client introuvable')
      })
    void dispatch(fetchQuotes({ filters: { clientId } }))
    void dispatch(fetchInvoices({ filters: { clientId } }))
    return () => {
      cancelled = true
      dispatch(clearCurrentClient())
    }
  }, [dispatch, clientId, messageApi])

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

  const quoteColumns = useMemo(
    () => [
      {
        title: 'N°',
        dataIndex: 'number',
        key: 'number',
        width: 120,
        render: (num: string) => (
          <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorPrimary }}>
            {num}
          </Text>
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
        width: 130,
        render: (status: string) => (
          <Tag color={getQuoteStatusColor(status as never)}>
            {getQuoteStatusLabel(status as never)}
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
        title: 'Date',
        dataIndex: 'createdAt',
        key: 'createdAt',
        width: 120,
        render: (d: string) => formatDate(d),
      },
    ],
    [token.colorPrimary]
  )

  const invoiceColumns = useMemo(
    () => [
      {
        title: 'N°',
        dataIndex: 'number',
        key: 'number',
        width: 120,
        render: (num: string) => (
          <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorPrimary }}>
            {num}
          </Text>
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
        width: 120,
        render: (t: string) => <Tag>{getInvoiceTypeLabel(t as never)}</Tag>,
      },
      {
        title: 'Statut',
        dataIndex: 'status',
        key: 'status',
        width: 130,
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
        width: 120,
        render: (d?: string | null) => (d ? formatDate(d) : '—'),
      },
    ],
    [token.colorPrimary]
  )

  const activeTabList = [
    { key: 'quotes', tab: `Devis (${quotes.length})` },
    { key: 'invoices', tab: `Factures (${invoices.length})` },
  ]

  const [activeTab, setActiveTab] = React.useState('quotes')

  const cardStyle = {
    borderRadius: token.borderRadiusLG,
    borderColor: token.colorBorderSecondary,
    boxShadow: token.boxShadowTertiary,
  }

  return (
    <>
      {contextHolder}
      <div className="erp-page-shell">
        <Seo title={`Client — ${client?.name ?? '...'}`} />
        <PageHero
          eyebrow="CLIENTS"
          title={client?.name ?? 'Client'}
          subtitle={
            [client?.email, client?.contact?.phone].filter(Boolean).join(' · ') ||
            'Fiche client — coordonnées et entreprise'
          }
          extra={
            <Space wrap>
              <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
                Retour
              </Button>
              <Button
                type="primary"
                icon={<EditOutlined />}
                disabled={!client}
                onClick={() => setEditModalOpen(true)}
              >
                Modifier
              </Button>
            </Space>
          }
        />

        {metrics.overdueCount > 0 && (
          <Alert
            type="error"
            showIcon
            message={`${metrics.overdueCount} facture(s) en retard pour ce client`}
            style={{ marginBottom: 16 }}
          />
        )}

        {}
        <Card loading={isLoading} style={{ ...cardStyle, marginBottom: 16 }}>
          <Flex gap="large" wrap="wrap" align="center" justify="space-between">
            <Space size="large" align="center">
              <Avatar
                size={72}
                src={client?.contact?.imageUrl}
                icon={!client?.contact?.imageUrl && <UserOutlined />}
                style={{ border: `2px solid ${token.colorBorderSecondary}` }}
              />
              <div>
                <Space align="center" wrap>
                  <Title level={4} style={{ margin: 0 }}>
                    {client?.name ?? '—'}
                  </Title>
                  {client?.company ? (
                    <Tag color="blue" icon={<ShopOutlined />}>
                      Société
                    </Tag>
                  ) : (
                    <Tag icon={<UserOutlined />}>Particulier</Tag>
                  )}
                </Space>
                {client?.id != null && (
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                    Réf. client #{client.id}
                  </Text>
                )}
              </div>
            </Space>
          </Flex>
        </Card>

        {}
        <Card
          loading={isLoading}
          title={
            <Space>
              <IdcardOutlined />
              Coordonnées du contact
            </Space>
          }
          style={{ ...cardStyle, marginBottom: 16 }}
        >
          <Descriptions
            size="small"
            column={{ xs: 1, sm: 2, md: 3, lg: 3 }}
            bordered
            styles={{ label: { width: 130, fontWeight: 500 } }}
          >
            <Descriptions.Item label="E-mail" span={1}>
              <FieldValue value={client?.email} />
            </Descriptions.Item>
            <Descriptions.Item label="Téléphone" span={1}>
              <FieldValue value={client?.contact?.phone} />
            </Descriptions.Item>
            <Descriptions.Item label="Client depuis" span={1}>
              {client?.createdAt ? (
                <Text>{formatDate(client.createdAt)}</Text>
              ) : (
                <Text type="secondary" style={{ fontStyle: 'italic' }}>
                  Non renseigné
                </Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Fonction / rôle" span={1}>
              <FieldValue value={client?.contact?.role} />
            </Descriptions.Item>
            <Descriptions.Item label="Adresse" span={{ xs: 1, sm: 2, md: 2, lg: 2 }}>
              <FieldValue value={client?.contact?.personalAddress} />
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {}
        <Card
          loading={isLoading}
          title={
            <Space>
              <ShopOutlined />
              Fiche entreprise
            </Space>
          }
          style={{ ...cardStyle, marginBottom: 16 }}
        >
          {client?.company ? (
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Flex gap="middle" wrap="wrap" align="start">
                <Avatar
                  size={56}
                  shape="square"
                  src={client.company.logo}
                  icon={!client.company.logo && <ShopOutlined />}
                  style={{ border: `1px solid ${token.colorBorderSecondary}` }}
                />
                <div style={{ flex: '1 1 280px' }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Nom commercial
                  </Text>
                  <div>
                    <Text strong style={{ fontSize: 16 }}>
                      {client.company.name}
                    </Text>
                  </div>
                  <div style={{ marginTop: 8 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      Raison sociale
                    </Text>
                    <div>
                      <FieldValue value={client.company.legalName} />
                    </div>
                  </div>
                </div>
              </Flex>

              <Descriptions
                size="small"
                column={{ xs: 1, sm: 2, md: 3 }}
                bordered
                styles={{ label: { width: 120, fontWeight: 500 } }}
              >
                <Descriptions.Item label="Ville">
                  <FieldValue value={client.company.city} />
                </Descriptions.Item>
                <Descriptions.Item label="Adresse siège" span={{ xs: 1, sm: 2, md: 2 }}>
                  <FieldValue value={client.company.address} />
                </Descriptions.Item>
              </Descriptions>

              <Divider orientation="left" plain style={{ margin: '8px 0 0' }}>
                <Space>
                  <SafetyCertificateOutlined />
                  <Text strong>Identifiants fiscaux & légaux</Text>
                </Space>
              </Divider>
              <CompanyFiscalBlock company={client.company} />

              <Divider orientation="left" plain style={{ margin: '8px 0 0' }}>
                <Space>
                  <BankOutlined />
                  <Text strong>Coordonnées bancaires</Text>
                </Space>
              </Divider>
              <CompanyBankBlock company={client.company} />
            </Space>
          ) : (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <Space direction="vertical" size="small">
                  <Text>Aucune fiche entreprise liée à ce contact.</Text>
                  <Text type="secondary" style={{ maxWidth: 520 }}>
                    Les champs ICE, RC, banque, etc. apparaîtront ici une fois la fiche société
                    renseignée (bouton Modifier → étape Entreprise).
                  </Text>
                </Space>
              }
            />
          )}
        </Card>

        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone="primary"
              title="Total devisé"
              value={formatMoneyCompact(metrics.totalQuoted, currencySymbol)}
              icon={<DollarOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone="default"
              title="Total facturé"
              value={formatMoneyCompact(metrics.totalInvoiced, currencySymbol)}
              icon={<WalletOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone="success"
              title="Total payé"
              value={formatMoneyCompact(metrics.totalPaid, currencySymbol)}
              icon={<BankOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone={metrics.totalOutstanding > 0 ? 'warning' : 'default'}
              title="Reste dû"
              value={formatMoneyCompact(metrics.totalOutstanding, currencySymbol)}
              icon={<WalletOutlined />}
            />
          </Col>
        </Row>

        <Card
          tabList={activeTabList}
          activeTabKey={activeTab}
          onTabChange={setActiveTab}
          variant="borderless"
          style={cardStyle}
        >
          {activeTab === 'quotes' && (
            <Table<QuoteSummary>
              className="erp-client-detail-table"
              rowKey="id"
              size="small"
              loading={quotesLoading}
              columns={quoteColumns}
              dataSource={quotes}
              scroll={{ x: 720 }}
              locale={{ emptyText: <Empty description="Aucun devis pour ce client" /> }}
              pagination={{ pageSize: 10, showSizeChanger: false }}
              onRow={record => ({
                onClick: () => void navigate(`/devis/${record.id}`),
                style: { cursor: 'pointer' },
              })}
            />
          )}
          {activeTab === 'invoices' && (
            <Table<InvoiceSummary>
              className="erp-client-detail-table"
              rowKey="id"
              size="small"
              loading={invoicesLoading}
              columns={invoiceColumns}
              dataSource={invoices}
              scroll={{ x: 900 }}
              locale={{ emptyText: <Empty description="Aucune facture pour ce client" /> }}
              pagination={{ pageSize: 10, showSizeChanger: false }}
              onRow={record => ({
                onClick: () => void navigate(`/factures/${record.id}`),
                style: { cursor: 'pointer' },
              })}
            />
          )}
        </Card>

        <style>{`
          .erp-client-detail-table .ant-table-thead > tr > th {
            font-weight: 600;
            color: ${token.colorTextSecondary};
            background: ${token.colorFillAlter};
          }
          .erp-client-detail-table .ant-table-tbody > tr:hover > td {
            background: ${token.colorPrimaryBg} !important;
          }
          .erp-client-detail-table .ant-table-row {
            transition: background 0.15s ease;
          }
        `}</style>

        <ClientModal
          show={editModalOpen}
          handleClose={() => setEditModalOpen(false)}
          editClient={client}
          onSuccess={refetchClient}
        />
      </div>
    </>
  )
}

export default ClientDetailsPage
