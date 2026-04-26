import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Tooltip,
  Row,
  Col,
  Badge,
  DatePicker,
  Progress,
  theme,
  Typography,
} from 'antd'
import type { ResizeCallbackData } from 'react-resizable'
import {
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { ResizableTableTitle } from '@shared/@spk-reusable-components/general-reusable/reusable-table-components'
import {
  fetchInvoices,
  fetchInvoiceMetrics,
  getInvoiceStatusLabel,
  getInvoiceStatusColor,
  getInvoiceTypeLabel,
  getInvoiceTypeColor,
  setFilters,
  clearFilters,
  type InvoiceSummary,
  type InvoiceFilters,
} from '@redux/features/invoice'
import { formatMoney } from './utils/formatters'
import { KpiCard, PageHero } from '@/components/ui'
import Seo from '@/shared/layouts-components/seo/seo'

const { Search } = Input
const { Text } = Typography
const { RangePicker } = DatePicker

const InvoiceListPage: React.FC = () => {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const invoiceState = useSelector((state: RootState) => state.invoices)
  const settings = useSelector((state: RootState) => state.settings.data)
  const invoiceList = invoiceState.items || []
  const loading = invoiceState.loading
  const totalElements = invoiceState.pagination?.total || 0
  const currentPage = invoiceState.pagination?.page ?? 0
  const metrics = invoiceState.metrics

  const currency = settings?.tax?.currency ?? 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol ?? 'DH'

  const [showFilters, setShowFilters] = useState(false)
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    number: 130,
    client: 160,
    subject: 260,
    type: 130,
    status: 150,
    totalTtc: 130,
    paidAmount: 130,
    remaining: 130,
    dueDate: 120,
    actions: 80,
  })

  useEffect(() => {
    void dispatch(fetchInvoices({ filters: invoiceState.filters, page: currentPage, limit: 20 }))
    void dispatch(fetchInvoiceMetrics())
  }, [])

  const handleSearch = (value: string) => {
    const newFilters: InvoiceFilters = { ...invoiceState.filters, search: value || undefined }
    dispatch(setFilters(newFilters))
    void dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleStatusFilter = (value: string | undefined) => {
    const newFilters: InvoiceFilters = {
      ...invoiceState.filters,
      status: value as InvoiceFilters['status'],
    }
    dispatch(setFilters(newFilters))
    void dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleTypeFilter = (value: string | undefined) => {
    const newFilters: InvoiceFilters = {
      ...invoiceState.filters,
      invoiceType: value as InvoiceFilters['invoiceType'],
    }
    dispatch(setFilters(newFilters))
    void dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleDateRangeFilter = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    const newFilters: InvoiceFilters = {
      ...invoiceState.filters,
      startDate: dates?.[0]?.format('YYYY-MM-DD') ?? undefined,
      endDate: dates?.[1]?.format('YYYY-MM-DD') ?? undefined,
    }
    dispatch(setFilters(newFilters))
    void dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleClearFilters = () => {
    dispatch(clearFilters())
    void dispatch(fetchInvoices({ filters: {}, page: 0 }))
  }

  const hasActiveFilters =
    !!invoiceState.filters.search ||
    !!invoiceState.filters.status ||
    !!invoiceState.filters.invoiceType ||
    !!invoiceState.filters.startDate ||
    !!invoiceState.filters.overdueOnly

  const handleRefresh = () => {
    void dispatch(fetchInvoices({ filters: invoiceState.filters, page: currentPage }))
    void dispatch(fetchInvoiceMetrics())
  }

  const handlePageChange = (page: number) => {
    void dispatch(fetchInvoices({ filters: invoiceState.filters, page: page - 1, limit: 20 }))
  }

  const handleResize =
    (key: string) =>
    (_: React.SyntheticEvent, { size }: ResizeCallbackData) => {
      setColumnWidths(prev => ({ ...prev, [key]: size.width }))
    }

  const isOverdueRow = (record: InvoiceSummary) =>
    record.status === 'OVERDUE' ||
    (record.dueDate &&
      dayjs(record.dueDate).isBefore(dayjs()) &&
      record.status !== 'PAID' &&
      record.status !== 'CANCELLED')

  const totalInvoiced = metrics ? parseFloat(metrics.totalInvoiced) : 0
  const totalPaid = metrics ? parseFloat(metrics.totalPaid) : 0
  const paidPercent = totalInvoiced > 0 ? Math.round((totalPaid / totalInvoiced) * 100) : 0

  const columns: ColumnsType<InvoiceSummary> = [
    {
      title: (
        <ResizableTableTitle width={columnWidths.number} onResize={handleResize('number')}>
          N° Facture
        </ResizableTableTitle>
      ),
      dataIndex: 'number',
      key: 'number',
      width: columnWidths.number,
      render: (text: string) => (
        <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorPrimary }}>
          {text}
        </Text>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.client} onResize={handleResize('client')}>
          Client
        </ResizableTableTitle>
      ),
      dataIndex: 'clientName',
      key: 'clientName',
      width: columnWidths.client,
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.subject} onResize={handleResize('subject')}>
          Objet
        </ResizableTableTitle>
      ),
      dataIndex: 'subject',
      key: 'subject',
      width: columnWidths.subject,
      ellipsis: true,
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.type} onResize={handleResize('type')}>
          Type
        </ResizableTableTitle>
      ),
      dataIndex: 'invoiceType',
      key: 'invoiceType',
      width: columnWidths.type,
      render: (type: InvoiceSummary['invoiceType']) => (
        <Tag
          color={getInvoiceTypeColor(type)}
          bordered={false}
          style={{ marginInlineEnd: 0, fontWeight: 500 }}
        >
          {getInvoiceTypeLabel(type)}
        </Tag>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.status} onResize={handleResize('status')}>
          Statut
        </ResizableTableTitle>
      ),
      dataIndex: 'status',
      key: 'status',
      width: columnWidths.status,
      render: (status: InvoiceSummary['status'], record: InvoiceSummary) => (
        <Space size={6} align="center">
          <Tag
            color={getInvoiceStatusColor(status)}
            bordered={false}
            style={{ marginInlineEnd: 0, fontWeight: 500 }}
          >
            {getInvoiceStatusLabel(status)}
          </Tag>
          {isOverdueRow(record) && status !== 'OVERDUE' && (
            <Tooltip title="Échéance dépassée">
              <WarningOutlined style={{ color: token.colorError }} aria-hidden />
            </Tooltip>
          )}
        </Space>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.totalTtc} onResize={handleResize('totalTtc')}>
          Total TTC
        </ResizableTableTitle>
      ),
      dataIndex: 'totalTtc',
      key: 'totalTtc',
      width: columnWidths.totalTtc,
      align: 'right',
      render: (v: string) => (
        <Text style={{ fontVariantNumeric: 'tabular-nums', color: token.colorText }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </Text>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.paidAmount} onResize={handleResize('paidAmount')}>
          Payé
        </ResizableTableTitle>
      ),
      dataIndex: 'paidAmount',
      key: 'paidAmount',
      width: columnWidths.paidAmount,
      align: 'right',
      render: (v: string) => (
        <Text
          style={{
            fontVariantNumeric: 'tabular-nums',
            color: token.colorSuccess,
            fontWeight: 500,
          }}
        >
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </Text>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.remaining} onResize={handleResize('remaining')}>
          Solde restant
        </ResizableTableTitle>
      ),
      dataIndex: 'remainingAmount',
      key: 'remainingAmount',
      width: columnWidths.remaining,
      align: 'right',
      render: (v: string, record: InvoiceSummary) => {
        const amount = parseFloat(v)
        const showOutstanding = amount > 0 && record.status !== 'CANCELLED'
        return (
          <Text
            style={{
              fontVariantNumeric: 'tabular-nums',
              color: showOutstanding ? token.colorWarning : token.colorTextSecondary,
              fontWeight: showOutstanding ? 500 : 400,
            }}
          >
            {formatMoney(amount, currency, currencySymbol)}
          </Text>
        )
      },
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.dueDate} onResize={handleResize('dueDate')}>
          Échéance
        </ResizableTableTitle>
      ),
      dataIndex: 'dueDate',
      key: 'dueDate',
      width: columnWidths.dueDate,
      render: (date: string | null, record: InvoiceSummary) => {
        if (!date) return <Text type="secondary">—</Text>
        const isLate =
          dayjs(date).isBefore(dayjs()) && record.status !== 'PAID' && record.status !== 'CANCELLED'
        return (
          <Text
            style={{
              fontVariantNumeric: 'tabular-nums',
              color: isLate ? token.colorError : token.colorText,
              fontWeight: isLate ? 500 : 400,
            }}
          >
            {isLate && (
              <WarningOutlined style={{ marginRight: 4, color: token.colorError }} aria-hidden />
            )}
            {dayjs(date).format('DD/MM/YYYY')}
          </Text>
        )
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: columnWidths.actions,
      fixed: 'right',
      render: (_: unknown, record: InvoiceSummary) => (
        <Tooltip title="Voir">
          <Button
            type="text"
            icon={<EyeOutlined />}
            style={{ color: token.colorIcon }}
            onClick={e => {
              e.stopPropagation()
              void navigate(`/factures/${record.id}`)
            }}
          />
        </Tooltip>
      ),
    },
  ]

  return (
    <div className="erp-page-shell">
      <Seo title="Factures" />
      <PageHero
        eyebrow="COMMERCIAL"
        title="Factures"
        subtitle="Indicateurs globaux, filtres et liste — même esprit que les devis."
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="primary"
            title="Total facturé"
            value={formatMoney(totalInvoiced, currency, currencySymbol)}
            icon={<FileTextOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="success"
            title="Total encaissé"
            value={formatMoney(totalPaid, currency, currencySymbol)}
            icon={<CheckCircleOutlined />}
            footnote={
              <Progress
                percent={paidPercent}
                size="small"
                strokeColor={{ '0%': token.colorSuccess, '100%': token.colorSuccess }}
              />
            }
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="warning"
            title="Reste dû (impayé)"
            value={
              metrics
                ? formatMoney(parseFloat(metrics.totalOutstanding), currency, currencySymbol)
                : '—'
            }
            icon={<ClockCircleOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone={(metrics?.overdueCount ?? 0) > 0 ? 'danger' : 'success'}
            title="Factures en retard"
            value={metrics?.overdueCount ?? 0}
            icon={<WarningOutlined />}
            footnote={
              (metrics?.overdueCount ?? 0) > 0 ? (
                <Text type="secondary" style={{ fontSize: 12 }}>
                  facture{(metrics?.overdueCount ?? 0) !== 1 ? 's' : ''} à traiter
                </Text>
              ) : undefined
            }
          />
        </Col>
      </Row>

      {/* Table Card */}
      <Card
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
        }}
        title={
          <Space>
            <span style={{ fontWeight: 600, fontSize: 16 }}>Liste des factures</span>
            <Badge count={totalElements} showZero color={token.colorPrimary} />
          </Space>
        }
        extra={
          <Space wrap className="erp-list-toolbar">
            <Tooltip title={showFilters ? 'Masquer les filtres' : 'Afficher les filtres'}>
              <Button
                size="large"
                variant="outlined"
                icon={<FilterOutlined />}
                onClick={() => setShowFilters(v => !v)}
                type={showFilters || hasActiveFilters ? 'primary' : 'default'}
              >
                Filtres {hasActiveFilters && '•'}
              </Button>
            </Tooltip>
            <Button
              variant="outlined"
              size="large"
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
            >
              Actualiser
            </Button>
          </Space>
        }
      >
        {showFilters && (
          <Card
            size="small"
            style={{
              marginBottom: 16,
              background: token.colorFillAlter,
              borderRadius: token.borderRadiusLG,
            }}
          >
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} sm={12} lg={8}>
                <Search
                  size="large"
                  className="erp-list-search erp-app-search"
                  placeholder="Numéro, objet, client…"
                  allowClear
                  value={invoiceState.filters.search ?? ''}
                  onChange={e =>
                    dispatch(
                      setFilters({
                        ...invoiceState.filters,
                        search: e.target.value || undefined,
                      })
                    )
                  }
                  onSearch={handleSearch}
                  enterButton={
                    <Button
                      variant="outlined"
                      color="primary"
                      size="large"
                      icon={<SearchOutlined />}
                    >
                      Rechercher
                    </Button>
                  }
                />
              </Col>
              <Col xs={12} sm={6} lg={4}>
                <Select
                  size="large"
                  placeholder="Statut"
                  allowClear
                  style={{ width: '100%' }}
                  onChange={handleStatusFilter}
                  value={invoiceState.filters.status}
                  options={[
                    { value: 'DRAFT', label: 'Brouillon' },
                    { value: 'SENT', label: 'Envoyée' },
                    { value: 'PARTIALLY_PAID', label: 'Part. payée' },
                    { value: 'PAID', label: 'Payée' },
                    { value: 'OVERDUE', label: 'En retard' },
                    { value: 'CANCELLED', label: 'Annulée' },
                  ]}
                />
              </Col>
              <Col xs={12} sm={6} lg={4}>
                <Select
                  size="large"
                  placeholder="Type"
                  allowClear
                  style={{ width: '100%' }}
                  onChange={handleTypeFilter}
                  value={invoiceState.filters.invoiceType}
                  options={[
                    { value: 'STANDARD', label: 'Standard' },
                    { value: 'PARENT', label: 'Globale' },
                    { value: 'PARTIAL', label: 'Acompte' },
                  ]}
                />
              </Col>
              <Col xs={24} sm={12} lg={6}>
                <RangePicker
                  size="large"
                  format="DD/MM/YYYY"
                  placeholder={['Date début', 'Date fin']}
                  style={{ width: '100%' }}
                  value={
                    invoiceState.filters.startDate && invoiceState.filters.endDate
                      ? [dayjs(invoiceState.filters.startDate), dayjs(invoiceState.filters.endDate)]
                      : null
                  }
                  onChange={handleDateRangeFilter}
                />
              </Col>
              {hasActiveFilters && (
                <Col>
                  <Button size="large" onClick={handleClearFilters}>
                    Réinitialiser
                  </Button>
                </Col>
              )}
            </Row>
          </Card>
        )}

        <Table
          className="erp-invoice-list-table"
          rowKey="id"
          dataSource={invoiceList}
          columns={columns}
          loading={loading}
          scroll={{ x: 1400 }}
          size="middle"
          components={{ header: { cell: ResizableTableTitle } }}
          rowClassName={record => (isOverdueRow(record) ? 'invoice-row-overdue' : '')}
          pagination={{
            current: currentPage + 1,
            pageSize: 20,
            total: totalElements,
            showSizeChanger: false,
            showTotal: total => `${total} facture${total !== 1 ? 's' : ''}`,
            onChange: handlePageChange,
          }}
          onRow={record => ({
            onClick: () => void navigate(`/factures/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>

      <style>{`
        .erp-invoice-list-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-invoice-list-table .ant-table-tbody > tr:nth-child(even):not(.invoice-row-overdue) > td {
          background: ${token.colorFillAlter};
        }
        .erp-invoice-list-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorPrimaryBg} !important;
        }
        .invoice-row-overdue td {
          background-color: ${token.colorErrorBg} !important;
        }
        .invoice-row-overdue:hover td {
          background-color: ${token.colorErrorBgHover} !important;
        }
        .erp-invoice-list-table .ant-table-row {
          transition: background 0.15s ease;
        }
      `}</style>
    </div>
  )
}

export default InvoiceListPage
