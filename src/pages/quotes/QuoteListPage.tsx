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
  Popconfirm,
  Tooltip,
  Row,
  Col,
  Statistic,
  message,
} from 'antd'
import type { ResizeCallbackData } from 'react-resizable'
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  HistoryOutlined,
  FilterOutlined,
  ReloadOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { ResizableTableTitle } from '@shared/@spk-reusable-components/general-reusable/reusable-table-components'
import { QuoteHistoryDrawer } from './components'
import {
  fetchQuotes,
  getQuoteStatusLabel,
  getQuoteStatusColor,
  type Quote,
  type QuoteStatus,
} from '@redux/features/quote'
import { formatMoney } from './utils'
import { useQuoteActions, useQuoteFilters } from './hooks'

const { RangePicker } = DatePicker
const { Search } = Input

interface QuoteListComponentProps {
  onEdit?: (devis: Quote) => void
  onView?: (devis: Quote) => void
  onCreate?: () => void
}

const QuoteListComponent: React.FC<QuoteListComponentProps> = ({ onEdit, onView, onCreate }) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const devisState = useSelector((state: RootState) => state.quotes)
  const devisList = devisState.items
  const loading = devisState.loading
  const pagination = devisState.pagination

  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null)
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
    actions: 180,
  })

  const { handleDelete, handleDuplicate } = useQuoteActions()
  const { filters: localFilters, updateFilter, updateFilters, resetFilters } = useQuoteFilters()

  useEffect(() => {
    void dispatch(fetchQuotes({ filters: {}, page: 1, limit: 20 }))
  }, [dispatch])

  const handleCreate = () => {
    void navigate('/devis/create')
    onCreate?.()
  }

  const handleEdit = (devis: Quote) => {
    void navigate(`/devis/edit/${devis.id}`)
    onEdit?.(devis)
  }

  const handleView = (devis: Quote) => {
    void navigate(`/devis/${devis.id}`)
    onView?.(devis)
  }

  const handleShowHistory = (devis: Quote) => {
    setSelectedQuote(devis)
    setShowHistoryDrawer(true)
  }

  const handleApplyFilters = () => {
    void dispatch(fetchQuotes({ filters: localFilters, page: 1, limit: 20 }))
    message.success('Filtres appliqués')
    setShowFilters(false)
  }

  const handleResetFilters = () => {
    resetFilters()
    void dispatch(fetchQuotes({ filters: {}, page: 1, limit: 20 }))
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

  const columns: ColumnsType<Quote> = [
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
        <span style={{ fontWeight: 'bold', color: '#1890ff' }}>{numero}</span>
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
      render: (_, record) => {
        const clientName = record.client?.contact?.name ?? record.client?.company?.name ?? 'N/A'
        return <span>{clientName}</span>
      },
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
        record.dates?.created ? dayjs(record.dates.created).format('DD/MM/YYYY') : '-',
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
        record.dates?.validity ? dayjs(record.dates.validity).format('DD/MM/YYYY') : '-',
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
        <span style={{ fontWeight: 'bold' }}>
          {formatMoney(record.totals?.total?.amount ?? 0, record.totals?.total?.currency ?? 'MAD')}
        </span>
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
      render: (status: QuoteStatus) => (
        <Tag color={getQuoteStatusColor(status)}>{getQuoteStatusLabel(status)}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: columnWidths.actions,
      fixed: 'right',
      onHeaderCell: () => ({
        width: columnWidths.actions,
        onResize: handleResize('actions'),
      }),
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Voir les détails">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Modifier">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Historique">
            <Button
              type="text"
              icon={<HistoryOutlined />}
              onClick={() => handleShowHistory(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Dupliquer">
            <Button
              type="text"
              icon={<CopyOutlined />}
              onClick={() => record.id && handleDuplicate(record.id)}
              size="small"
            />
          </Tooltip>
          <Popconfirm
            title="Êtes-vous sûr de vouloir supprimer ce devis ?"
            onConfirm={() => record.id && handleDelete(record.id)}
            okText="Oui"
            cancelText="Non"
          >
            <Tooltip title="Supprimer">
              <Button type="text" danger icon={<DeleteOutlined />} size="small" />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const stats = React.useMemo(() => {
    const total = devisList.length
    const accepte = devisList.filter(d => d.status === 'accepted').length
    const en_attente = devisList.filter(d => d.status === 'pending').length
    const totalAmount = devisList.reduce((sum, d) => sum + (d.totals?.total?.amount ?? 0), 0)
    return { total, accepte, en_attente, totalAmount }
  }, [devisList])

  return (
    <>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Total Quote" value={stats.total} prefix={<FileTextOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Acceptés" value={stats.accepte} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="En Attente"
              value={stats.en_attente}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Montant Total" value={stats.totalAmount} precision={2} suffix="DH" />
          </Card>
        </Col>
      </Row>

      <Card
        title="Liste des Quote"
        extra={
          <Space>
            <Button icon={<FilterOutlined />} onClick={() => setShowFilters(!showFilters)}>
              Filtres
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => void dispatch(fetchQuotes({ filters: {}, page: 1, limit: 20 }))}
            >
              Actualiser
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
              Nouveau Quote
            </Button>
          </Space>
        }
      >
        {showFilters && (
          <Card size="small" style={{ marginBottom: 16, backgroundColor: '#fafafa' }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Search
                  placeholder="Rechercher par numéro, objet, client..."
                  value={localFilters.search}
                  onChange={e => updateFilter('search', e.target.value)}
                  allowClear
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
                    { value: 'brouillon', label: 'Brouillon' },
                    { value: 'envoye', label: 'Envoyé' },
                    { value: 'en_attente', label: 'En Attente' },
                    { value: 'accepte', label: 'Accepté' },
                    { value: 'refuse', label: 'Refusé' },
                    { value: 'expire', label: 'Expiré' },
                    { value: 'annule', label: 'Annulé' },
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
                  <Button type="primary" onClick={handleApplyFilters}>
                    Appliquer
                  </Button>
                  <Button onClick={handleResetFilters}>Réinitialiser</Button>
                </Space>
              </Col>
            </Row>
          </Card>
        )}

        <Table
          columns={columns}
          dataSource={devisList}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1200 }}
          components={{
            header: {
              cell: ResizableTableTitle,
            },
          }}
          pagination={{
            current: pagination.page,
            pageSize: pagination.limit,
            total: pagination.total,
            showSizeChanger: true,
            showTotal: total => `Total ${total} devis`,
          }}
        />
      </Card>

      {}
      <QuoteHistoryDrawer
        open={showHistoryDrawer}
        onClose={() => setShowHistoryDrawer(false)}
        history={selectedQuote?.history ?? []}
        devisNumber={selectedQuote?.number}
      />
    </>
  )
}

export default QuoteListComponent
