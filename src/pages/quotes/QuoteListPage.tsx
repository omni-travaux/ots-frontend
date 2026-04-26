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
  DatePicker,
  Row,
  Col,
  message,
  theme,
  Typography,
  Badge,
} from 'antd'
import type { ResizeCallbackData } from 'react-resizable'
import {
  PlusOutlined,
  FilterOutlined,
  ReloadOutlined,
  SearchOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DollarOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { ResizableTableTitle } from '@shared/@spk-reusable-components/general-reusable/reusable-table-components'
import { QuoteHistoryDrawer, QuoteActions } from './components'
import {
  fetchQuotes,
  fetchQuoteHistory,
  getQuoteStatusLabel,
  getQuoteStatusColor,
  type QuoteSummary,
} from '@redux/features/quote'
import type { QuoteStatusValue } from '@redux/features/quote/quote.enums'
import { formatMoney } from './utils'
import { useQuoteFilters } from './hooks'
import { Can } from '@services/auth'
import { KpiCard, PageHero } from '@/components/ui'
import Seo from '@/shared/layouts-components/seo/seo'

const { RangePicker } = DatePicker
const { Search } = Input
const { Text } = Typography

interface QuoteListComponentProps {
  onEdit?: (devis: QuoteSummary) => void
  onView?: (devis: QuoteSummary) => void
  onCreate?: () => void
}

const QuoteListComponent: React.FC<QuoteListComponentProps> = ({ onEdit, onView, onCreate }) => {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const quotesState = useSelector((state: RootState) => state.quotes)
  const settings = useSelector((state: RootState) => state.settings.data)
  const devisList = quotesState.items || []
  const loading = quotesState.loading
  const totalElements = quotesState.pagination?.total || 0
  const currentPage = quotesState.pagination?.page ?? 0

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'

  const [selectedQuote, setSelectedQuote] = useState<QuoteSummary | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false)
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    numero: 120,
    client: 120,
    objet: 300,
    created: 100,
    validity: 100,
    total: 150,
    status: 150,
    actions: 60,
  })

  const { filters: localFilters, updateFilter, updateFilters, resetFilters } = useQuoteFilters()

  useEffect(() => {
    void dispatch(fetchQuotes({ filters: {}, page: 0, limit: 20 }))
  }, [dispatch])

  const handleCreate = () => {
    void navigate('/devis/create')
    onCreate?.()
  }

  const handleEdit = (devis: QuoteSummary) => {
    void navigate(`/devis/edit/${devis.id}`)
    onEdit?.(devis)
  }

  const handleView = (devis: QuoteSummary) => {
    void navigate(`/devis/${devis.id}`)
    onView?.(devis)
  }

  const handleShowHistory = (devis: QuoteSummary) => {
    setSelectedQuote(devis)
    void dispatch(fetchQuoteHistory(devis.id))
    setShowHistoryDrawer(true)
  }

  const handleApplyFilters = () => {
    const cleanFilters = Object.entries(localFilters).reduce(
      (acc, [key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== '' &&
          !(Array.isArray(value) && value.length === 0)
        ) {
          acc[key] = value
        }
        return acc
      },
      {} as Record<string, string | number | boolean | string[]>
    )

    void dispatch(fetchQuotes({ filters: cleanFilters, page: 0, limit: 20 }))
    message.success('Filtres appliqués')
    setShowFilters(false)
  }

  const handleResetFilters = () => {
    resetFilters()
    void dispatch(fetchQuotes({ filters: {}, page: 0, limit: 20 }))
    message.info('Filtres réinitialisés')
  }

  const handleResize =
    (key: string) =>
    (_e: React.SyntheticEvent, callbackData: ResizeCallbackData): void => {
      setColumnWidths(prev => ({
        ...prev,
        [key]: (callbackData as { size: { width: number; height: number } }).size.width,
      }))
    }

  const columns: ColumnsType<QuoteSummary> = [
    {
      title: 'Numéro',
      dataIndex: 'number',
      key: 'number',
      width: columnWidths.numero,
      fixed: 'left',
      onHeaderCell: () => ({
        width: columnWidths.numero,
        onResize: handleResize('numero'),
      }),
      render: (numero: string) => (
        <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorPrimary }}>
          {numero}
        </Text>
      ),
    },
    {
      title: 'Client',
      key: 'client',
      width: columnWidths.client,
      onHeaderCell: () => ({
        width: columnWidths.client,
        onResize: handleResize('client'),
      }),
      render: (_, record) => (
        <Text style={{ color: token.colorText }}>{record.clientName ?? 'N/A'}</Text>
      ),
    },
    {
      title: 'Objet',
      dataIndex: 'subject',
      key: 'objet',
      ellipsis: true,
      width: columnWidths.objet,
      onHeaderCell: () => ({
        width: columnWidths.objet,
        onResize: handleResize('objet'),
      }),
    },
    {
      title: 'Date Création',
      key: 'created',
      width: columnWidths.created,
      onHeaderCell: () => ({
        width: columnWidths.created,
        onResize: handleResize('created'),
      }),
      render: (_, record) =>
        record.createdAt ? (
          <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
            {dayjs(record.createdAt).format('DD/MM/YYYY')}
          </Text>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: 'Date Validité',
      key: 'validity',
      width: columnWidths.validity,
      onHeaderCell: () => ({
        width: columnWidths.validity,
        onResize: handleResize('validity'),
      }),
      render: (_, record) =>
        record.validityDate ? (
          <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
            {dayjs(record.validityDate).format('DD/MM/YYYY')}
          </Text>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: 'Montant TTC',
      key: 'total',
      width: columnWidths.total,
      align: 'right',
      onHeaderCell: () => ({
        width: columnWidths.total,
        onResize: handleResize('total'),
      }),
      render: (_, record) => (
        <Text
          strong
          style={{
            fontVariantNumeric: 'tabular-nums',
            color: token.colorText,
          }}
        >
          {formatMoney(parseFloat(record.totalTtc ?? '0'), currency, currencySymbol)}
        </Text>
      ),
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      width: columnWidths.status,
      onHeaderCell: () => ({
        width: columnWidths.status,
        onResize: handleResize('status'),
      }),
      render: (status: QuoteStatusValue) => (
        <Tag
          color={getQuoteStatusColor(status)}
          bordered={false}
          style={{ marginInlineEnd: 0, fontWeight: 500 }}
        >
          {getQuoteStatusLabel(status)}
        </Tag>
      ),
    },
    {
      title: '',
      key: 'actions',
      width: columnWidths.actions,
      fixed: 'right',
      onHeaderCell: () => ({
        width: columnWidths.actions,
        onResize: handleResize('actions'),
      }),
      render: (_, record) => (
        <QuoteActions
          quote={record}
          compact
          onView={() => handleView(record)}
          onEdit={() => handleEdit(record)}
          onViewHistory={() => handleShowHistory(record)}
          onSuccess={() =>
            void dispatch(fetchQuotes({ filters: {}, page: currentPage, limit: 20 }))
          }
        />
      ),
    },
  ]

  const stats = React.useMemo(() => {
    const total = devisList.length
    const accepte = devisList.filter((d: QuoteSummary) => d.status === 'ACCEPTED').length
    const en_attente = devisList.filter((d: QuoteSummary) => d.status === 'PENDING').length
    const totalAmount = devisList.reduce(
      (sum: number, d: QuoteSummary) => sum + parseFloat(d.totalTtc ?? '0'),
      0
    )
    return { total, accepte, en_attente, totalAmount }
  }, [devisList])

  return (
    <div className="erp-page-shell">
      <Seo title="Devis" />
      <PageHero
        eyebrow="COMMERCIAL"
        title="Devis"
        subtitle="Indicateurs sur la page courante (liste chargée)"
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <KpiCard
            tone="primary"
            title="Total (page)"
            value={stats.total}
            icon={<FileTextOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <KpiCard
            tone="success"
            title="Acceptés"
            value={stats.accepte}
            icon={<CheckCircleOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <KpiCard
            tone="warning"
            title="En attente"
            value={stats.en_attente}
            icon={<ClockCircleOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <KpiCard
            tone="default"
            title="Montant TTC (page)"
            value={formatMoney(stats.totalAmount, currency, currencySymbol)}
            icon={<DollarOutlined />}
          />
        </Col>
      </Row>

      <Card
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
        }}
        title={
          <Space>
            <span style={{ fontWeight: 600, fontSize: 16 }}>Liste des devis</span>
            <Badge count={totalElements} showZero color={token.colorPrimary} />
          </Space>
        }
        extra={
          <Space wrap className="erp-list-toolbar">
            <Button
              variant="outlined"
              size="large"
              icon={<FilterOutlined />}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filtres
            </Button>
            <Button
              variant="outlined"
              size="large"
              icon={<ReloadOutlined />}
              onClick={() => void dispatch(fetchQuotes({ filters: {}, page: 0, limit: 20 }))}
            >
              Actualiser
            </Button>
            <Can do="create" on="quotes">
              <Button type="primary" size="large" icon={<PlusOutlined />} onClick={handleCreate}>
                Nouveau devis
              </Button>
            </Can>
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
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Search
                  size="large"
                  placeholder="Rechercher par numéro, objet, client..."
                  value={localFilters.search}
                  onChange={e => updateFilter('search', e.target.value)}
                  allowClear
                  className="erp-list-search erp-app-search"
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
              <Col xs={24} md={8}>
                <Select
                  mode="multiple"
                  placeholder="Filtrer par statut"
                  style={{ width: '100%' }}
                  value={localFilters.status}
                  onChange={status => updateFilter('status', status)}
                  options={[
                    { value: 'DRAFT', label: 'Brouillon' },
                    { value: 'SENT', label: 'Envoyé' },
                    { value: 'PENDING', label: 'En Attente' },
                    { value: 'ACCEPTED', label: 'Accepté' },
                    { value: 'REJECTED', label: 'Refusé' },
                    { value: 'EXPIRED', label: 'Expiré' },
                    { value: 'CANCELLED', label: 'Annulé' },
                    { value: 'INVOICED', label: 'Facturé' },
                    { value: 'ARCHIVED', label: 'Archivé' },
                  ]}
                  allowClear
                />
              </Col>
              <Col xs={24} md={8}>
                <RangePicker
                  placeholder={['Date début', 'Date fin']}
                  style={{ width: '100%' }}
                  format="DD/MM/YYYY"
                  onChange={dates => {
                    updateFilters({
                      startDate: dates?.[0]?.format('YYYY-MM-DD'),
                      endDate: dates?.[1]?.format('YYYY-MM-DD'),
                    })
                  }}
                />
              </Col>
              <Col xs={24}>
                <Space>
                  <Button type="primary" size="large" onClick={handleApplyFilters}>
                    Appliquer
                  </Button>
                  <Button variant="outlined" size="large" onClick={handleResetFilters}>
                    Réinitialiser
                  </Button>
                </Space>
              </Col>
            </Row>
          </Card>
        )}

        <Table
          className="erp-quote-list-table"
          columns={columns}
          dataSource={devisList}
          rowKey="id"
          loading={loading}
          size="middle"
          scroll={{ x: 1200 }}
          onRow={record => ({
            onClick: () => handleView(record),
            style: { cursor: 'pointer' },
          })}
          components={{
            header: {
              cell: ResizableTableTitle,
            },
          }}
          pagination={{
            current: currentPage + 1,
            pageSize: 20,
            total: totalElements,
            showSizeChanger: true,
            showTotal: total => `Total ${total} devis`,
            onChange: (page, pageSize) => {
              void dispatch(fetchQuotes({ filters: {}, page: page - 1, limit: pageSize }))
            },
          }}
        />
      </Card>

      {}
      <QuoteHistoryDrawer
        open={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        history={quotesState.quoteHistory ?? []}
        devisNumber={selectedQuote?.number}
      />

      <style>{`
        .erp-quote-list-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-quote-list-table .ant-table-tbody > tr:nth-child(even) > td {
          background: ${token.colorFillAlter};
        }
        .erp-quote-list-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorPrimaryBg} !important;
        }
        .erp-quote-list-table .ant-table-row {
          transition: background 0.15s ease;
        }
      `}</style>
    </div>
  )
}

export default QuoteListComponent
