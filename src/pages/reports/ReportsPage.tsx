import React, { useEffect, useState } from 'react'
import { Card, Col, Row, Statistic, Select, Table, Tag, Spin, Space, Typography } from 'antd'
import {
  BarChartOutlined,
  FundOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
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

const { Title, Text } = Typography

const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon',
  SENT: 'Envoyée',
  PARTIALLY_PAID: 'Part. payée',
  PAID: 'Payée',
  OVERDUE: 'En retard',
  CANCELLED: 'Annulée',
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#8c8c8c',
  SENT: '#1890ff',
  PARTIALLY_PAID: '#faad14',
  PAID: '#52c41a',
  OVERDUE: '#ff4d4f',
  CANCELLED: '#d9d9d9',
}

const CURRENT_YEAR = new Date().getFullYear()
const YEAR_OPTIONS = [CURRENT_YEAR, CURRENT_YEAR - 1, CURRENT_YEAR - 2].map(y => ({
  value: y,
  label: y.toString(),
}))

const ReportsPage: React.FC = () => {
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

  const areaOptions: ApexOptions = {
    chart: { type: 'area', toolbar: { show: false }, fontFamily: 'inherit' },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2 },
    colors: ['#1890ff', '#52c41a', '#ff4d4f'],
    fill: { type: 'gradient', gradient: { opacityFrom: 0.3, opacityTo: 0.05 } },
    xaxis: { categories: months.map(m => m.monthLabel) },
    yaxis: {
      labels: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
    },
    tooltip: {
      y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
    },
    legend: { position: 'top' },
    grid: { borderColor: '#f0f0f0' },
  }

  const areaSeries = [
    { name: 'Facturé', data: months.map(m => parseFloat(m.invoiced)) },
    { name: 'Encaissé', data: months.map(m => parseFloat(m.collected)) },
    { name: 'Dépenses', data: months.map(m => parseFloat(m.expenses)) },
  ]

  const statusKeys = Object.keys(statusBreakdown)
  const donutOptions: ApexOptions = {
    chart: { type: 'donut', fontFamily: 'inherit' },
    labels: statusKeys.map(k => STATUS_LABELS[k] ?? k),
    colors: statusKeys.map(k => STATUS_COLORS[k] ?? '#1890ff'),
    legend: { position: 'bottom' },
    tooltip: {
      y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
    },
    plotOptions: { pie: { donut: { size: '65%' } } },
    dataLabels: { enabled: false },
  }
  const donutSeries = statusKeys.map(k => parseFloat(statusBreakdown[k] ?? '0'))

  const top10Projects = [...projectProfitability].slice(0, 10)

  const profitBarOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'inherit' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4 } },
    dataLabels: { enabled: false },
    colors: ['#1890ff', '#ff4d4f', '#722ed1'],
    xaxis: {
      categories: top10Projects.map(p => p.projectName),
      labels: { formatter: (v: string) => `${parseFloat(v).toLocaleString('fr-MA')}` },
    },
    tooltip: {
      y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
    },
    legend: { position: 'top' },
    grid: { borderColor: '#f0f0f0' },
  }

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
        <span style={{ color: '#ff4d4f' }}>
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
          <span style={{ color: val >= 0 ? '#52c41a' : '#ff4d4f', fontWeight: 600 }}>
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

  const agingBarOptions: ApexOptions = {
    chart: { type: 'bar', toolbar: { show: false }, fontFamily: 'inherit', stacked: true },
    plotOptions: { bar: { horizontal: false, borderRadius: 4 } },
    dataLabels: { enabled: false },
    colors: ['#52c41a', '#faad14', '#fa8c16', '#ff4d4f'],
    xaxis: { categories: ['Courant', '31–60 j', '61–90 j', '> 90 j'] },
    yaxis: { labels: { formatter: (v: number) => `${v.toLocaleString('fr-MA')}` } },
    tooltip: {
      y: { formatter: (v: number) => `${v.toLocaleString('fr-MA')} ${currencySymbol}` },
    },
    legend: { show: false },
    grid: { borderColor: '#f0f0f0' },
  }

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
          <span style={{ color: '#faad14' }}>{formatMoney(val, currency, currencySymbol)}</span>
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
          <span style={{ color: '#fa8c16' }}>{formatMoney(val, currency, currencySymbol)}</span>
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
          <span style={{ color: '#ff4d4f', fontWeight: 600 }}>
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

  const tabItems = [
    {
      key: 'overview',
      label: (
        <span>
          <FundOutlined /> Vue d'ensemble
        </span>
      ),
      children: (
        <Spin spinning={loadingMonthly}>
          {}
          <Row gutter={16} style={{ marginBottom: 24 }}>
            <Col span={5}>
              <Card>
                <Statistic
                  title="Total facturé"
                  value={parseFloat(totals?.invoiced ?? '0')}
                  precision={2}
                  suffix={currencySymbol}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={5}>
              <Card>
                <Statistic
                  title="Total encaissé"
                  value={parseFloat(totals?.collected ?? '0')}
                  precision={2}
                  suffix={currencySymbol}
                  valueStyle={{ color: '#52c41a' }}
                />
              </Card>
            </Col>
            <Col span={4}>
              <Card>
                <Statistic
                  title="Taux recouvrement"
                  value={parseFloat(totals?.collectionRate ?? '0')}
                  precision={1}
                  suffix="%"
                  valueStyle={{
                    color: parseFloat(totals?.collectionRate ?? '0') >= 80 ? '#52c41a' : '#faad14',
                  }}
                />
              </Card>
            </Col>
            <Col span={5}>
              <Card>
                <Statistic
                  title="Total dépenses"
                  value={parseFloat(totals?.expenses ?? '0')}
                  precision={2}
                  suffix={currencySymbol}
                  valueStyle={{ color: '#ff4d4f' }}
                />
              </Card>
            </Col>
            <Col span={5}>
              <Card>
                <Statistic
                  title="Marge brute"
                  value={parseFloat(totals?.margin ?? '0')}
                  precision={2}
                  suffix={currencySymbol}
                  valueStyle={{
                    color: parseFloat(totals?.margin ?? '0') >= 0 ? '#722ed1' : '#ff4d4f',
                  }}
                />
              </Card>
            </Col>
          </Row>

          {}
          <Row gutter={16}>
            <Col span={16}>
              <Card title="Évolution mensuelle" style={{ marginBottom: 16 }}>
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
            <Col span={8}>
              <Card title="Répartition par statut" style={{ marginBottom: 16 }}>
                {donutSeries.length > 0 && donutSeries.some(v => v > 0) ? (
                  <ReactApexChart
                    type="donut"
                    options={donutOptions}
                    series={donutSeries}
                    height={280}
                  />
                ) : (
                  <div style={{ textAlign: 'center', padding: 40, color: 'rgba(0,0,0,.45)' }}>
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
            <Card style={{ marginBottom: 16 }} title="Top projets — Facturé vs Dépenses vs Marge">
              <ReactApexChart
                type="bar"
                options={profitBarOptions}
                series={profitBarSeries}
                height={Math.max(250, top10Projects.length * 45)}
              />
            </Card>
          )}
          <Card title="Détail rentabilité par projet">
            <Table<ProjectProfitabilityDto>
              rowKey="projectId"
              dataSource={projectProfitability}
              columns={projectColumns}
              pagination={false}
              size="small"
              scroll={{ x: 900 }}
              summary={() =>
                projectProfitability.length > 0 ? (
                  <Table.Summary.Row style={{ fontWeight: 600, background: '#fafafa' }}>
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
                      <span style={{ color: '#ff4d4f' }}>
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
          {}
          {agingTotals && (
            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={4}>
                <Card>
                  <Statistic
                    title="DSO (jours)"
                    value={parseFloat(agingReport?.dso ?? '0')}
                    precision={1}
                    valueStyle={{
                      color: parseFloat(agingReport?.dso ?? '0') > 60 ? '#ff4d4f' : '#52c41a',
                    }}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Délai moyen recouvrement
                  </Text>
                </Card>
              </Col>
              <Col span={5}>
                <Card>
                  <Statistic
                    title="Courant (< 30 j)"
                    value={parseFloat(agingTotals.current)}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card>
                  <Statistic
                    title="31–60 jours"
                    value={parseFloat(agingTotals.days31to60)}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card>
                  <Statistic
                    title="61–90 jours"
                    value={parseFloat(agingTotals.days61to90)}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{ color: '#fa8c16' }}
                  />
                </Card>
              </Col>
              <Col span={5}>
                <Card>
                  <Statistic
                    title="Plus de 90 jours"
                    value={parseFloat(agingTotals.over90)}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Card>
              </Col>
            </Row>
          )}

          {agingTotals && parseFloat(agingTotals.total) > 0 && (
            <Card title="Répartition des créances" style={{ marginBottom: 16 }}>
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
                  <Table.Summary.Row style={{ fontWeight: 600, background: '#fafafa' }}>
                    <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
                    <Table.Summary.Cell index={1} align="right">
                      {formatMoney(parseFloat(agingTotals.current), currency, currencySymbol)}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={2} align="right">
                      <span style={{ color: '#faad14' }}>
                        {formatMoney(parseFloat(agingTotals.days31to60), currency, currencySymbol)}
                      </span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={3} align="right">
                      <span style={{ color: '#fa8c16' }}>
                        {formatMoney(parseFloat(agingTotals.days61to90), currency, currencySymbol)}
                      </span>
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={4} align="right">
                      <span style={{ color: '#ff4d4f' }}>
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
    <div style={{ padding: '24px' }}>
      <div
        style={{
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Rapports & Analyses
        </Title>
        {activeTab === 'overview' && (
          <Space>
            <span style={{ color: 'rgba(0,0,0,.45)' }}>Année :</span>
            <Select
              value={selectedYear}
              options={YEAR_OPTIONS}
              onChange={setSelectedYear}
              style={{ width: 100 }}
            />
          </Space>
        )}
      </div>

      <Card
        tabList={tabItems.map(t => ({ key: t.key, label: t.label }))}
        activeTabKey={activeTab}
        onTabChange={handleTabChange}
        styles={{ body: { padding: '24px 0 0 0' } }}
      >
        <div style={{ padding: '0 24px 24px' }}>
          {tabItems.find(t => t.key === activeTab)?.children}
        </div>
      </Card>
    </div>
  )
}

export default ReportsPage
