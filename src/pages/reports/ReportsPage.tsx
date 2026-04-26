import React, { useEffect, useMemo, useState } from 'react'
import { Card, Col, Row, Statistic, Select, Table, Tag, Spin, Space, Typography, theme } from 'antd'
import {
  BarChartOutlined,
  FundOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  LineChartOutlined,
  DollarOutlined,
  RiseOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import ReactApexChart from 'react-apexcharts'
import type { ApexOptions } from 'apexcharts'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import type { ColumnsType } from 'antd/es/table'
import {
  fetchMonthlySummary,
  fetchProjectProfitability,
  fetchAgingReport,
} from '@redux/features/report'
import type { ProjectProfitabilityDto, AgingClientDto } from '@redux/features/report'
import { formatMoney } from '@/pages/invoices/utils/formatters'
import { formatMoneyCompact } from '@pages/quotes/utils/formatters'
import { PageHero, KpiCard } from '@/components/ui'
import Seo from '@/shared/layouts-components/seo/seo'
import { CHART, CHART_SERIES_THREE } from '@/theme/chartColors'

const { Text } = Typography

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  SENT: 'Envoyée',
  PARTIALLY_PAID: 'Part. payée',
  PAID: 'Payée',
  OVERDUE: 'En retard',
  CANCELLED: 'Annulée',
}

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map(y => ({
  value: y,
  label: y.toString(),
}))

const ReportsPage: React.FC = () => {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const settings = useSelector((state: RootState) => state.settings.data)
  const monthlySummary = useSelector((state: RootState) => state.reports.monthlySummary)
  const projectProfitability = useSelector(
    (state: RootState): ProjectProfitabilityDto[] => state.reports.projectProfitability
  )
  const agingReport = useSelector((state: RootState) => state.reports.agingReport)
  const loadingMonthly = useSelector((state: RootState): boolean => state.reports.loadingMonthly)
  const loadingProfitability = useSelector(
    (state: RootState): boolean => state.reports.loadingProfitability
  )
  const loadingAging = useSelector((state: RootState): boolean => state.reports.loadingAging)

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'

  const [activeTab, setActiveTab] = useState('overview')
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR)
  const [profitabilityLoaded, setProfitabilityLoaded] = useState(false)
  const [agingLoaded, setAgingLoaded] = useState(false)

  useEffect(() => {
    void dispatch(fetchMonthlySummary(selectedYear))
  }, [dispatch, selectedYear])

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    if (key === 'projects' && !profitabilityLoaded) {
      void dispatch(fetchProjectProfitability())
      setProfitabilityLoaded(true)
    }
    if (key === 'aging' && !agingLoaded) {
      void dispatch(fetchAgingReport())
      setAgingLoaded(true)
    }
  }

  const months = monthlySummary?.months ?? []
  const totals = monthlySummary?.totals
  const statusBreakdown = monthlySummary?.invoiceStatusBreakdown ?? {}

  const areaOptions: ApexOptions = useMemo(
    () => ({
      chart: { type: 'area', toolbar: { show: false }, fontFamily: 'inherit' },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 2.5 },
      colors: [CHART.invoiced, CHART.collected, CHART.expenses],
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 0.9,
          opacityFrom: 0.38,
          opacityTo: 0.04,
          stops: [0, 90, 100],
        },
      },
      xaxis: { categories: months.map(m => m.monthLabel) },
      yaxis: {
        labels: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
      },
      tooltip: {
        y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
      },
      legend: { position: 'top' },
      grid: { borderColor: token.colorSplit, strokeDashArray: 4 },
    }),
    [token, months, currencySymbol]
  )

  const areaSeries = [
    { name: 'Facturé', data: months.map(m => parseFloat(m.invoiced)) },
    { name: 'Encaissé', data: months.map(m => parseFloat(m.collected)) },
    { name: 'Dépenses', data: months.map(m => parseFloat(m.expenses)) },
  ]

  const statusKeys = Object.keys(statusBreakdown)
  const donutOptions: ApexOptions = useMemo(
    () => ({
      chart: { type: 'donut', fontFamily: 'inherit' },
      labels: statusKeys.map(k => STATUS_LABELS[k] ?? k),
      colors: statusKeys.map(k => {
        const map: Record<string, string> = {
          DRAFT: token.colorTextTertiary,
          SENT: token.colorInfo,
          PARTIALLY_PAID: token.colorWarning,
          PAID: token.colorSuccess,
          OVERDUE: token.colorError,
          CANCELLED: token.colorBorder,
        }
        return map[k] ?? token.colorPrimary
      }),
      legend: { position: 'bottom' },
      tooltip: {
        y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
      },
      plotOptions: { pie: { donut: { size: '65%' } } },
      dataLabels: { enabled: false },
    }),
    [token, statusKeys, currencySymbol]
  )
  const donutSeries = statusKeys.map(k => parseFloat(statusBreakdown[k] ?? '0'))

  const top10Projects = [...projectProfitability].slice(0, 10)

  const profitBarOptions: ApexOptions = useMemo(
    () => ({
      chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'inherit' },
      plotOptions: {
        bar: {
          horizontal: true,
          borderRadius: 6,
          columnWidth: '72%',
          dataLabels: { position: 'top' },
        },
      },
      dataLabels: { enabled: false },
      colors: [...CHART_SERIES_THREE],
      xaxis: {
        categories: top10Projects.map(p => p.projectName),
        labels: { formatter: (v: string) => `${parseFloat(v).toLocaleString('fr-MA')}` },
      },
      tooltip: {
        y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
      },
      legend: { position: 'top' },
      grid: { borderColor: token.colorSplit, strokeDashArray: 4 },
    }),
    [token, top10Projects, currencySymbol]
  )

  const profitBarSeries = [
    { name: 'Facturé', data: top10Projects.map(p => parseFloat(p.invoiced)) },
    { name: 'Dépenses', data: top10Projects.map(p => parseFloat(p.expenses)) },
    { name: 'Marge', data: top10Projects.map(p => parseFloat(p.margin)) },
  ]

  const projectColumns: ColumnsType<ProjectProfitabilityDto> = [
    { title: 'Projet', dataIndex: 'projectName', key: 'projectName', ellipsis: true },
    {
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      render: (v: string | null) => v ?? '—',
    },
    {
      title: 'Facturé',
      dataIndex: 'invoiced',
      key: 'invoiced',
      align: 'right',
      render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
    },
    {
      title: 'Encaissé',
      dataIndex: 'collected',
      key: 'collected',
      align: 'right',
      render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
    },
    {
      title: 'Dépenses',
      dataIndex: 'expenses',
      key: 'expenses',
      align: 'right',
      render: (v: string) => (
        <span style={{ color: token.colorError }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </span>
      ),
    },
    {
      title: 'Marge',
      dataIndex: 'margin',
      key: 'margin',
      align: 'right',
      render: (v: string) => {
        const val = parseFloat(v)
        return (
          <span
            style={{
              color: val >= 0 ? token.colorSuccess : token.colorError,
              fontWeight: 600,
            }}
          >
            {val >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}{' '}
            {formatMoney(val, currency, currencySymbol)}
          </span>
        )
      },
    },
    {
      title: 'Marge %',
      dataIndex: 'marginPercent',
      key: 'marginPercent',
      align: 'right',
      render: (v: string) => {
        const val = parseFloat(v)
        return (
          <Tag color={val >= 20 ? 'green' : val >= 0 ? 'orange' : 'red'}>{val.toFixed(1)}%</Tag>
        )
      },
    },
  ]

  const agingTotals = agingReport?.totals
  const agingClients = agingReport?.clients ?? []

  const agingBarOptions: ApexOptions = useMemo(
    () => ({
      chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'inherit', stacked: true },
      plotOptions: { bar: { horizontal: false, borderRadius: 4 } },
      dataLabels: { enabled: false },
      colors: [token.colorSuccess, token.colorWarning, token.colorWarning, token.colorError],
      xaxis: { categories: ['Courant', '31–60 j', '61–90 j', '> 90 j'] },
      yaxis: { labels: { formatter: (v: number) => `${v.toLocaleString('fr-MA')}` } },
      tooltip: {
        y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
      },
      legend: { show: false },
      grid: { borderColor: token.colorSplit },
    }),
    [token, currencySymbol]
  )

  const agingBarSeries = agingTotals
    ? [
        { name: 'Courant', data: [parseFloat(agingTotals.current), 0, 0, 0] },
        { name: '31–60 j', data: [0, parseFloat(agingTotals.days31to60), 0, 0] },
        { name: '61–90 j', data: [0, 0, parseFloat(agingTotals.days61to90), 0] },
        { name: '> 90 j', data: [0, 0, 0, parseFloat(agingTotals.over90)] },
      ]
    : []

  const agingColumns: ColumnsType<AgingClientDto> = [
    { title: 'Client', dataIndex: 'clientName', key: 'clientName', ellipsis: true },
    {
      title: 'Courant',
      dataIndex: 'current',
      key: 'current',
      align: 'right',
      render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
    },
    {
      title: '31–60 j',
      dataIndex: 'days31to60',
      key: 'days31to60',
      align: 'right',
      render: (v: string) => {
        const val = parseFloat(v)
        return val > 0 ? (
          <span style={{ color: token.colorWarning }}>
            {formatMoney(val, currency, currencySymbol)}
          </span>
        ) : (
          '—'
        )
      },
    },
    {
      title: '61–90 j',
      dataIndex: 'days61to90',
      key: 'days61to90',
      align: 'right',
      render: (v: string) => {
        const val = parseFloat(v)
        return val > 0 ? (
          <span style={{ color: token.colorWarning }}>
            {formatMoney(val, currency, currencySymbol)}
          </span>
        ) : (
          '—'
        )
      },
    },
    {
      title: '> 90 j',
      dataIndex: 'over90',
      key: 'over90',
      align: 'right',
      render: (v: string) => {
        const val = parseFloat(v)
        return val > 0 ? (
          <span style={{ color: token.colorError, fontWeight: 600 }}>
            {formatMoney(val, currency, currencySymbol)}
          </span>
        ) : (
          '—'
        )
      },
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      render: (v: string) => (
        <strong>{formatMoney(parseFloat(v), currency, currencySymbol)}</strong>
      ),
    },
    {
      title: 'Factures',
      dataIndex: 'invoiceCount',
      key: 'invoiceCount',
      align: 'center',
    },
  ]

  const collectionRate = parseFloat(totals?.collectionRate ?? '0')
  const marginVal = parseFloat(totals?.margin ?? '0')

  const tabItems = [
    {
      key: 'overview',
      label: (
        <span>
          <FundOutlined /> Vue d&apos;ensemble
        </span>
      ),
      children: (
        <Spin spinning={loadingMonthly}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
              gap: 16,
              marginBottom: 24,
            }}
          >
            <KpiCard
              valueSize="large"
              tone="primary"
              title="Total facturé"
              value={formatMoneyCompact(parseFloat(totals?.invoiced ?? '0'), currencySymbol)}
              icon={<FundOutlined />}
            />
            <KpiCard
              valueSize="large"
              tone="success"
              title="Total encaissé"
              value={formatMoneyCompact(parseFloat(totals?.collected ?? '0'), currencySymbol)}
              icon={<DollarOutlined />}
            />
            <KpiCard
              valueSize="large"
              tone={collectionRate >= 80 ? 'success' : 'warning'}
              title="Taux recouvrement"
              value={`${collectionRate.toFixed(1)} %`}
              icon={<LineChartOutlined />}
            />
            <KpiCard
              valueSize="large"
              tone="danger"
              title="Total dépenses"
              value={formatMoneyCompact(parseFloat(totals?.expenses ?? '0'), currencySymbol)}
              icon={<BarChartOutlined />}
            />
            <KpiCard
              valueSize="large"
              tone={marginVal >= 0 ? 'primary' : 'danger'}
              title="Marge brute"
              value={formatMoneyCompact(marginVal, currencySymbol)}
              icon={<RiseOutlined />}
            />
          </div>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={16}>
              <Card
                title="Évolution mensuelle"
                style={{
                  marginBottom: 16,
                  borderRadius: token.borderRadiusLG,
                  borderColor: token.colorBorderSecondary,
                  boxShadow: token.boxShadowTertiary,
                }}
              >
                {months.length > 0 && (
                  <ReactApexChart
                    type="area"
                    options={areaOptions}
                    series={areaSeries}
                    height={280}
                  />
                )}
              </Card>
            </Col>
            <Col xs={24} xl={8}>
              <Card
                title="Répartition par statut"
                style={{
                  marginBottom: 16,
                  borderRadius: token.borderRadiusLG,
                  borderColor: token.colorBorderSecondary,
                  boxShadow: token.boxShadowTertiary,
                }}
              >
                {donutSeries.length > 0 && donutSeries.some(v => v > 0) ? (
                  <ReactApexChart
                    type="donut"
                    options={donutOptions}
                    series={donutSeries}
                    height={280}
                  />
                ) : (
                  <div
                    style={{ textAlign: 'center', padding: 40, color: token.colorTextSecondary }}
                  >
                    Aucune donnée
                  </div>
                )}
              </Card>
            </Col>
          </Row>
        </Spin>
      ),
    },
    {
      key: 'projects',
      label: (
        <span>
          <BarChartOutlined /> Rentabilité projets
        </span>
      ),
      children: (
        <Spin spinning={loadingProfitability}>
          {top10Projects.length > 0 && (
            <Card
              style={{
                marginBottom: 16,
                borderRadius: token.borderRadiusLG,
                borderColor: token.colorBorderSecondary,
                boxShadow: token.boxShadowTertiary,
              }}
              title="Top projets — Facturé vs Dépenses vs Marge"
            >
              <ReactApexChart
                type="bar"
                options={profitBarOptions}
                series={profitBarSeries}
                height={Math.max(250, top10Projects.length * 45)}
              />
            </Card>
          )}
          <Card
            title="Détail rentabilité par projet"
            style={{
              borderRadius: token.borderRadiusLG,
              borderColor: token.colorBorderSecondary,
              boxShadow: token.boxShadowTertiary,
            }}
          >
            <Table<ProjectProfitabilityDto>
              rowKey="projectId"
              dataSource={projectProfitability}
              columns={projectColumns}
              pagination={false}
              size="small"
              scroll={{ x: 900 }}
              summary={() =>
                projectProfitability.length > 0 ? (
                  <Table.Summary.Row style={{ fontWeight: 600, background: token.colorFillAlter }}>
                    <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={1} />
                    <Table.Summary.Cell index={2} align="right">
                      {formatMoney(
                        projectProfitability.reduce((acc, p) => acc + parseFloat(p.invoiced), 0),
                        currency,
                        currencySymbol
                      )}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">
                      {formatMoney(
                        projectProfitability.reduce((acc, p) => acc + parseFloat(p.collected), 0),
                        currency,
                        currencySymbol
                      )}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      <span style={{ color: token.colorError }}>
                        {formatMoney(
                          projectProfitability.reduce((acc, p) => acc + parseFloat(p.expenses), 0),
                          currency,
                          currencySymbol
                        )}
                      </span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} align="right">
                      {formatMoney(
                        projectProfitability.reduce((acc, p) => acc + parseFloat(p.margin), 0),
                        currency,
                        currencySymbol
                      )}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6} />
                  </Table.Summary.Row>
                ) : null
              }
            />
          </Card>
        </Spin>
      ),
    },
    {
      key: 'aging',
      label: (
        <span>
          <ClockCircleOutlined /> Balance âgée
        </span>
      ),
      children: (
        <Spin spinning={loadingAging}>
          {agingTotals && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))',
                gap: 16,
                marginBottom: 24,
              }}
            >
              <Card
                style={{
                  borderRadius: token.borderRadiusLG,
                  borderColor: token.colorBorderSecondary,
                  boxShadow: token.boxShadowTertiary,
                }}
                styles={{ body: { padding: 18 } }}
              >
                <Statistic
                  title="DSO (jours)"
                  value={parseFloat(agingReport?.dso ?? '0')}
                  precision={1}
                  valueStyle={{
                    fontSize: 28,
                    color:
                      parseFloat(agingReport?.dso ?? '0') > 60
                        ? token.colorError
                        : token.colorSuccess,
                  }}
                />
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Délai moyen recouvrement
                </Text>
              </Card>
              <KpiCard
                valueSize="large"
                tone="success"
                title="Courant (< 30 j)"
                value={formatMoneyCompact(parseFloat(agingTotals.current), currencySymbol)}
                icon={<ClockCircleOutlined />}
              />
              <KpiCard
                valueSize="large"
                tone="warning"
                title="31–60 jours"
                value={formatMoneyCompact(parseFloat(agingTotals.days31to60), currencySymbol)}
                icon={<ClockCircleOutlined />}
              />
              <KpiCard
                valueSize="large"
                tone="warning"
                title="61–90 jours"
                value={formatMoneyCompact(parseFloat(agingTotals.days61to90), currencySymbol)}
                icon={<ClockCircleOutlined />}
              />
              <KpiCard
                valueSize="large"
                tone="danger"
                title="Plus de 90 jours"
                value={formatMoneyCompact(parseFloat(agingTotals.over90), currencySymbol)}
                icon={<ClockCircleOutlined />}
              />
            </div>
          )}

          {agingTotals && parseFloat(agingTotals.total) > 0 && (
            <Card
              title="Répartition des créances"
              style={{
                marginBottom: 16,
                borderRadius: token.borderRadiusLG,
                borderColor: token.colorBorderSecondary,
                boxShadow: token.boxShadowTertiary,
              }}
            >
              <ReactApexChart
                type="bar"
                options={agingBarOptions}
                series={agingBarSeries}
                height={220}
              />
            </Card>
          )}

          <Card
            title="Détail par client"
            extra={agingReport ? <Text type="secondary">Au {agingReport.asOf}</Text> : null}
            style={{
              borderRadius: token.borderRadiusLG,
              borderColor: token.colorBorderSecondary,
              boxShadow: token.boxShadowTertiary,
            }}
          >
            <Table<AgingClientDto>
              rowKey="clientId"
              dataSource={agingClients}
              columns={agingColumns}
              pagination={false}
              size="small"
              scroll={{ x: 800 }}
              summary={() =>
                agingTotals && agingClients.length > 0 ? (
                  <Table.Summary.Row style={{ fontWeight: 600, background: token.colorFillAlter }}>
                    <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right">
                      {formatMoney(parseFloat(agingTotals.current), currency, currencySymbol)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      <span style={{ color: token.colorWarning }}>
                        {formatMoney(parseFloat(agingTotals.days31to60), currency, currencySymbol)}
                      </span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">
                      <span style={{ color: token.colorWarning }}>
                        {formatMoney(parseFloat(agingTotals.days61to90), currency, currencySymbol)}
                      </span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      <span style={{ color: token.colorError }}>
                        {formatMoney(parseFloat(agingTotals.over90), currency, currencySymbol)}
                      </span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={5} align="right">
                      {formatMoney(parseFloat(agingTotals.total), currency, currencySymbol)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={6} />
                  </Table.Summary.Row>
                ) : null
              }
            />
          </Card>
        </Spin>
      ),
    },
  ]

  return (
    <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 16px 40px' }}>
      <Seo title="Rapports" />
      <PageHero
        eyebrow="ANALYSE & PILOTAGE"
        title="Rapports & analyses"
        subtitle="Facturation, rentabilité projets et balance âgée — alignés sur votre thème et votre devise."
        extra={
          activeTab === 'overview' ? (
            <Space align="center">
              <Text type="secondary">Exercice</Text>
              <Select
                value={selectedYear}
                options={YEAR_OPTIONS}
                onChange={setSelectedYear}
                style={{ minWidth: 100 }}
              />
            </Space>
          ) : null
        }
      />

      <Card
        tabList={tabItems.map(t => ({ key: t.key, label: t.label }))}
        activeTabKey={activeTab}
        onTabChange={handleTabChange}
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowSecondary,
        }}
        styles={{ body: { padding: '16px 0 0 0' } }}
      >
        <div style={{ padding: '0 20px 24px' }}>
          {tabItems.find(t => t.key === activeTab)?.children}
        </div>
      </Card>
    </div>
  )
}

export default ReportsPage
