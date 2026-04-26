import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Flex,
  List,
  Progress,
  Row,
  Space,
  Spin,
  Table,
  Tabs,
  Tag,
  theme,
  Typography,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import { KpiCard, PageHero } from '@/components/ui'
import {
  BankOutlined,
  BarChartOutlined,
  CustomerServiceOutlined,
  LineChartOutlined,
  ExclamationCircleOutlined,
  FileAddOutlined,
  FileTextOutlined,
  ProjectOutlined,
  ReloadOutlined,
  TeamOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import { fetchMonthlySummary } from '@redux/features/report'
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
import quoteApi from '@services/api/quoteApi'
import invoiceApi from '@services/api/invoiceApi'
import type { EntityHistoryEntry } from '@/components/entity-history'
import {
  getInvoiceHistoryTypeLabel,
  getQuoteHistoryPresentation,
} from '@/components/entity-history'
import { CHART_SERIES_TWO } from '@/theme/chartColors'

const { Text } = Typography

const CURRENT_YEAR = new Date().getFullYear()

interface MergedHistoryFeedItem {
  key: string
  kind: 'quote' | 'invoice'
  entityId: number
  entityNumber: string
  clientName: string
  eventDate: string
  entry: EntityHistoryEntry
}

const DashboardPage: React.FC = () => {
  const { token } = theme.useToken()
  const dispatch: AppDispatch = useDispatch()
  const navigate = useNavigate()

  const {
    metrics,
    items: invoices,
    loading: invoicesLoading,
  } = useSelector((state: RootState) => state.invoices)
  const expenseMetrics = useSelector((state: RootState) => state.expenses.metrics)
  const { items: quotes, loading: quotesLoading } = useSelector((state: RootState) => state.quotes)
  const { data: projects } = useSelector((state: RootState) => state.projects)
  const { data: clients } = useSelector((state: RootState) => state.clients)
  const monthlySummary = useSelector((state: RootState) => state.reports.monthlySummary)
  const loadingMonthly = useSelector((state: RootState) => state.reports.loadingMonthly)
  const settings = useSelector((state: RootState) => state.settings.data)
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'

  const refreshDashboard = useCallback(() => {
    void dispatch(fetchInvoiceMetrics())
    void dispatch(fetchExpenseMetrics())
    void dispatch(fetchInvoices({ filters: {}, page: 0, limit: 5 }))
    void dispatch(fetchQuotes({ filters: {}, page: 0, limit: 5 }))
    void dispatch(fetchProjects({ page: 0, size: 100 }))
    void dispatch(fetchClients({ page: 0, size: 100 }))
    void dispatch(fetchMonthlySummary(CURRENT_YEAR))
  }, [dispatch])

  useEffect(() => {
    refreshDashboard()
  }, [refreshDashboard])

    const recentQuotes = useMemo(() => quotes.slice(0, 5), [quotes])
  const recentInvoices = useMemo(() => invoices.slice(0, 5), [invoices])

  const isInvoiceOverdueRow = (record: InvoiceSummary) =>
    record.status === 'OVERDUE' ||
    (!!record.dueDate &&
      dayjs(record.dueDate).isBefore(dayjs()) &&
      record.status !== 'PAID' &&
      record.status !== 'CANCELLED')

  const overdueInvoices = invoices.filter(i => i.status === 'OVERDUE')

  const activeQuotesCount = quotes.filter(
    q => q.status !== 'CANCELLED' && q.status !== 'REJECTED'
  ).length

  const outstanding = parseFloat(metrics?.totalOutstanding ?? '0')
  const totalInvoiced = parseFloat(metrics?.totalInvoiced ?? '0')
  const totalPaid = parseFloat(metrics?.totalPaid ?? '0')
  const collectionPercent =
    totalInvoiced > 0 ? Math.min(100, Math.round((totalPaid / totalInvoiced) * 100)) : 0

  const chartMonths = useMemo(() => {
    const m = monthlySummary?.months ?? []
    if (m.length <= 6) return m
    return m.slice(-6)
  }, [monthlySummary])

  const dashboardMiniChartOptions: ApexOptions = useMemo(
    () => ({
      chart: {
        type: 'area',
        toolbar: { show: false },
        fontFamily: 'inherit',
        zoom: { enabled: false },
      },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 2.5 },
      colors: [...CHART_SERIES_TWO],
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 0.85,
          opacityFrom: 0.42,
          opacityTo: 0.04,
          stops: [0, 88, 100],
        },
      },
      xaxis: { categories: chartMonths.map(m => m.monthLabel) },
      yaxis: {
        labels: { formatter: (v: number) => `${v.toLocaleString('fr-MA')}` },
      },
      tooltip: {
        y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
      },
      legend: { position: 'top' },
      grid: { borderColor: token.colorSplit, strokeDashArray: 4 },
    }),
    [token, chartMonths, currencySymbol]
  )

  const dashboardMiniSeries = useMemo(
    () => [
      { name: 'Facturé', data: chartMonths.map(m => parseFloat(m.invoiced)) },
      { name: 'Encaissé', data: chartMonths.map(m => parseFloat(m.collected)) },
    ],
    [chartMonths]
  )

  const [mergedHistoryFeed, setMergedHistoryFeed] = useState<MergedHistoryFeedItem[]>([])
  const [mergedHistoryLoading, setMergedHistoryLoading] = useState(false)

    useEffect(() => {
    let cancelled = false
    async function loadMergedHistory() {
      if (recentQuotes.length === 0 && recentInvoices.length === 0) {
        setMergedHistoryFeed([])
        return
      }
      setMergedHistoryLoading(true)
      try {
        const quoteParts = await Promise.all(
          recentQuotes.map(async q => {
            try {
              const h = await quoteApi.getQuoteHistory(q.id)
              return h.map(
                (entry): MergedHistoryFeedItem => ({
                  key: `q-${q.id}-${entry.id}`,
                  kind: 'quote',
                  entityId: q.id,
                  entityNumber: q.number,
                  clientName: q.clientName,
                  eventDate: entry.eventDate,
                  entry: {
                    id: entry.id,
                    eventDate: entry.eventDate,
                    oldStatus: entry.oldStatus ?? null,
                    newStatus: entry.newStatus ?? null,
                    comment: entry.comment ?? null,
                    createdBy: entry.createdBy ?? null,
                  },
                })
              )
            } catch {
              return []
            }
          })
        )
        const invParts = await Promise.all(
          recentInvoices.map(async inv => {
            try {
              const h = await invoiceApi.getInvoiceHistory(inv.id)
              return h.map(
                (entry): MergedHistoryFeedItem => ({
                  key: `i-${inv.id}-${entry.id}`,
                  kind: 'invoice',
                  entityId: inv.id,
                  entityNumber: inv.number,
                  clientName: inv.clientName,
                  eventDate: entry.eventDate,
                  entry: {
                    id: entry.id,
                    eventDate: entry.eventDate,
                    eventType: entry.eventType,
                    oldStatus: entry.oldStatus ?? null,
                    newStatus: entry.newStatus ?? null,
                    comment: entry.comment ?? null,
                    createdBy: entry.createdBy ?? null,
                  },
                })
              )
            } catch {
              return []
            }
          })
        )
        if (cancelled) return
        const flat = [...quoteParts.flat(), ...invParts.flat()]
        flat.sort((a, b) => Date.parse(b.eventDate) - Date.parse(a.eventDate))
        setMergedHistoryFeed(flat.slice(0, 60))
      } finally {
        if (!cancelled) setMergedHistoryLoading(false)
      }
    }
    void loadMergedHistory()
    return () => {
      cancelled = true
    }
  }, [recentQuotes, recentInvoices])

    const chartPlotHeight = 360

  const quoteColumns: ColumnsType<QuoteSummary> = [
    {
      title: 'N°',
      dataIndex: 'number',
      key: 'number',
      width: 120,
      render: (num: string) => (
        <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorText }}>
          {num}
        </Text>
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
      width: 160,
      render: (s: string) => (
        <Tag
          color={getQuoteStatusColor(s as never)}
          bordered={false}
          style={{ marginInlineEnd: 0, fontWeight: 500 }}
        >
          {getQuoteStatusLabel(s as never)}
        </Tag>
      ),
    },
    {
      title: 'Total TTC',
      dataIndex: 'totalTtc',
      key: 'totalTtc',
      width: 130,
      render: (v: string) => (
        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>{formatMoney(parseFloat(v))}</Text>
      ),
      align: 'right',
    },
  ]

  const invoiceColumns: ColumnsType<InvoiceSummary> = [
    {
      title: 'N°',
      dataIndex: 'number',
      key: 'number',
      width: 120,
      render: (num: string) => (
        <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorText }}>
          {num}
        </Text>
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
      width: 170,
      render: (s: string) => (
        <Tag
          color={getInvoiceStatusColor(s as never)}
          bordered={false}
          style={{ marginInlineEnd: 0, fontWeight: 500 }}
        >
          {getInvoiceStatusLabel(s as never)}
        </Tag>
      ),
    },
    {
      title: 'Total TTC',
      dataIndex: 'totalTtc',
      key: 'totalTtc',
      width: 130,
      render: (v: string) => (
        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>{formatMoney(parseFloat(v))}</Text>
      ),
      align: 'right',
    },
    {
      title: 'Échéance',
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: 120,
      render: (d: string | null | undefined, record: InvoiceSummary) => {
        if (!d) return <Text type="secondary">—</Text>
        const late =
          dayjs(d).isBefore(dayjs()) && record.status !== 'PAID' && record.status !== 'CANCELLED'
        return (
          <Text
            style={{
              fontVariantNumeric: 'tabular-nums',
              color: late ? token.colorError : token.colorText,
              fontWeight: late ? 500 : 400,
            }}
          >
            {formatDate(d)}
          </Text>
        )
      },
    },
  ]

  return (
    <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 16px 32px' }}>
      <Seo title="Tableau de bord" />

      <PageHero
        eyebrow="ACCUEIL"
        title="Tableau de bord"
        subtitle="Indicateurs, tendance mensuelle et dossiers récents."
        extra={
          <Space wrap>
            <Button
              type="primary"
              icon={<BarChartOutlined />}
              onClick={() => navigate('/rapports')}
            >
              Rapports
            </Button>
            <Button icon={<CustomerServiceOutlined />} onClick={() => navigate('/support')}>
              Support
            </Button>
            <Button icon={<FileAddOutlined />} onClick={() => navigate('/devis/create')}>
              Nouveau devis
            </Button>
          </Space>
        }
      />

      <Card
        size="small"
        style={{
          marginBottom: 24,
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          background: token.colorFillQuaternary,
        }}
        styles={{ body: { padding: '12px 16px' } }}
      >
        <Text type="secondary" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em' }}>
          ACCÈS RAPIDE
        </Text>
        <Flex gap={10} wrap="wrap" style={{ marginTop: 10 }}>
          <Button size="small" onClick={() => navigate('/projects')}>
            Projets
          </Button>
          <Button size="small" onClick={() => navigate('/clients')}>
            Clients
          </Button>
          <Button size="small" onClick={() => navigate('/factures')}>
            Factures
          </Button>
          <Button size="small" onClick={() => navigate('/depenses')}>
            Dépenses
          </Button>
          <Button size="small" type="link" onClick={() => navigate('/rapports')}>
            Analyses détaillées →
          </Button>
        </Flex>
      </Card>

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
          style={{ marginBottom: 20 }}
        />
      )}

      {}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} sm={6} lg={6}>
          <KpiCard
            tone="primary"
            title="Projets"
            value={projects.length}
            icon={<ProjectOutlined />}
          />
        </Col>
        <Col xs={12} sm={6} lg={6}>
          <KpiCard tone="primary" title="Clients" value={clients.length} icon={<TeamOutlined />} />
        </Col>
        <Col xs={12} sm={6} lg={6}>
          <KpiCard
            tone="primary"
            title="Devis actifs"
            value={activeQuotesCount}
            icon={<FileTextOutlined />}
          />
        </Col>
        <Col xs={12} sm={6} lg={6}>
          <KpiCard
            tone="danger"
            title="Total dépenses"
            value={formatMoneyCompact(parseFloat(expenseMetrics?.totalAmount ?? '0'))}
            icon={<MinusCircleOutlined />}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }} align="stretch">
        <Col xs={24} lg={16} xl={17} style={{ display: 'flex' }}>
          <Card
            bordered
            style={{
              width: '100%',
              flex: 1,
              borderColor: token.colorBorderSecondary,
              boxShadow: token.boxShadowTertiary,
              borderRadius: token.borderRadiusLG,
            }}
            styles={{ body: { paddingBottom: 12 } }}
            title={
              <Space size={10}>
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: token.borderRadius,
                    background: token.colorInfoBg,
                    color: token.colorInfo,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <LineChartOutlined />
                </span>
                <span>Facturé & encaissé ({CURRENT_YEAR})</span>
              </Space>
            }
            extra={
              <Space>
                <Button
                  type="text"
                  size="small"
                  icon={<ReloadOutlined />}
                  onClick={refreshDashboard}
                  aria-label="Actualiser"
                />
                <Button type="link" size="small" onClick={() => navigate('/rapports')}>
                  Rapports
                </Button>
              </Space>
            }
          >
            <Spin spinning={loadingMonthly}>
              {chartMonths.length > 0 ? (
                <ReactApexChart
                  type="area"
                  options={dashboardMiniChartOptions}
                  series={dashboardMiniSeries}
                  height={chartPlotHeight}
                />
              ) : (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={"Pas encore de données sur l'exercice"}
                />
              )}
            </Spin>
          </Card>
        </Col>

        <Col xs={24} lg={8} xl={7} style={{ display: 'flex' }}>
          <Card
            bordered
            style={{
              width: '100%',
              flex: 1,
              borderColor: token.colorBorderSecondary,
              boxShadow: token.boxShadowTertiary,
              borderRadius: token.borderRadiusLG,
            }}
            title={
              <Space size={8}>
                <BankOutlined style={{ color: token.colorPrimary }} />
                <span>Synthèse facturation</span>
              </Space>
            }
          >
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>
              Taux d&apos;encaissement (facturé → encaissé)
            </Text>
            <Progress
              percent={collectionPercent}
              strokeColor={{ '0%': token.colorSuccess, '100%': token.colorSuccess }}
              trailColor={token.colorFillSecondary}
              style={{ marginBottom: 16 }}
            />
            <Flex vertical gap={10}>
              <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
                <Text type="secondary">Total facturé</Text>
                <Text strong style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatMoneyCompact(totalInvoiced)}
                </Text>
              </Flex>
              <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
                <Text type="secondary">Encaissé</Text>
                <Text
                  strong
                  style={{ color: token.colorSuccess, fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatMoneyCompact(totalPaid)}
                </Text>
              </Flex>
              <Flex justify="space-between" align="center" wrap="wrap" gap={8}>
                <Text type="secondary">Reste dû</Text>
                <Text
                  strong
                  style={{
                    color: outstanding > 0 ? token.colorWarning : undefined,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {formatMoneyCompact(outstanding)}
                </Text>
              </Flex>
            </Flex>
            <Divider style={{ margin: '16px 0' }} />
            <Text
              type="secondary"
              style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em' }}
            >
              VOLUMES
            </Text>
            <Flex vertical gap={8} style={{ marginTop: 10 }}>
              <Button
                type="text"
                block
                style={{ height: 'auto', padding: '8px 10px', justifyContent: 'space-between' }}
                onClick={() => navigate('/factures')}
              >
                <Space>
                  <ExclamationCircleOutlined />
                  {metrics?.overdueCount ? (
                    <Text type="danger">En retard</Text>
                  ) : (
                    <Text>En retard</Text>
                  )}
                </Space>
                <Text strong>{metrics?.overdueCount ?? 0}</Text>
              </Button>
              <Flex justify="space-between" align="center" style={{ padding: '4px 10px' }}>
                <Text type="secondary">Brouillons</Text>
                <Text strong>{metrics?.draftCount ?? 0}</Text>
              </Flex>
              <Flex justify="space-between" align="center" style={{ padding: '4px 10px' }}>
                <Text type="secondary">Envoyées</Text>
                <Text strong>{metrics?.sentCount ?? 0}</Text>
              </Flex>
              <Flex justify="space-between" align="center" style={{ padding: '4px 10px' }}>
                <Text type="secondary">Payées</Text>
                <Text strong style={{ color: token.colorSuccess }}>
                  {metrics?.paidCount ?? 0}
                </Text>
              </Flex>
              {metrics?.overdueAmount && parseFloat(metrics.overdueAmount) > 0 ? (
                <Text type="danger" style={{ fontSize: 12, paddingLeft: 10 }}>
                  {formatMoney(parseFloat(metrics.overdueAmount))} en attente (retard)
                </Text>
              ) : null}
            </Flex>
          </Card>
        </Col>
      </Row>

      <Card
        bordered
        style={{
          marginBottom: 24,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
          borderRadius: token.borderRadiusLG,
        }}
        styles={{ body: { paddingTop: 8 } }}
        title={
          <Space size={10}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: token.borderRadius,
                background: token.colorPrimaryBg,
                color: token.colorPrimary,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileTextOutlined />
            </span>
            <span>Dossiers récents</span>
          </Space>
        }
      >
        <Tabs
          defaultActiveKey="devis"
          items={[
            {
              key: 'devis',
              label: (
                <span>
                  Devis{' '}
                  <Tag bordered={false} style={{ marginInlineStart: 6 }}>
                    {recentQuotes.length}
                  </Tag>
                </span>
              ),
              children: (
                <Table<QuoteSummary>
                  className="erp-dashboard-table"
                  rowKey="id"
                  size="middle"
                  loading={quotesLoading}
                  columns={quoteColumns}
                  dataSource={recentQuotes}
                  pagination={false}
                  scroll={{ x: 640 }}
                  locale={{ emptyText: 'Aucun devis' }}
                  onRow={record => ({
                    onClick: () => void navigate(`/devis/${record.id}`),
                    style: { cursor: 'pointer' },
                  })}
                />
              ),
            },
            {
              key: 'factures',
              label: (
                <span>
                  Factures{' '}
                  <Tag bordered={false} style={{ marginInlineStart: 6 }}>
                    {recentInvoices.length}
                  </Tag>
                </span>
              ),
              children: (
                <Table<InvoiceSummary>
                  className="erp-dashboard-table"
                  rowKey="id"
                  size="middle"
                  loading={invoicesLoading}
                  columns={invoiceColumns}
                  dataSource={recentInvoices}
                  pagination={false}
                  scroll={{ x: 820 }}
                  locale={{ emptyText: 'Aucune facture' }}
                  rowClassName={record =>
                    isInvoiceOverdueRow(record) ? 'invoice-row-overdue' : ''
                  }
                  onRow={record => ({
                    onClick: () => void navigate(`/factures/${record.id}`),
                    style: { cursor: 'pointer' },
                  })}
                />
              ),
            },
          ]}
          tabBarExtraContent={
            <Space>
              <Button type="link" size="small" onClick={() => navigate('/devis')}>
                Tous les devis
              </Button>
              <Button type="link" size="small" onClick={() => navigate('/factures')}>
                Toutes les factures
              </Button>
            </Space>
          }
        />
      </Card>

      <Card
        bordered
        style={{
          marginBottom: 8,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
          borderRadius: token.borderRadiusLG,
        }}
        styles={{
          body: {
            paddingTop: 8,
            paddingBottom: 12,
            minHeight: 0,
            overflow: 'hidden',
          },
        }}
        title={
          <Space size={10}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: token.borderRadius,
                background: token.colorFillTertiary,
                color: token.colorTextSecondary,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileTextOutlined />
            </span>
            <span>Fil chronologique</span>
          </Space>
        }
      >
        <Spin spinning={mergedHistoryLoading}>
          {mergedHistoryFeed.length === 0 && !mergedHistoryLoading ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={"Aucun événement d'historique"}
            />
          ) : (
            <div
              className="erp-dashboard-activity-scroll"
              style={{ maxHeight: 360, overflowY: 'auto', overflowX: 'hidden' }}
            >
              <List
                size="small"
                dataSource={mergedHistoryFeed}
                split={false}
                renderItem={row => {
                  const actionLabel =
                    row.kind === 'invoice'
                      ? getInvoiceHistoryTypeLabel(row.entry.eventType ?? '')
                      : getQuoteHistoryPresentation(row.entry, token).typeLabel
                  return (
                    <List.Item
                      style={{
                        padding: '10px 0',
                        borderBottom: `1px solid ${token.colorBorderSecondary}`,
                        cursor: 'pointer',
                      }}
                      onClick={() =>
                        void navigate(
                          row.kind === 'quote'
                            ? `/devis/${row.entityId}`
                            : `/factures/${row.entityId}`
                        )
                      }
                    >
                      <List.Item.Meta
                        title={
                          <Space size={6} wrap>
                            <Tag
                              color={row.kind === 'quote' ? 'blue' : 'green'}
                              style={{ margin: 0, fontSize: 11 }}
                            >
                              {row.kind === 'quote' ? 'Devis' : 'Facture'}
                            </Tag>
                            <Text strong style={{ fontSize: 13 }}>
                              {row.kind === 'quote' ? 'Devis' : 'Facture'} {row.entityNumber}
                            </Text>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              — {actionLabel}
                            </Text>
                          </Space>
                        }
                        description={
                          <Flex vertical gap={2}>
                            <Text type="secondary" style={{ fontSize: 11 }}>
                              {formatDate(row.eventDate)} · {row.clientName}
                            </Text>
                            {row.entry.comment ? (
                              <Text type="secondary" ellipsis style={{ fontSize: 12 }}>
                                {row.entry.comment}
                              </Text>
                            ) : null}
                          </Flex>
                        }
                      />
                    </List.Item>
                  )
                }}
              />
            </div>
          )}
        </Spin>
      </Card>

      <style>{`
        .erp-dashboard-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-dashboard-table .ant-table-tbody > tr:nth-child(even):not(.invoice-row-overdue) > td {
          background: ${token.colorFillAlter};
        }
        .erp-dashboard-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorPrimaryBg} !important;
        }
        .erp-dashboard-table .invoice-row-overdue td {
          background-color: ${token.colorErrorBg} !important;
        }
        .erp-dashboard-table .invoice-row-overdue:hover td {
          background-color: ${token.colorErrorBgHover} !important;
        }
        .erp-dashboard-table .ant-table-row {
          transition: background 0.15s ease;
        }
        .erp-dashboard-activity-scroll {
          scrollbar-width: thin;
          scrollbar-color: ${token.colorFillSecondary} transparent;
        }
        .erp-dashboard-activity-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .erp-dashboard-activity-scroll::-webkit-scrollbar-thumb {
          background: ${token.colorFillSecondary};
          border-radius: 6px;
        }
        .erp-dashboard-activity-scroll .ant-list-item:last-child {
          border-bottom: none !important;
        }
      `}</style>
    </div>
  )
}

export default DashboardPage
