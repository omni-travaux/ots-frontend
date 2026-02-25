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
  Modal,
  Progress,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
} from 'antd'
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  DeleteOutlined,
  DollarOutlined,
  EditOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  PlusOutlined,
  ProjectOutlined,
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
import { formatMoney, formatDate } from '@pages/quotes/utils/formatters'
import { ProjectModal, StatusTag } from './components'
import Seo from '@/shared/layouts-components/seo/seo'
import Pageheader from '@/shared/layouts-components/pageheader/pageheader'

const { Title } = Typography

const STATUS_LABEL: Record<ProjectStatus, string> = {
  DRAFT: 'Brouillon',
  IN_PROGRESS: 'En cours',
  COMPLETED: 'Terminé',
  ON_HOLD: 'En pause',
  CANCELLED: 'Annulé',
}

const ProjectDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()

  const { currentProject: project, isLoading } = useSelector(
    (state: RootState) => state.projects
  )
  const { items: quotes, loading: quotesLoading } = useSelector(
    (state: RootState) => state.quotes
  )
  const { items: invoices, loading: invoicesLoading } = useSelector(
    (state: RootState) => state.invoices
  )
  const settings = useSelector((state: RootState) => state.settings.data)

  const currency = settings?.tax?.currency ?? 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol ?? 'DH'

  const [editModalOpen, setEditModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('quotes')

  const projectId = Number(id)

  useEffect(() => {
    if (projectId) {
      dispatch(fetchProjectById(projectId))
      dispatch(fetchQuotes({ filters: { projectId } }))
      dispatch(fetchInvoices({ filters: { projectId } }))
    }
    return () => {
      dispatch(clearCurrentProject())
    }
  }, [projectId])

  // Metrics derived from summary lists
  const metrics = useMemo(() => {
    const totalQuoted = quotes.reduce(
      (sum, q) => sum + parseFloat(q.totalTtc ?? '0'),
      0
    )
    const totalInvoiced = invoices.reduce(
      (sum, inv) => sum + parseFloat(inv.totalTtc ?? '0'),
      0
    )
    const totalPaid = invoices.reduce(
      (sum, inv) => sum + parseFloat(inv.paidAmount ?? '0'),
      0
    )
    const balance = totalInvoiced - totalPaid
    const paidPercent =
      totalInvoiced > 0 ? Math.min(100, Math.round((totalPaid / totalInvoiced) * 100)) : 0
    const overdueInvoices = invoices.filter(inv => inv.status === 'OVERDUE')
    return { totalQuoted, totalInvoiced, totalPaid, balance, paidPercent, overdueInvoices }
  }, [quotes, invoices])

  // Status summary helpers
  const quoteStatusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    quotes.forEach(q => { counts[q.status] = (counts[q.status] ?? 0) + 1 })
    return counts
  }, [quotes])

  const invoiceStatusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    invoices.forEach(inv => { counts[inv.status] = (counts[inv.status] ?? 0) + 1 })
    return counts
  }, [invoices])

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

  const handleDelete = () => {
    if (!project) return
    Modal.confirm({
      title: 'Supprimer le projet',
      icon: <ExclamationCircleOutlined />,
      content: `Supprimer "${project.name}" ? Cette action est irréversible.`,
      okText: 'Supprimer',
      okType: 'danger',
      cancelText: 'Annuler',
      onOk: async () => {
        await dispatch(deleteProject(project.id))
        message.success('Projet supprimé')
        navigate('/projects')
      },
    })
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

  // ─── Columns ──────────────────────────────────────────────────────────────

  const quoteColumns = [
    {
      title: 'Numéro',
      dataIndex: 'number',
      key: 'number',
      render: (n: string, r: QuoteSummary) => (
        <a onClick={() => navigate(`/devis/${r.id}`)}>{n}</a>
      ),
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

  // ─── Tabs ─────────────────────────────────────────────────────────────────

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
                <Tag key={status} color={getQuoteStatusColor(status as Parameters<typeof getQuoteStatusColor>[0])}>
                  {getQuoteStatusLabel(status as Parameters<typeof getQuoteStatusLabel>[0])} : {count}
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
  ]

  return (
    <>
      <Seo title={`Projet — ${project.name}`} />
      <Pageheader
        title="Projets"
        subtitle={project.name}
        currentPage="Détails du projet"
        activePage="Détails du projet"
      />

      <div style={{ paddingBottom: 24 }}>
        {/* Back */}
        <Space style={{ marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
            Retour
          </Button>
        </Space>

        {/* Overdue alert */}
        {metrics.overdueInvoices.length > 0 && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message={`${metrics.overdueInvoices.length} facture${metrics.overdueInvoices.length > 1 ? 's' : ''} en retard de paiement`}
            description={metrics.overdueInvoices.map(inv => inv.number).join(', ')}
            action={
              <Button size="small" onClick={() => setActiveTab('invoices')}>
                Voir les factures
              </Button>
            }
          />
        )}

        {/* Header card */}
        <Card
          style={{ marginBottom: 16 }}
          title={
            <Space>
              <ProjectOutlined style={{ fontSize: 18 }} />
              <Title level={4} style={{ margin: 0 }}>
                {project.name}
              </Title>
              <StatusTag status={project.status} />
            </Space>
          }
          extra={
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
                  <Button icon={<SwapOutlined />}>Changer statut</Button>
                </Dropdown>
              )}
              <Button icon={<EditOutlined />} onClick={() => setEditModalOpen(true)}>
                Modifier
              </Button>
              <Button danger icon={<DeleteOutlined />} onClick={handleDelete} />
            </Space>
          }
        >
          <Descriptions column={{ xs: 1, sm: 2, md: 3 }} size="small">
            <Descriptions.Item label="Client">
              <strong>{project.client?.name ?? '—'}</strong>
            </Descriptions.Item>
            {project.budget != null && (
              <Descriptions.Item label="Budget">
                {formatMoney(project.budget, currency, currencySymbol)}
              </Descriptions.Item>
            )}
            {project.startDate && (
              <Descriptions.Item
                label={
                  <span>
                    <CalendarOutlined /> Début
                  </span>
                }
              >
                {formatDate(project.startDate)}
              </Descriptions.Item>
            )}
            {project.expectedEndDate && (
              <Descriptions.Item
                label={
                  <span>
                    <CalendarOutlined /> Fin prévue
                  </span>
                }
              >
                {formatDate(project.expectedEndDate)}
              </Descriptions.Item>
            )}
            {project.description && (
              <Descriptions.Item label="Description" span={3}>
                {project.description}
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>

        {/* Metrics strip */}
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} lg={5}>
            <Card size="small">
              <Statistic
                title="Total devisé"
                value={metrics.totalQuoted}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: '#1890ff', fontSize: 18 }}
                prefix={<FileTextOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card size="small">
              <Statistic
                title="Facturé"
                value={metrics.totalInvoiced}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: '#722ed1', fontSize: 18 }}
                prefix={<WalletOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card size="small">
              <Statistic
                title="Encaissé"
                value={metrics.totalPaid}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: '#52c41a', fontSize: 18 }}
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={5}>
            <Card size="small">
              <Statistic
                title="Solde restant"
                value={metrics.balance}
                precision={2}
                suffix={currencySymbol}
                valueStyle={{ color: metrics.balance > 0 ? '#faad14' : '#52c41a', fontSize: 18 }}
                prefix={<DollarOutlined />}
              />
            </Card>
          </Col>
          <Col xs={24} sm={24} lg={4}>
            <Card size="small" style={{ height: '100%' }}>
              <div style={{ fontSize: 12, color: 'rgba(0,0,0,.45)', marginBottom: 8 }}>
                Taux d'encaissement
              </div>
              <Progress
                type="circle"
                percent={metrics.paidPercent}
                size={64}
                status={
                  metrics.paidPercent === 100
                    ? 'success'
                    : metrics.overdueInvoices.length > 0
                      ? 'exception'
                      : 'normal'
                }
              />
            </Card>
          </Col>
        </Row>

        {/* Quick actions */}
        <Card size="small" style={{ marginBottom: 16 }}>
          <Space wrap>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate(`/devis/create?projectId=${project.id}`)}
            >
              Créer un devis
            </Button>
            <Button
              icon={<FileTextOutlined />}
              onClick={() => navigate(`/devis?projectId=${project.id}`)}
            >
              Tous les devis
            </Button>
            <Button
              icon={<WalletOutlined />}
              onClick={() => navigate(`/factures?projectId=${project.id}`)}
            >
              Toutes les factures
            </Button>
          </Space>
        </Card>

        {/* Tabs */}
        <Card
          tabList={tabs.map(t => ({ key: t.key, tab: t.tab }))}
          activeTabKey={activeTab}
          onTabChange={setActiveTab}
        >
          {tabs.find(t => t.key === activeTab)?.content}
        </Card>
      </div>

      {/* Edit modal */}
      <ProjectModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        editProject={project}
        onSuccess={() => {
          dispatch(fetchProjectById(project.id))
          setEditModalOpen(false)
        }}
      />
    </>
  )
}

export default ProjectDetailsPage
