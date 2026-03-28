import React, { useEffect, useState } from 'react'
import {
  Table,
  Card,
  Button,
  Space,
  Tag,
  Input,
  Select,
  Row,
  Col,
  Statistic,
  Badge,
  Tooltip,
  Popconfirm,
  message,
  DatePicker,
  Modal,
  Image,
  Spin,
} from 'antd'
import type { ResizeCallbackData } from 'react-resizable'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  FilterOutlined,
  FileTextOutlined,
  EuroOutlined,
  CameraOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import type { ColumnsType, TableProps } from 'antd/es/table'
import type { SorterResult } from 'antd/es/table/interface'
import dayjs from 'dayjs'
import { ResizableTableTitle } from '@shared/@spk-reusable-components/general-reusable/reusable-table-components'
import {
  fetchExpenses,
  fetchExpenseMetrics,
  fetchExpenseById,
  deleteExpense,
  setFilters,
  clearCurrentExpense,
  type ExpenseSummary,
  type ExpenseFilters,
  getExpenseCategoryLabel,
  getExpenseCategoryColor,
  getPaymentMethodExpenseLabel,
  ExpenseCategory,
} from '@redux/features/expense'
import ExpenseModal from './ExpenseModal'
import { ProjectSearchSelect } from '@/components/ProjectSearchSelect'
import { formatMoney } from '@/pages/invoices/utils/formatters'

const { Search } = Input
const { RangePicker } = DatePicker

const FinanceListPage: React.FC = () => {
  const dispatch = useAppDispatch()
  const expenseState = useSelector((state: RootState) => state.expenses)
  const settings = useSelector((state: RootState) => state.settings.data)
  const expenseList = expenseState.items || []
  const loading = expenseState.loading
  const totalElements = expenseState.pagination?.total || 0
  const currentPage = expenseState.pagination?.page ?? 0
  const metrics = expenseState.metrics
  const currentExpense = expenseState.currentExpense

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'

  const [showFilters, setShowFilters] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [receiptPreviewOpen, setReceiptPreviewOpen] = useState(false)
  const [receiptLoading, setReceiptLoading] = useState(false)

  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    number: 130,
    project: 150,
    invoice: 130,
    client: 150,
    date: 110,
    description: 220,
    category: 140,
    amount: 130,
    tva: 110,
    payment: 140,
    actions: 150,
  })

  useEffect(() => {
    dispatch(fetchExpenses({ filters: expenseState.filters, page: currentPage, limit: 20 }))
    dispatch(fetchExpenseMetrics())
  }, [])

  const handleSearch = (value: string) => {
    const newFilters: ExpenseFilters = { ...expenseState.filters, search: value || undefined }
    dispatch(setFilters(newFilters))
    dispatch(fetchExpenses({ filters: newFilters, page: 0 }))
  }

  const handleCategoryFilter = (value: string | undefined) => {
    const newFilters: ExpenseFilters = {
      ...expenseState.filters,
      category: value as ExpenseFilters['category'],
    }
    dispatch(setFilters(newFilters))
    dispatch(fetchExpenses({ filters: newFilters, page: 0 }))
  }

  const handleProjectFilter = (value: number | undefined) => {
    const newFilters: ExpenseFilters = { ...expenseState.filters, projectId: value }
    dispatch(setFilters(newFilters))
    dispatch(fetchExpenses({ filters: newFilters, page: 0 }))
    dispatch(fetchExpenseMetrics(value ? { projectId: value } : undefined))
  }

  const handleDateRangeFilter = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    const newFilters: ExpenseFilters = {
      ...expenseState.filters,
      dateFrom: dates?.[0]?.format('YYYY-MM-DD'),
      dateTo: dates?.[1]?.format('YYYY-MM-DD'),
    }
    dispatch(setFilters(newFilters))
    dispatch(fetchExpenses({ filters: newFilters, page: 0 }))
  }

  const handleRefresh = () => {
    const { projectId } = expenseState.filters
    dispatch(fetchExpenses({ filters: expenseState.filters, page: currentPage }))
    dispatch(fetchExpenseMetrics(projectId ? { projectId } : undefined))
  }

  const handlePageChange = (page: number) => {
    dispatch(fetchExpenses({ filters: expenseState.filters, page: page - 1, limit: 20 }))
  }

  const handleTableChange: TableProps<ExpenseSummary>['onChange'] = (_, __, sorter) => {
    const s = sorter as SorterResult<ExpenseSummary>
    const sort = s.columnKey && s.order
      ? `${s.columnKey as string},${s.order === 'ascend' ? 'asc' : 'desc'}`
      : 'date,desc'
    const newFilters = { ...expenseState.filters, sort }
    dispatch(setFilters(newFilters))
    dispatch(fetchExpenses({ filters: newFilters, page: 0, limit: 20 }))
  }

  const handleDelete = async (id: number) => {
    try {
      const { projectId } = expenseState.filters
      await dispatch(deleteExpense(id)).unwrap()
      message.success('Dépense supprimée')
      dispatch(fetchExpenseMetrics(projectId ? { projectId } : undefined))
    } catch {
      message.error('Erreur lors de la suppression')
    }
  }

  const handleEdit = (id: number) => {
    setEditingId(id)
    setModalOpen(true)
  }

  const handleReceiptPreview = async (id: number) => {
    setReceiptLoading(true)
    setReceiptPreviewOpen(true)
    dispatch(clearCurrentExpense())
    try {
      await dispatch(fetchExpenseById(id)).unwrap()
    } catch {
      message.error('Erreur lors du chargement du justificatif')
      setReceiptPreviewOpen(false)
    } finally {
      setReceiptLoading(false)
    }
  }

  const handleReceiptClose = () => {
    setReceiptPreviewOpen(false)
    dispatch(clearCurrentExpense())
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setEditingId(null)
  }

  const handleSaved = () => {
    const { projectId } = expenseState.filters
    dispatch(fetchExpenses({ filters: expenseState.filters, page: currentPage }))
    dispatch(fetchExpenseMetrics(projectId ? { projectId } : undefined))
  }

  const handleResize =
    (key: string) =>
    (_: React.SyntheticEvent, { size }: ResizeCallbackData) => {
      setColumnWidths(prev => ({ ...prev, [key]: size.width }))
    }

  const columns: ColumnsType<ExpenseSummary> = [
    {
      title: (
        <ResizableTableTitle width={columnWidths.number} onResize={handleResize('number')}>
          N° Dépense
        </ResizableTableTitle>
      ),
      dataIndex: 'number',
      key: 'number',
      width: columnWidths.number,
      render: (text: string) => <strong>{text}</strong>,
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.project} onResize={handleResize('project')}>
          Projet
        </ResizableTableTitle>
      ),
      dataIndex: 'projectName',
      key: 'projectName',
      width: columnWidths.project,
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        (a.projectName ?? '').localeCompare(b.projectName ?? ''),
      render: (v: string | null) => v ?? '—',
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.invoice} onResize={handleResize('invoice')}>
          Facture
        </ResizableTableTitle>
      ),
      dataIndex: 'invoiceNumber',
      key: 'invoiceNumber',
      width: columnWidths.invoice,
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        (a.invoiceNumber ?? '').localeCompare(b.invoiceNumber ?? ''),
      render: (v: string | null) => v ?? '—',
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
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        (a.clientName ?? '').localeCompare(b.clientName ?? ''),
      render: (v: string | null) => v ?? '—',
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.date} onResize={handleResize('date')}>
          Date
        </ResizableTableTitle>
      ),
      dataIndex: 'date',
      key: 'date',
      width: columnWidths.date,
      sorter: true,
      sortDirections: ['descend', 'ascend'],
      render: (date: string) => dayjs(date).format('DD/MM/YYYY'),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.description} onResize={handleResize('description')}>
          Description
        </ResizableTableTitle>
      ),
      dataIndex: 'description',
      key: 'description',
      width: columnWidths.description,
      ellipsis: true,
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        a.description.localeCompare(b.description),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.category} onResize={handleResize('category')}>
          Catégorie
        </ResizableTableTitle>
      ),
      dataIndex: 'category',
      key: 'category',
      width: columnWidths.category,
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        getExpenseCategoryLabel(a.category).localeCompare(getExpenseCategoryLabel(b.category)),
      render: (cat: ExpenseSummary['category']) => (
        <Tag color={getExpenseCategoryColor(cat)}>{getExpenseCategoryLabel(cat)}</Tag>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.amount} onResize={handleResize('amount')}>
          Montant HT
        </ResizableTableTitle>
      ),
      dataIndex: 'amount',
      key: 'amount',
      width: columnWidths.amount,
      align: 'right',
      sorter: true,
      sortDirections: ['descend', 'ascend'],
      render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.tva} onResize={handleResize('tva')}>
          TVA
        </ResizableTableTitle>
      ),
      dataIndex: 'taxAmount',
      key: 'taxAmount',
      width: columnWidths.tva,
      align: 'right',
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        parseFloat(a.taxAmount) - parseFloat(b.taxAmount),
      render: (v: string, record: ExpenseSummary) => (
        <span style={{ color: record.isTaxRecoverable ? '#52c41a' : 'inherit' }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
          {record.isTaxRecoverable && (
            <Tooltip title="TVA déductible">
              <span style={{ marginLeft: 4, fontSize: 10 }}>✓</span>
            </Tooltip>
          )}
        </span>
      ),
    },
    {
      title: (
        <ResizableTableTitle width={columnWidths.payment} onResize={handleResize('payment')}>
          Mode paiement
        </ResizableTableTitle>
      ),
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: columnWidths.payment,
      sorter: (a: ExpenseSummary, b: ExpenseSummary) =>
        getPaymentMethodExpenseLabel(a.paymentMethod).localeCompare(getPaymentMethodExpenseLabel(b.paymentMethod)),
      render: (v: ExpenseSummary['paymentMethod']) => getPaymentMethodExpenseLabel(v),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: columnWidths.actions,
      fixed: 'right',
      render: (_: unknown, record: ExpenseSummary) => (
        <Space size={4}>
          <Tooltip title="Justificatif">
            <Button
              type="text"
              icon={<CameraOutlined />}
              style={{ color: '#1677ff' }}
              onClick={e => {
                e.stopPropagation()
                void handleReceiptPreview(record.id)
              }}
            />
          </Tooltip>
          <Tooltip title="Modifier">
            <Button
              type="text"
              icon={<EditOutlined />}
              style={{ color: '#fa8c16' }}
              onClick={e => {
                e.stopPropagation()
                handleEdit(record.id)
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Supprimer cette dépense ?"
            onConfirm={() => handleDelete(record.id)}
            okText="Oui"
            cancelText="Non"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              onClick={e => e.stopPropagation()}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const categoryOptions = Object.entries(ExpenseCategory).map(([, value]) => ({
    value,
    label: getExpenseCategoryLabel(value),
  }))

  return (
    <div style={{ padding: '24px' }}>
      {metrics && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="Total dépenses"
                value={parseFloat(metrics.totalAmount)}
                precision={2}
                suffix={currencySymbol}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#cf1322' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="TVA totale"
                value={parseFloat(metrics.totalTaxAmount)}
                precision={2}
                suffix={currencySymbol}
                prefix={<EuroOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="TVA récupérable"
                value={parseFloat(metrics.totalRecoverableTax)}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Nombre de dépenses"
                value={metrics.expenseCount}
              />
            </Card>
          </Col>
        </Row>
      )}

      <Card
        title={
          <Space>
            <span>Dépenses</span>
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
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingId(null)
                setModalOpen(true)
              }}
            >
              Nouvelle dépense
            </Button>
          </Space>
        }
      >
        {showFilters && (
          <Row gutter={12} style={{ marginBottom: 16 }}>
            <Col span={6}>
              <Search
                placeholder="Description, fournisseur, N°..."
                allowClear
                onSearch={handleSearch}
                defaultValue={expenseState.filters.search}
              />
            </Col>
            <Col span={4}>
              <Select
                placeholder="Catégorie"
                allowClear
                style={{ width: '100%' }}
                onChange={handleCategoryFilter}
                value={expenseState.filters.category}
                options={categoryOptions}
              />
            </Col>
            <Col span={5}>
              <ProjectSearchSelect
                style={{ width: '100%' }}
                onChange={handleProjectFilter}
                value={expenseState.filters.projectId}
                placeholder="Filtrer par projet"
              />
            </Col>
            <Col span={6}>
              <RangePicker
                style={{ width: '100%' }}
                format="DD/MM/YYYY"
                onChange={dates => handleDateRangeFilter(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null)}
              />
            </Col>
          </Row>
        )}

        <Table<ExpenseSummary>
          rowKey="id"
          dataSource={expenseList}
          columns={columns}
          loading={loading}
          scroll={{ x: 1550 }}
          components={{ header: { cell: ResizableTableTitle } }}
          onChange={handleTableChange}
          pagination={{
            current: currentPage + 1,
            pageSize: 20,
            total: totalElements,
            showSizeChanger: false,
            showTotal: total => `${total} dépense${total !== 1 ? 's' : ''}`,
            onChange: handlePageChange,
          }}
        />
      </Card>

      <ExpenseModal
        open={modalOpen}
        editingId={editingId}
        onClose={handleModalClose}
        onSaved={handleSaved}
      />

      <Modal
        open={receiptPreviewOpen}
        onCancel={handleReceiptClose}
        footer={null}
        title="Justificatif de dépense"
        width={700}
        destroyOnHidden
      >
        {receiptLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <Spin size="large" />
          </div>
        ) : currentExpense?.receiptUrl ? (
          currentExpense.receiptUrl.toLowerCase().endsWith('.pdf') ? (
            <iframe
              src={currentExpense.receiptUrl}
              style={{ width: '100%', height: 500, border: 'none' }}
              title="Justificatif PDF"
            />
          ) : (
            <Image
              src={currentExpense.receiptUrl}
              alt="Justificatif"
              style={{ width: '100%' }}
            />
          )
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'rgba(0,0,0,.45)' }}>
            Aucun justificatif joint à cette dépense
          </div>
        )}
      </Modal>
    </div>
  )
}

export default FinanceListPage
