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
  Statistic,
  Badge,
} from 'antd'
import type { ResizeCallbackData } from 'react-resizable'
import {
  EyeOutlined,
  FilterOutlined,
  ReloadOutlined,
  DollarOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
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
  type InvoiceSummary,
  type InvoiceFilters,
} from '@redux/features/invoice'
import { formatMoney } from './utils/formatters'

const { Search } = Input

const InvoiceListPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const invoiceState = useSelector((state: RootState) => state.invoices)
  const settings = useSelector((state: RootState) => state.settings.data)
  const invoiceList = invoiceState.items || []
  const loading = invoiceState.loading
  const totalElements = invoiceState.pagination?.total || 0
  const currentPage = invoiceState.pagination?.page ?? 0
  const metrics = invoiceState.metrics

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'

  const [showFilters, setShowFilters] = useState(false)
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    number: 120,
    client: 150,
    subject: 250,
    type: 130,
    status: 150,
    totalTtc: 130,
    paidAmount: 130,
    remaining: 130,
    dueDate: 110,
    actions: 80,
  })

  useEffect(() => {
    dispatch(fetchInvoices({ filters: invoiceState.filters, page: currentPage, limit: 20 }))
    dispatch(fetchInvoiceMetrics())
  }, [])

  const handleSearch = (value: string) => {
    const newFilters: InvoiceFilters = { ...invoiceState.filters, search: value || undefined }
    dispatch(setFilters(newFilters))
    dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleStatusFilter = (value: string | undefined) => {
    const newFilters: InvoiceFilters = { ...invoiceState.filters, status: value as InvoiceFilters['status'] }
    dispatch(setFilters(newFilters))
    dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleTypeFilter = (value: string | undefined) => {
    const newFilters: InvoiceFilters = { ...invoiceState.filters, invoiceType: value as InvoiceFilters['invoiceType'] }
    dispatch(setFilters(newFilters))
    dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleOverdueToggle = () => {
    const newFilters: InvoiceFilters = {
      ...invoiceState.filters,
      overdueOnly: !invoiceState.filters.overdueOnly || undefined,
    }
    dispatch(setFilters(newFilters))
    dispatch(fetchInvoices({ filters: newFilters, page: 0 }))
  }

  const handleRefresh = () => {
    dispatch(fetchInvoices({ filters: invoiceState.filters, page: currentPage }))
    dispatch(fetchInvoiceMetrics())
  }

  const handlePageChange = (page: number) => {
    dispatch(fetchInvoices({ filters: invoiceState.filters, page: page - 1, limit: 20 }))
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
      render: (text: string) => <strong>{text}</strong>,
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
        <Tag color={getInvoiceTypeColor(type)}>{getInvoiceTypeLabel(type)}</Tag>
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
        <Space>
          <Tag color={getInvoiceStatusColor(status)}>{getInvoiceStatusLabel(status)}</Tag>
          {isOverdueRow(record) && status !== 'OVERDUE' && (
            <Tooltip title="Échéance dépassée">
              <WarningOutlined style={{ color: '#ff4d4f' }} />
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
      render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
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
        <span style={{ color: '#52c41a' }}>{formatMoney(parseFloat(v), currency, currencySymbol)}</span>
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
        return (
          <span style={{ color: amount > 0 && record.status !== 'CANCELLED' ? '#faad14' : 'inherit' }}>
            {formatMoney(amount, currency, currencySymbol)}
          </span>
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
        if (!date) return '—'
        const isLate =
          dayjs(date).isBefore(dayjs()) &&
          record.status !== 'PAID' &&
          record.status !== 'CANCELLED'
        return (
          <span style={{ color: isLate ? '#ff4d4f' : 'inherit' }}>
            {dayjs(date).format('DD/MM/YYYY')}
          </span>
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
            style={{ color: '#1677ff' }}
            onClick={e => {
              e.stopPropagation()
              navigate(`/factures/${record.id}`)
            }}
          />
        </Tooltip>
      ),
    },
  ]

  return (
    <div style={{ padding: '24px' }}>
      {metrics && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total facturé"
                value={parseFloat(metrics.totalInvoiced)}
                precision={2}
                suffix={currencySymbol}
                prefix={<DollarOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total encaissé"
                value={parseFloat(metrics.totalPaid)}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: '#52c41a' }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="En attente de paiement"
                value={parseFloat(metrics.totalOutstanding)}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: '#faad14' }}
                prefix={<ClockCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Factures en retard"
                value={metrics.overdueCount}
                valueStyle={{ color: metrics.overdueCount > 0 ? '#ff4d4f' : 'inherit' }}
                prefix={<WarningOutlined />}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card
        title={
          <Space>
            <span>Factures</span>
            <Badge count={totalElements} showZero style={{ backgroundColor: '#1890ff' }} />
          </Space>
        }
        extra={
          <Space>
            <Tooltip title={showFilters ? 'Masquer les filtres' : 'Afficher les filtres'}>
              <Button
                icon={<FilterOutlined />}
                onClick={() => setShowFilters(v => !v)}
                type={showFilters ? 'primary' : 'default'}
              />
            </Tooltip>
            <Button icon={<ReloadOutlined />} onClick={handleRefresh} />
          </Space>
        }
      >
        {showFilters && (
          <Row gutter={12} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Search
                placeholder="Numéro, objet, client..."
                allowClear
                onSearch={handleSearch}
                defaultValue={invoiceState.filters.search}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="Statut"
                allowClear
                style={{ width: '100%' }}
                onChange={handleStatusFilter}
                value={invoiceState.filters.status}
                options={[
                  { value: 'DRAFT', label: 'Brouillon' },
                  { value: 'SENT', label: 'Envoyée' },
                  { value: 'PARTIALLY_PAID', label: 'Partiellement payée' },
                  { value: 'PAID', label: 'Payée' },
                  { value: 'OVERDUE', label: 'En retard' },
                  { value: 'CANCELLED', label: 'Annulée' },
                ]}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="Type"
                allowClear
                style={{ width: '100%' }}
                onChange={handleTypeFilter}
                value={invoiceState.filters.invoiceType}
                options={[
                  { value: 'STANDARD', label: 'Facture' },
                  { value: 'PARENT', label: 'Facture globale' },
                  { value: 'PARTIAL', label: 'Acompte' },
                ]}
              />
            </Col>
            <Col span={4}>
              <Button
                icon={<WarningOutlined />}
                danger={!!invoiceState.filters.overdueOnly}
                type={invoiceState.filters.overdueOnly ? 'primary' : 'default'}
                onClick={handleOverdueToggle}
              >
                En retard uniquement
              </Button>
            </Col>
          </Row>
        )}

        <Table<InvoiceSummary>
          rowKey="id"
          dataSource={invoiceList}
          columns={columns}
          loading={loading}
          scroll={{ x: 1500 }}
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
            onClick: () => navigate(`/factures/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>

      <style>{`
        .invoice-row-overdue td {
          background-color: #fff2f0 !important;
        }
        .invoice-row-overdue:hover td {
          background-color: #ffebe8 !important;
        }
      `}</style>
    </div>
  )
}

export default InvoiceListPage
