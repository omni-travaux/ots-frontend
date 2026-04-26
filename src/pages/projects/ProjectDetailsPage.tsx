import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Dropdown,
  Empty,
  Image,
  Modal,
  Popconfirm,
  Progress,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
  theme,
} from 'antd'
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DownloadOutlined,
  CameraOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  MinusCircleOutlined,
  PlusOutlined,
  SwapOutlined,
  WalletOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import {
  clearCurrentProject,
  fetchProjectById,
  updateProjectStatus,
  deleteProject,
  type ProjectStatus,
  ProjectStatus as ProjectStatusEnum,
} from '@redux/features/project'
import { fetchQuotes } from '@redux/features/quote/quote.slice'
import { fetchInvoices } from '@redux/features/invoice/invoice.slice'
import { getQuoteStatusLabel, getQuoteStatusColor } from '@redux/features/quote'
import {
  getInvoiceStatusLabel,
  getInvoiceStatusColor,
  getInvoiceTypeLabel,
  type InvoiceStatusValue,
} from '@redux/features/invoice'
import type { QuoteSummary } from '@redux/features/quote/quote.types'
import type { InvoiceSummary } from '@redux/features/invoice/invoice.types'
import {
  fetchExpenses,
  fetchExpenseMetrics,
  fetchExpenseById,
  deleteExpense,
  clearCurrentExpense,
  getExpenseCategoryLabel,
  getExpenseCategoryColor,
  type ExpenseCategoryValue,
  getPaymentMethodExpenseLabel,
  type PaymentMethodExpenseValue,
  type ExpenseSummaryDto,
  type ExpenseMetricsDto,
} from '@redux/features/expense'
import { formatMoney, formatMoneyCompact, formatDate } from '@pages/quotes/utils/formatters'
import { ProjectModal, StatusTag } from './components'
import { ProjectDeleteModal } from './components/ProjectDeleteModal'
import { projectApi } from '@/services/api/projectApi'
import type { ProjectDeletionCheck } from '@redux/features/project/project.types'
import ExpenseModal from '@pages/finance/ExpenseModal'
import Seo from '@/shared/layouts-components/seo/seo'
import { KpiCard } from '@/components/ui'
import {
  fetchPlannings,
  clearPlannings,
  activatePlanning,
  duplicatePlanning,
  deletePlanning,
} from '@redux/features/planning'
import type { PlanningSummaryDto } from '@redux/features/planning/planning.types'
import { planningApi } from '@/services/api/planningApi'

const STATUS_LABEL: Record<ProjectStatus, string> = {
  DRAFT: 'Brouillon',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
  ON_HOLD: 'En pause',
  CANCELLED: 'Annulé',
}

const ProjectDetailsPage: React.FC = () => {
  const { token } = theme.useToken()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()

  const projectId = Number(id)

  const { currentProject: project, isLoading } = useSelector((state: RootState) => state.projects)
  const { items: quotes, loading: quotesLoading } = useSelector((state: RootState) => state.quotes)
  const { items: invoices, loading: invoicesLoading } = useSelector(
    (state: RootState) => state.invoices
  )
  const projectExpenses = useSelector((state: RootState): ExpenseSummaryDto[] =>
    state.expenses.items.filter(e => e.projectId === projectId)
  )
  const expensesLoading = useSelector((state: RootState): boolean => state.expenses.loading)
  const expenseMetrics = useSelector(
    (state: RootState): ExpenseMetricsDto | null => state.expenses.metrics
  )
  const currentExpense = useSelector((state: RootState) => state.expenses.currentExpense)
  const settings = useSelector((state: RootState) => state.settings.data)
  const plannings = useSelector(
    (state: RootState): PlanningSummaryDto[] => state.plannings.summaries
  )
  const planningsLoading = useSelector((state: RootState): boolean => state.plannings.isLoading)

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('quotes')
  const [expenseModalOpen, setExpenseModalOpen] = useState(false)
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null)
  const [expensesLoaded, setExpensesLoaded] = useState(false)
  const [receiptPreviewOpen, setReceiptPreviewOpen] = useState(false)
  const [receiptLoading, setReceiptLoading] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [deletionCheck, setDeletionCheck] = useState<ProjectDeletionCheck | null>(null)
  const [deletionCheckLoading, setDeletionCheckLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (projectId) {
      dispatch(fetchProjectById(projectId))
      dispatch(fetchQuotes({ filters: { projectId } }))
      dispatch(fetchInvoices({ filters: { projectId } }))
      void dispatch(fetchPlannings(projectId))
    }
    return () => {
      dispatch(clearCurrentProject())
      dispatch(clearPlannings())
    }
  }, [projectId])

  const metrics = useMemo(() => {
    const totalQuoted = quotes.reduce((sum, q) => sum + parseFloat(q.totalTtc ?? '0'), 0)
    const totalInvoiced = invoices.reduce((sum, inv) => sum + parseFloat(inv.totalTtc ?? '0'), 0)
    const totalPaid = invoices.reduce((sum, inv) => sum + parseFloat(inv.paidAmount ?? '0'), 0)
    const balance = totalInvoiced - totalPaid
    const paidPercent =
      totalInvoiced > 0 ? Math.min(100, Math.round((totalPaid / totalInvoiced) * 100)) : 0
    const overdueInvoices = invoices.filter(inv => inv.status === 'OVERDUE')
    return { totalQuoted, totalInvoiced, totalPaid, balance, paidPercent, overdueInvoices }
  }, [quotes, invoices])

  const quoteStatusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    quotes.forEach(q => {
      counts[q.status] = (counts[q.status] ?? 0) + 1
    })
    return counts
  }, [quotes])

  const invoiceStatusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    invoices.forEach(inv => {
      counts[inv.status] = (counts[inv.status] ?? 0) + 1
    })
    return counts
  }, [invoices])

  const totalExpenses = useMemo(
    () =>
      projectExpenses.reduce(
        (sum: number, e: ExpenseSummaryDto) => sum + parseFloat(e.amount ?? '0'),
        0
      ),
    [projectExpenses]
  )

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    if (key === 'depenses' && !expensesLoaded) {
      void dispatch(fetchExpenses({ filters: { projectId } }))
      void dispatch(fetchExpenseMetrics({ projectId }))
      setExpensesLoaded(true)
    }
  }

  const handleReceiptPreview = async (id: number) => {
    setReceiptLoading(true)
    setReceiptPreviewOpen(true)
    dispatch(clearCurrentExpense())
    try {
      await dispatch(fetchExpenseById(id)).unwrap()
    } catch {
      void message.error('Erreur lors du chargement du justificatif')
      setReceiptPreviewOpen(false)
    } finally {
      setReceiptLoading(false)
    }
  }

  const handleExpenseEdit = (id: number) => {
    setEditingExpenseId(id)
    setExpenseModalOpen(true)
  }

  const handleExpenseDelete = async (id: number) => {
    try {
      await dispatch(deleteExpense(id)).unwrap()
      void message.success('Dépense supprimée')
      void dispatch(fetchExpenses({ filters: { projectId } }))
      void dispatch(fetchExpenseMetrics({ projectId }))
    } catch {
      void message.error('Erreur lors de la suppression')
    }
  }

  const getAvailableTransitions = (status: ProjectStatus): ProjectStatus[] => {
    const map: Record<ProjectStatus, ProjectStatus[]> = {
      DRAFT: [ProjectStatusEnum.IN_PROGRESS, ProjectStatusEnum.CANCELLED],
      IN_PROGRESS: [
        ProjectStatusEnum.COMPLETED,
        ProjectStatusEnum.ON_HOLD,
        ProjectStatusEnum.CANCELLED,
      ],
      ON_HOLD: [ProjectStatusEnum.IN_PROGRESS, ProjectStatusEnum.CANCELLED],
      COMPLETED: [],
      CANCELLED: [],
    }
    return map[status] ?? []
  }

  const handleStatusChange = (newStatus: ProjectStatus) => {
    if (!project) return
    Modal.confirm({
      title: 'Changer le statut',
      icon: <ExclamationCircleOutlined />,
      content: `Passer le projet en "${STATUS_LABEL[newStatus]}" ?`,
      okText: 'Confirmer',
      cancelText: 'Annuler',
      onOk: async () => {
        await dispatch(updateProjectStatus({ id: project.id, status: newStatus }))
        dispatch(fetchProjectById(project.id))
        message.success('Statut mis à jour')
      },
    })
  }

  const handleDelete = async () => {
    if (!project) return
    setDeletionCheck(null)
    setDeleteModalOpen(true)
    setDeletionCheckLoading(true)
    try {
      const check = await projectApi.checkDeletion(project.id)
      setDeletionCheck(check)
    } catch {
      message.error('Impossible de vérifier les données liées')
      setDeleteModalOpen(false)
    } finally {
      setDeletionCheckLoading(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!project) return
    setDeleting(true)
    try {
      await dispatch(deleteProject(project.id)).unwrap()
      message.success('Projet supprimé')
      navigate('/projects')
    } catch {
      message.error('Erreur lors de la suppression du projet')
    } finally {
      setDeleting(false)
      setDeleteModalOpen(false)
    }
  }

  if (isLoading && !project) {
    return <Card loading style={{ margin: 24 }} />
  }

  if (!project) {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="Projet introuvable" />
      </div>
    )
  }

  const availableTransitions = getAvailableTransitions(project.status)

  const quoteColumns = [
    {
      title: 'Numéro',
      dataIndex: 'number',
      key: 'number',
      render: (n: string, r: QuoteSummary) => <a onClick={() => navigate(`/devis/${r.id}`)}>{n}</a>,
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
      render: (s: string) => (
        <Tag color={getQuoteStatusColor(s as Parameters<typeof getQuoteStatusColor>[0])}>
          {getQuoteStatusLabel(s as Parameters<typeof getQuoteStatusLabel>[0])}
        </Tag>
      ),
    },
    {
      title: 'Total TTC',
      dataIndex: 'totalTtc',
      key: 'totalTtc',
      align: 'right' as const,
      render: (v: string) => (
        <strong>{formatMoney(parseFloat(v ?? '0'), currency, currencySymbol)}</strong>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d: string | null) => (d ? formatDate(d) : '—'),
    },
  ]

  const invoiceColumns = [
    {
      title: 'Numéro',
      dataIndex: 'number',
      key: 'number',
      render: (n: string, r: InvoiceSummary) => (
        <a onClick={() => navigate(`/factures/${r.id}`)}>{n}</a>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'invoiceType',
      key: 'invoiceType',
      render: (t: string) => (
        <Tag>{getInvoiceTypeLabel(t as Parameters<typeof getInvoiceTypeLabel>[0])}</Tag>
      ),
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (s: InvoiceStatusValue) => (
        <Tag color={getInvoiceStatusColor(s)}>{getInvoiceStatusLabel(s)}</Tag>
      ),
    },
    {
      title: 'Total TTC',
      dataIndex: 'totalTtc',
      key: 'totalTtc',
      align: 'right' as const,
      render: (v: string) => formatMoney(parseFloat(v ?? '0'), currency, currencySymbol),
    },
    {
      title: 'Payé',
      dataIndex: 'paidAmount',
      key: 'paidAmount',
      align: 'right' as const,
      render: (v: string) => (
        <span style={{ color: '#52c41a' }}>
          {formatMoney(parseFloat(v ?? '0'), currency, currencySymbol)}
        </span>
      ),
    },
    {
      title: 'Solde',
      dataIndex: 'remainingAmount',
      key: 'remainingAmount',
      align: 'right' as const,
      render: (v: string) => {
        const val = parseFloat(v ?? '0')
        return (
          <span style={{ color: val > 0 ? '#faad14' : 'inherit' }}>
            {formatMoney(val, currency, currencySymbol)}
          </span>
        )
      },
    },
    {
      title: 'Échéance',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (d: string | null) => (d ? formatDate(d) : '—'),
    },
  ]

  const expenseColumns = [
    {
      title: 'N°',
      dataIndex: 'number',
      key: 'number',
      width: 110,
      render: (n: string) => <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{n}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 100,
      render: (d: string) => (d ? formatDate(d) : '—'),
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Catégorie',
      dataIndex: 'category',
      key: 'category',
      render: (c: ExpenseCategoryValue) => (
        <Tag color={getExpenseCategoryColor(c)}>{getExpenseCategoryLabel(c)}</Tag>
      ),
    },
    {
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      ellipsis: true,
      render: (v: string | null) => v ?? '—',
    },
    {
      title: 'Montant HT',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right' as const,
      render: (v: string) => (
        <strong>{formatMoney(parseFloat(v ?? '0'), currency, currencySymbol)}</strong>
      ),
    },
    {
      title: 'TVA',
      dataIndex: 'taxAmount',
      key: 'taxAmount',
      align: 'right' as const,
      render: (v: string) => formatMoney(parseFloat(v ?? '0'), currency, currencySymbol),
    },
    {
      title: 'Paiement',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (m: PaymentMethodExpenseValue) => getPaymentMethodExpenseLabel(m),
    },
    {
      title: '',
      key: 'actions',
      width: 130,
      align: 'center' as const,
      render: (_: unknown, record: ExpenseSummaryDto) => (
        <Space size={4}>
          <Tooltip title="Justificatif">
            <Button
              type="text"
              size="small"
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
              size="small"
              icon={<EditOutlined />}
              style={{ color: '#fa8c16' }}
              onClick={e => {
                e.stopPropagation()
                handleExpenseEdit(record.id)
              }}
            />
          </Tooltip>
          <Popconfirm
            title="Supprimer cette dépense ?"
            onConfirm={() => {
              void handleExpenseDelete(record.id)
            }}
            okText="Oui"
            cancelText="Non"
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={e => e.stopPropagation()}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const tabs = [
    {
      key: 'quotes',
      tab: (
        <span>
          <FileTextOutlined /> Devis ({quotes.length})
        </span>
      ),
      content: (
        <>
          {quotes.length > 0 && (
            <Space wrap style={{ marginBottom: 12 }}>
              {Object.entries(quoteStatusCounts).map(([status, count]) => (
                <Tag
                  key={status}
                  color={getQuoteStatusColor(status as Parameters<typeof getQuoteStatusColor>[0])}
                >
                  {getQuoteStatusLabel(status as Parameters<typeof getQuoteStatusLabel>[0])} :{' '}
                  {count}
                </Tag>
              ))}
            </Space>
          )}
          <Table
            rowKey="id"
            dataSource={quotes}
            columns={quoteColumns}
            loading={quotesLoading}
            pagination={false}
            size="small"
            locale={{ emptyText: <Empty description="Aucun devis pour ce projet" /> }}
          />
        </>
      ),
    },
    {
      key: 'invoices',
      tab: (
        <span>
          <WalletOutlined /> Factures ({invoices.length})
        </span>
      ),
      content: (
        <>
          {invoices.length > 0 && (
            <Space wrap style={{ marginBottom: 12 }}>
              {Object.entries(invoiceStatusCounts).map(([status, count]) => (
                <Tag key={status} color={getInvoiceStatusColor(status as InvoiceStatusValue)}>
                  {getInvoiceStatusLabel(status as InvoiceStatusValue)} : {count}
                </Tag>
              ))}
            </Space>
          )}
          <Table
            rowKey="id"
            dataSource={invoices}
            columns={invoiceColumns}
            loading={invoicesLoading}
            pagination={false}
            size="small"
            locale={{ emptyText: <Empty description="Aucune facture pour ce projet" /> }}
          />
        </>
      ),
    },
    {
      key: 'depenses',
      tab: (
        <span>
          <MinusCircleOutlined /> Dépenses ({projectExpenses.length})
        </span>
      ),
      content: (
        <>
          {}
          {project.budget != null && project.budget > 0 && totalExpenses > project.budget && (
            <Alert
              type="error"
              showIcon
              style={{ marginBottom: 12 }}
              message="Budget dépassé"
              description={`Les dépenses dépassent le budget de ${formatMoney(totalExpenses - project.budget, currency, currencySymbol)}.`}
            />
          )}

          {}
          {project.budget != null && project.budget > 0 && (
            <Card size="small" style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, color: 'rgba(0,0,0,.45)', marginBottom: 6 }}>
                Budget vs Dépenses réelles
              </div>
              <Progress
                percent={Math.min(100, Math.round((totalExpenses / project.budget) * 100))}
                strokeColor={
                  totalExpenses > project.budget
                    ? '#ff4d4f'
                    : totalExpenses > project.budget * 0.75
                      ? '#faad14'
                      : '#52c41a'
                }
              />
              <Space style={{ marginTop: 6, fontSize: 13 }}>
                <span>
                  Dépenses :{' '}
                  <strong style={{ color: totalExpenses > project.budget ? '#ff4d4f' : 'inherit' }}>
                    {formatMoney(totalExpenses, currency, currencySymbol)}
                  </strong>
                </span>
                <span style={{ color: 'rgba(0,0,0,.45)' }}>/</span>
                <span>
                  Budget : <strong>{formatMoney(project.budget, currency, currencySymbol)}</strong>
                </span>
              </Space>
            </Card>
          )}

          {}
          {(metrics.totalPaid > 0 || totalExpenses > 0) && (
            <Row gutter={[12, 12]} style={{ marginBottom: 12 }}>
              <Col xs={24} sm={8}>
                <Card size="small">
                  <Statistic
                    title="Encaissé"
                    value={metrics.totalPaid}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{ color: '#52c41a', fontSize: 16 }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card size="small">
                  <Statistic
                    title="Total dépenses"
                    value={totalExpenses}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{ color: '#ff4d4f', fontSize: 16 }}
                  />
                </Card>
              </Col>
              <Col xs={24} sm={8}>
                <Card size="small">
                  <Statistic
                    title="Marge brute"
                    value={metrics.totalPaid - totalExpenses}
                    precision={2}
                    suffix={currencySymbol}
                    valueStyle={{
                      color: metrics.totalPaid - totalExpenses >= 0 ? '#52c41a' : '#ff4d4f',
                      fontSize: 16,
                    }}
                  />
                </Card>
              </Col>
            </Row>
          )}

          {}
          {expenseMetrics && Object.keys(expenseMetrics.byCategory).length > 0 && (
            <Space wrap style={{ marginBottom: 12 }}>
              {Object.entries(expenseMetrics.byCategory).map(([cat, total]) => (
                <Tag key={cat} color={getExpenseCategoryColor(cat as ExpenseCategoryValue)}>
                  {getExpenseCategoryLabel(cat as ExpenseCategoryValue)} :{' '}
                  {formatMoney(parseFloat(total), currency, currencySymbol)}
                </Tag>
              ))}
            </Space>
          )}

          {}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 8 }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => setExpenseModalOpen(true)}
            >
              Ajouter une dépense
            </Button>
          </div>

          <Table
            rowKey="id"
            dataSource={projectExpenses}
            columns={expenseColumns}
            loading={expensesLoading}
            pagination={false}
            size="small"
            locale={{ emptyText: <Empty description="Aucune dépense pour ce projet" /> }}
          />
        </>
      ),
    },
    {
      key: 'planning',
      tab: (
        <span>
          <CalendarOutlined /> Planning ({plannings.length})
        </span>
      ),
      content: (
        <Spin spinning={planningsLoading}>
          <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate(`/projects/${projectId}/planning/new/edit`)}
            >
              Nouveau planning
            </Button>
          </div>
          {plannings.length === 0 && !planningsLoading && (
            <Empty description="Aucun planning pour ce projet" />
          )}
          {plannings.map(p => (
            <Card
              key={p.id}
              size="small"
              style={{ marginBottom: 8 }}
              title={
                <Space>
                  <Tag
                    color={
                      p.status === 'ACTIVE' ? 'green' : p.status === 'ARCHIVED' ? 'default' : 'blue'
                    }
                  >
                    {p.status === 'ACTIVE'
                      ? 'Actif'
                      : p.status === 'ARCHIVED'
                        ? 'Archivé'
                        : 'Brouillon'}
                  </Tag>
                  {p.overdueTaskCount > 0 && (
                    <Tag color="red" icon={<ExclamationCircleOutlined />}>
                      {p.overdueTaskCount} retard{p.overdueTaskCount > 1 ? 's' : ''}
                    </Tag>
                  )}
                  <span>
                    v{p.versionNumber} — {p.name}
                  </span>
                </Space>
              }
              extra={
                <Space size={4}>
                  {p.status === 'DRAFT' && (
                    <Tooltip title="Activer ce planning">
                      <Button
                        size="small"
                        type="primary"
                        ghost
                        onClick={async () => {
                          try {
                            await dispatch(
                              activatePlanning({ projectId, planningId: p.id })
                            ).unwrap()
                            void message.success('Planning activé')
                          } catch {
                            void message.error("Erreur lors de l'activation")
                          }
                        }}
                      >
                        Activer
                      </Button>
                    </Tooltip>
                  )}
                  <Tooltip title="Télécharger PDF">
                    <Button
                      size="small"
                      icon={<DownloadOutlined />}
                      onClick={async () => {
                        try {
                          const url = await planningApi.getPdfUrl(projectId, p.id)
                          window.open(url, '_blank')
                        } catch {
                          void message.error('Erreur lors de la génération du PDF')
                        }
                      }}
                    />
                  </Tooltip>
                  <Tooltip title="Dupliquer">
                    <Button
                      size="small"
                      onClick={async () => {
                        try {
                          await dispatch(
                            duplicatePlanning({ projectId, planningId: p.id })
                          ).unwrap()
                          void message.success('Planning dupliqué')
                        } catch {
                          void message.error('Erreur lors de la duplication')
                        }
                      }}
                    >
                      Dupliquer
                    </Button>
                  </Tooltip>
                  <Tooltip title="Modifier">
                    <Button
                      size="small"
                      icon={<EditOutlined />}
                      style={{ color: '#fa8c16' }}
                      onClick={() => navigate(`/projects/${projectId}/planning/${p.id}/edit`)}
                    />
                  </Tooltip>
                  {p.status === 'DRAFT' && (
                    <Popconfirm
                      title="Supprimer ce planning ?"
                      onConfirm={async () => {
                        try {
                          await dispatch(deletePlanning({ projectId, planningId: p.id })).unwrap()
                          void message.success('Planning supprimé')
                        } catch {
                          void message.error('Erreur lors de la suppression')
                        }
                      }}
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  )}
                </Space>
              }
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Space direction="vertical" size={2}>
                    {p.startDate && (
                      <Typography.Text style={{ fontSize: 12 }}>
                        <CalendarOutlined /> {formatDate(p.startDate)} →{' '}
                        {p.endDate ? formatDate(p.endDate) : '?'}
                      </Typography.Text>
                    )}
                    <Typography.Text style={{ fontSize: 12 }}>
                      {p.taskCount} tâche{p.taskCount > 1 ? 's' : ''}
                    </Typography.Text>
                  </Space>
                </Col>
                <Col span={16}>
                  <Progress
                    percent={p.overallProgress}
                    size="small"
                    strokeColor={p.overallProgress === 100 ? '#52c41a' : '#1677ff'}
                    format={pct => `${pct}%`}
                  />
                </Col>
              </Row>
            </Card>
          ))}
        </Spin>
      ),
    },
  ]

  return (
    <>
      <div className="erp-page-shell" style={{ maxWidth: 1400 }}>
        <Seo title={`Projet — ${project.name}`} />

        {}
        <Space direction="vertical" size="middle" style={{ display: 'flex', marginBottom: 24 }}>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            style={{ padding: 0, color: '#8c8c8c' }}
          >
            Retour aux projets
          </Button>

          {metrics.overdueInvoices.length > 0 && (
            <Alert
              type="error"
              showIcon
              message={
                <span style={{ fontWeight: 500 }}>
                  {metrics.overdueInvoices.length} facture
                  {metrics.overdueInvoices.length > 1 ? 's' : ''} en retard
                </span>
              }
              description={`Numéros: ${metrics.overdueInvoices.map(inv => inv.number).join(', ')}`}
              action={
                <Button size="small" danger onClick={() => setActiveTab('invoices')}>
                  Traiter
                </Button>
              }
              style={{ borderRadius: 8, border: '1px solid #ffa39e', backgroundColor: '#fff1f0' }}
            />
          )}
        </Space>

        {}
        <Card
          style={{
            marginBottom: 24,
            borderRadius: 16,
            overflow: 'hidden',
            border: 'none',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          }}
          bodyStyle={{ padding: 0 }}
        >
          <div
            style={{
              background: `linear-gradient(135deg, ${token.colorPrimary} 0%, ${token.colorInfo} 100%)`,
              padding: '32px',
              color: 'white',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                background:
                  "url(\"data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='rgba(255,255,255,0.05)' fill-rule='evenodd'/%3E%3C/svg%3E\")",
                opacity: 0.5,
              }}
            />
            <Row justify="space-between" align="top" style={{ position: 'relative', zIndex: 1 }}>
              <Col>
                <Space direction="vertical" size="small">
                  <StatusTag status={project.status} />
                  <Typography.Title
                    level={2}
                    style={{ color: 'white', margin: 0, fontWeight: 700 }}
                  >
                    {project.name}
                  </Typography.Title>
                  <div style={{ opacity: 0.85, fontSize: 16 }}>
                    Client:{' '}
                    <strong style={{ color: 'white' }}>
                      {project.client?.name ?? 'Non assigné'}
                    </strong>
                  </div>
                </Space>
              </Col>
              <Col>
                <Space>
                  {availableTransitions.length > 0 && (
                    <Dropdown
                      menu={{
                        items: availableTransitions.map(s => ({
                          key: s,
                          label: STATUS_LABEL[s],
                          onClick: () => handleStatusChange(s),
                        })),
                      }}
                      trigger={['click']}
                    >
                      <Button
                        ghost
                        icon={<SwapOutlined />}
                        style={{ border: '1px solid rgba(255,255,255,0.3)' }}
                      >
                        Statut
                      </Button>
                    </Dropdown>
                  )}
                  <Button
                    ghost
                    icon={<EditOutlined />}
                    onClick={() => setEditModalOpen(true)}
                    style={{ border: '1px solid rgba(255,255,255,0.3)' }}
                  >
                    Modifier
                  </Button>
                  <Popconfirm title="Supprimer ce projet ?" onConfirm={handleDelete}>
                    <Button
                      danger
                      type="primary"
                      icon={<DeleteOutlined />}
                      style={{ background: '#ff4d4f', border: 'none' }}
                    />
                  </Popconfirm>
                </Space>
              </Col>
            </Row>
          </div>

          <div
            style={{ background: '#fafafa', padding: '16px 32px', borderTop: '1px solid #f0f0f0' }}
          >
            <Descriptions column={{ xs: 1, sm: 2, md: 4 }} size="small" colon={false}>
              {project.budget != null && (
                <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}>Budget</span>}>
                  <span style={{ fontWeight: 600 }}>
                    {formatMoney(project.budget, currency, currencySymbol)}
                  </span>
                </Descriptions.Item>
              )}
              {project.startDate && (
                <Descriptions.Item
                  label={
                    <span style={{ color: '#8c8c8c' }}>
                      <CalendarOutlined /> Début
                    </span>
                  }
                >
                  <span style={{ fontWeight: 600 }}>{formatDate(project.startDate)}</span>
                </Descriptions.Item>
              )}
              {project.expectedEndDate && (
                <Descriptions.Item
                  label={
                    <span style={{ color: '#8c8c8c' }}>
                      <CalendarOutlined /> Fin prévue
                    </span>
                  }
                >
                  <span style={{ fontWeight: 600 }}>{formatDate(project.expectedEndDate)}</span>
                </Descriptions.Item>
              )}
              {project.description && (
                <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}>Notes</span>} span={1}>
                  <span style={{ color: '#595959' }}>{project.description}</span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        </Card>

        {}
        <Row gutter={[16, 16]} style={{ marginBottom: 32 }}>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone="primary"
              title="Total devisé"
              value={formatMoneyCompact(metrics.totalQuoted, currencySymbol)}
              icon={<FileTextOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone="default"
              title="Facturé"
              value={formatMoneyCompact(metrics.totalInvoiced, currencySymbol)}
              icon={<WalletOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone="success"
              title="Encaissé"
              value={formatMoneyCompact(metrics.totalPaid, currencySymbol)}
              icon={<CheckCircleOutlined />}
              footnote={
                <Progress
                  percent={metrics.paidPercent}
                  size="small"
                  strokeColor={{ '0%': token.colorSuccess, '100%': token.colorSuccess }}
                  style={{ marginTop: 4 }}
                />
              }
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <KpiCard
              tone={metrics.balance > 0 ? 'warning' : 'success'}
              title="Solde restant"
              value={formatMoneyCompact(metrics.balance, currencySymbol)}
              icon={<DollarOutlined />}
            />
          </Col>
        </Row>

        {}
        <div style={{ marginBottom: 24 }}>
          <Space wrap size="middle">
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => navigate(`/devis/create?projectId=${project.id}`)}
              style={{ borderRadius: 8, padding: '0 24px', height: 44, fontWeight: 500 }}
            >
              Créer un devis
            </Button>
            <Button
              size="large"
              icon={<FileTextOutlined />}
              onClick={() => navigate(`/devis?projectId=${project.id}`)}
              style={{ borderRadius: 8, height: 44 }}
            >
              Tous les devis
            </Button>
            <Button
              size="large"
              icon={<WalletOutlined />}
              onClick={() => navigate(`/factures?projectId=${project.id}`)}
              style={{ borderRadius: 8, height: 44 }}
            >
              Toutes les factures
            </Button>
          </Space>
        </div>

        {}
        <Card
          style={{ borderRadius: 16, border: 'none', boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}
          tabList={tabs.map(t => ({
            key: t.key,
            tab: <span style={{ fontSize: 16, fontWeight: 500, padding: '0 16px' }}>{t.tab}</span>,
          }))}
          activeTabKey={activeTab}
          onTabChange={handleTabChange}
          tabProps={{
            size: 'large',
            tabBarGutter: 32,
          }}
        >
          <div style={{ minHeight: 400 }}>{tabs.find(t => t.key === activeTab)?.content}</div>
        </Card>
      </div>

      <ProjectModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editProject={project}
        onSuccess={() => {
          dispatch(fetchProjectById(project.id))
          setEditModalOpen(false)
        }}
      />

      <Modal
        open={receiptPreviewOpen}
        onCancel={() => {
          setReceiptPreviewOpen(false)
          dispatch(clearCurrentExpense())
        }}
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
            <Image src={currentExpense.receiptUrl} alt="Justificatif" style={{ width: '100%' }} />
          )
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'rgba(0,0,0,.45)' }}>
            Aucun justificatif joint à cette dépense
          </div>
        )}
      </Modal>

      <ExpenseModal
        open={expenseModalOpen}
        editingId={editingExpenseId}
        defaultProjectId={editingExpenseId ? null : projectId}
        onClose={() => {
          setExpenseModalOpen(false)
          setEditingExpenseId(null)
        }}
        onSaved={() => {
          setExpenseModalOpen(false)
          setEditingExpenseId(null)
          void dispatch(fetchExpenses({ filters: { projectId } }))
          void dispatch(fetchExpenseMetrics({ projectId }))
        }}
      />

      <ProjectDeleteModal
        open={deleteModalOpen}
        projectName={project?.name ?? ''}
        check={deletionCheck}
        loading={deletionCheckLoading}
        deleting={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </>
  )
}

export default ProjectDetailsPage
