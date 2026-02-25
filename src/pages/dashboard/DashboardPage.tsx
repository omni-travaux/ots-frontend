import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Col,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd'
import {
  BankOutlined,
  DollarOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  ProjectOutlined,
  TeamOutlined,
  WalletOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import { fetchInvoiceMetrics, fetchInvoices } from '@redux/features/invoice/invoice.slice'
import { fetchExpenseMetrics } from '@redux/features/expense/expense.slice'
import { fetchQuotes } from '@redux/features/quote/quote.slice'
import { fetchProjects } from '@redux/features/project/project.slice'
import { fetchClients } from '@redux/features/client'
import { getQuoteStatusLabel, getQuoteStatusColor } from '@redux/features/quote'
import { getInvoiceStatusLabel, getInvoiceStatusColor } from '@redux/features/invoice'
import type { QuoteSummary } from '@redux/features/quote/quote.types'
import type { InvoiceSummary } from '@redux/features/invoice/invoice.types'
import { formatMoney, formatMoneyCompact, formatDate } from '@pages/quotes/utils/formatters'
import Seo from '@/shared/layouts-components/seo/seo'

const { Title, Text } = Typography

const DashboardPage: React.FC = () => {
  const dispatch: AppDispatch = useDispatch()
  const navigate = useNavigate()

  const { metrics, items: invoices, loading: invoicesLoading } = useSelector(
    (state: RootState) => state.invoices
  )
  const expenseMetrics = useSelector((state: RootState) => state.expenses.metrics)
  const { items: quotes, loading: quotesLoading } = useSelector(
    (state: RootState) => state.quotes
  )
  const { data: projects } = useSelector((state: RootState) => state.projects)
  const { data: clients } = useSelector((state: RootState) => state.clients)

  useEffect(() => {
    void dispatch(fetchInvoiceMetrics())
    void dispatch(fetchExpenseMetrics())
    void dispatch(fetchInvoices({ filters: {}, page: 0, limit: 5 }))
    void dispatch(fetchQuotes({ filters: {}, page: 0, limit: 5 }))
    void dispatch(fetchProjects({ page: 0, size: 100 }))
    void dispatch(fetchClients({ page: 0, size: 100 }))
  }, [dispatch])

  const recentQuotes = quotes.slice(0, 5)
  const recentInvoices = invoices.slice(0, 5)

  const overdueInvoices = invoices.filter(i => i.status === 'OVERDUE')

  // ─── Quote mini-table ────────────────────────────────────────────────────────
  const quoteColumns = [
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
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      ellipsis: true,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => (
        <Tag color={getQuoteStatusColor(s as never)}>{getQuoteStatusLabel(s as never)}</Tag>
      ),
    },
    {
      title: 'Total TTC',
      dataIndex: 'totalTtc',
      key: 'totalTtc',
      render: (v: string) => formatMoney(parseFloat(v)),
      align: 'right' as const,
    },
  ]

  // ─── Invoice mini-table ──────────────────────────────────────────────────────
  const invoiceColumns = [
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
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      ellipsis: true,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => (
        <Tag color={getInvoiceStatusColor(s as never)}>{getInvoiceStatusLabel(s as never)}</Tag>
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
      title: 'Échéance',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (d?: string | null) => (d ? formatDate(d) : '—'),
    },
  ]

  return (
    <>
      <Seo title="Tableau de bord" />

      <div style={{ marginBottom: 24 }}>
        <Title level={4} style={{ margin: 0 }}>
          Tableau de bord
        </Title>
        <Text type="secondary">Vue d'ensemble de votre activité</Text>
      </div>

      {/* Overdue alert */}
      {overdueInvoices.length > 0 && (
        <Alert
          type="error"
          showIcon
          icon={<ExclamationCircleOutlined />}
          message={`${overdueInvoices.length} facture(s) en retard — montant total en attente`}
          action={
            <Button size="small" danger onClick={() => navigate('/factures')}>
              Voir les factures
            </Button>
          }
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Top KPI row */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Projets"
              value={projects.length}
              prefix={<ProjectOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Clients"
              value={clients.length}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Devis actifs"
              value={quotes.filter(q => q.status !== 'CANCELLED' && q.status !== 'REJECTED').length}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Total facturé"
              value={formatMoneyCompact(parseFloat(metrics?.totalInvoiced ?? '0'))}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Total encaissé"
              value={formatMoneyCompact(parseFloat(metrics?.totalPaid ?? '0'))}
              valueStyle={{ color: '#52c41a' }}
              prefix={<BankOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Reste dû"
              value={formatMoneyCompact(parseFloat(metrics?.totalOutstanding ?? '0'))}
              valueStyle={parseFloat(metrics?.totalOutstanding ?? '0') > 0 ? { color: '#faad14' } : undefined}
              prefix={<WalletOutlined />}
            />
          </Card>
        </Col>
        <Col xs={12} sm={8} md={4}>
          <Card size="small">
            <Statistic
              title="Total dépenses"
              value={formatMoneyCompact(parseFloat(expenseMetrics?.totalAmount ?? '0'))}
              valueStyle={{ color: '#cf1322' }}
              prefix={<MinusCircleOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Second row: overdue + draft counts */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="Factures en retard"
              value={metrics?.overdueCount ?? 0}
              valueStyle={metrics?.overdueCount ? { color: '#ff4d4f' } : undefined}
            />
            {metrics?.overdueAmount && parseFloat(metrics.overdueAmount) > 0 && (
              <Text type="danger" style={{ fontSize: 12 }}>
                {formatMoney(parseFloat(metrics.overdueAmount))} en attente
              </Text>
            )}
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="Brouillons" value={metrics?.draftCount ?? 0} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="Factures envoyées" value={metrics?.sentCount ?? 0} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic
              title="Factures payées"
              value={metrics?.paidCount ?? 0}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Recent tables */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <FileTextOutlined />
                Devis récents
              </Space>
            }
            extra={
              <Button type="link" size="small" onClick={() => navigate('/devis')}>
                Voir tout
              </Button>
            }
            variant="borderless"
          >
            <Table<QuoteSummary>
              rowKey="id"
              size="small"
              loading={quotesLoading}
              columns={quoteColumns}
              dataSource={recentQuotes}
              pagination={false}
              locale={{ emptyText: 'Aucun devis' }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <WalletOutlined />
                Factures récentes
              </Space>
            }
            extra={
              <Button type="link" size="small" onClick={() => navigate('/factures')}>
                Voir tout
              </Button>
            }
            variant="borderless"
          >
            <Table<InvoiceSummary>
              rowKey="id"
              size="small"
              loading={invoicesLoading}
              columns={invoiceColumns}
              dataSource={recentInvoices}
              pagination={false}
              locale={{ emptyText: 'Aucune facture' }}
            />
          </Card>
        </Col>
      </Row>
    </>
  )
}

export default DashboardPage
