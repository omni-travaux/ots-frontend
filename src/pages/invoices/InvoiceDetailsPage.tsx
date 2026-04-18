import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Space,
  Descriptions,
  Table,
  Typography,
  Tabs,
  Timeline,
  Divider,
  Progress,
  Popconfirm,
  Select,
  Modal,
  Input,
  message,
  Tooltip,
  Alert,
  Empty,
} from 'antd'
import {
  ArrowLeftOutlined,
  FilePdfOutlined,
  ReloadOutlined,
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  LinkOutlined,
  SwapOutlined,
  DollarOutlined,
  HistoryOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import dayjs from 'dayjs'
import {
  fetchInvoiceById,
  fetchInvoiceHistory,
  updateInvoiceStatus,
  removePayment,
  generateInvoicePdf,
  regenerateInvoicePdf,
  deleteInvoice,
  clearCurrentInvoice,
  getInvoiceStatusLabel,
  getInvoiceStatusColor,
  getInvoiceTypeLabel,
  getInvoiceTypeColor,
  getPaymentMethodLabel,
  getAvailableInvoiceTransitions,
  type InvoicePayment,
  type InvoiceStatusValue,
} from '@redux/features/invoice'
import {
  fetchExpenses,
  getExpenseCategoryLabel,
  getExpenseCategoryColor,
  getPaymentMethodExpenseLabel,
} from '@redux/features/expense'
import { formatMoney } from './utils/formatters'
import AddPaymentModal from './components/AddPaymentModal'
import CreatePartialInvoiceModal from './components/CreatePartialInvoiceModal'

const { Title, Text } = Typography

const InvoiceDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const invoiceState = useSelector((state: RootState) => state.invoices)
  const settings = useSelector((state: RootState) => state.settings.data)
  const invoice = invoiceState.currentInvoice
  const history = invoiceState.invoiceHistory
  const loading = invoiceState.loading
  const invoiceId = Number(id)
  const linkedExpenses = useSelector((state: RootState) =>
    state.expenses.items.filter(e => e.invoiceId === invoiceId)
  )

  const currency = settings?.tax?.currency ?? 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol ?? 'DH'

  const [activeTab, setActiveTab] = useState('details')
  const [expensesLoaded, setExpensesLoaded] = useState(false)
  const [showAddPayment, setShowAddPayment] = useState(false)
  const [showEditPayment, setShowEditPayment] = useState(false)
  const [editingPayment, setEditingPayment] = useState<InvoicePayment | null>(null)
  const [showCreatePartial, setShowCreatePartial] = useState(false)
  const [statusModalOpen, setStatusModalOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<InvoiceStatusValue | null>(null)
  const [statusComment, setStatusComment] = useState('')

  useEffect(() => {
    if (id) {
      void dispatch(fetchInvoiceById(Number(id)))
    }
    return () => {
      dispatch(clearCurrentInvoice())
    }
  }, [id])

  const handleTabChange = (key: string) => {
    setActiveTab(key)
    if (key === 'history' && history.length === 0 && id) {
      void dispatch(fetchInvoiceHistory(Number(id)))
    }
    if (key === 'costs' && !expensesLoaded && id) {
      void dispatch(fetchExpenses({ filters: { invoiceId: Number(id) } }))
      setExpensesLoaded(true)
    }
  }

  const handleGeneratePdf = () => {
    if (!invoice) return
    if (invoice.pdfUrl) {
      window.open(invoice.pdfUrl, '_blank')
    } else {
      dispatch(generateInvoicePdf(invoice.id))
        .unwrap()
        .then(result => window.open(result.url, '_blank'))
        .catch(() => message.error('Erreur lors de la génération du PDF'))
    }
  }

  const handleRegeneratePdf = () => {
    if (!invoice) return
    dispatch(regenerateInvoicePdf(invoice.id))
      .unwrap()
      .then(result => window.open(result.url, '_blank'))
      .catch(() => message.error('Erreur lors de la régénération du PDF'))
  }

  const handleStatusChange = () => {
    if (!invoice || !newStatus) return
    const canMarkAsPaid =
      invoice.payments.length > 0 &&
      parseFloat(invoice.paidAmount) >= parseFloat(invoice.totals.totalTtc)

    if (newStatus === 'PAID' && !canMarkAsPaid) {
      message.warning(
        'Ajoutez un paiement couvrant le total avant de marquer la facture comme payee.'
      )
      return
    }

    dispatch(
      updateInvoiceStatus({
        id: invoice.id,
        data: { status: newStatus, comment: statusComment ?? undefined },
      })
    )
      .unwrap()
      .then(() => {
        message.success('Statut mis à jour')
        setStatusModalOpen(false)
        setStatusComment('')
        setNewStatus(null)
      })
      .catch((err: unknown) => {
        const raw =
          typeof err === 'object' && err !== null && 'message' in err
            ? (err as { message?: unknown }).message
            : undefined
        message.error(typeof raw === 'string' ? raw : 'Erreur lors du changement de statut')
      })
  }

  const handleRemovePayment = (paymentId: number) => {
    if (!invoice) return
    dispatch(removePayment({ invoiceId: invoice.id, paymentId }))
      .unwrap()
      .then(() => message.success('Paiement supprimé'))
      .catch((err: unknown) => {
        const raw =
          typeof err === 'object' && err !== null && 'message' in err
            ? (err as { message?: unknown }).message
            : undefined
        message.error(typeof raw === 'string' ? raw : 'Erreur lors de la suppression')
      })
  }

  const handleDelete = () => {
    if (!invoice) return
    void dispatch(deleteInvoice(invoice.id))
      .unwrap()
      .then(() => {
        message.success('Facture supprimée')
        void navigate('/factures')
      })
      .catch((err: unknown) => {
        const raw =
          typeof err === 'object' && err !== null && 'message' in err
            ? (err as { message?: unknown }).message
            : undefined
        message.error(typeof raw === 'string' ? raw : 'Erreur lors de la suppression')
      })
  }

  if (loading && !invoice) {
    return <Card loading style={{ margin: 24 }} />
  }

  if (!invoice) {
    return (
      <div style={{ padding: 24 }}>
        <Empty description="Facture introuvable" />
      </div>
    )
  }

  const paidPercent = Math.min(
    100,
    invoice.totals.totalTtc !== '0'
      ? Math.round((parseFloat(invoice.paidAmount) / parseFloat(invoice.totals.totalTtc)) * 100)
      : 0
  )

  const isOverdue =
    invoice.dueDate &&
    dayjs(invoice.dueDate).isBefore(dayjs()) &&
    invoice.status !== 'PAID' &&
    invoice.status !== 'CANCELLED'

  const availableTransitions = getAvailableInvoiceTransitions(invoice.status)
  const canMarkAsPaid =
    invoice.payments.length > 0 &&
    parseFloat(invoice.paidAmount) >= parseFloat(invoice.totals.totalTtc)
  const statusOptions = availableTransitions
    .filter(status => status !== 'PAID' || canMarkAsPaid)
    .map(status => ({ value: status, label: getInvoiceStatusLabel(status) }))

  const linesColumns = [
    {
      title: 'N°',
      dataIndex: 'lineOrder',
      key: 'lineOrder',
      width: 50,
      render: (_: unknown, __: unknown, i: number) => i + 1,
    },
    { title: 'Désignation', dataIndex: ['product', 'designation'], key: 'designation' },
    {
      title: 'Unité',
      dataIndex: ['product', 'unitLabel'],
      key: 'unit',
      width: 80,
      align: 'center' as const,
    },
    {
      title: 'Qté',
      dataIndex: ['product', 'quantity'],
      key: 'qty',
      width: 80,
      align: 'right' as const,
    },
    {
      title: 'Prix HT',
      dataIndex: ['product', 'unitPrice'],
      key: 'unitPrice',
      width: 110,
      align: 'right' as const,
      render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
    },
    {
      title: 'Montant HT',
      dataIndex: 'lineTotal',
      key: 'lineTotal',
      width: 120,
      align: 'right' as const,
      render: (v: string) => (
        <strong>{formatMoney(parseFloat(v), currency, currencySymbol)}</strong>
      ),
    },
  ]

  const paymentsColumns = [
    {
      title: 'Date',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      render: (d: string) => dayjs(d).format('DD/MM/YYYY'),
    },
    {
      title: 'Montant',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right' as const,
      render: (v: string) => (
        <strong style={{ color: '#52c41a' }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </strong>
      ),
    },
    {
      title: 'Mode',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      render: (m: string) =>
        getPaymentMethodLabel(m as Parameters<typeof getPaymentMethodLabel>[0]),
    },
    {
      title: 'Référence',
      dataIndex: 'reference',
      key: 'reference',
      render: (v: string | null) => v ?? '—',
    },
    {
      title: 'Reçu',
      dataIndex: 'receiptUrl',
      key: 'receipt',
      render: (url: string | null) =>
        url ? (
          <a href={url} target="_blank" rel="noreferrer">
            <LinkOutlined /> Voir
          </a>
        ) : (
          '—'
        ),
    },
    {
      title: '',
      key: 'actions',
      width: 100,
      render: (_: unknown, record: InvoicePayment) => {
        if (invoice.status === 'CANCELLED') return null

        return (
          <Space size={4}>
            <Tooltip title="Modifier">
              <Button
                type="text"
                icon={<EditOutlined />}
                size="small"
                onClick={() => {
                  setEditingPayment(record)
                  setShowEditPayment(true)
                }}
              />
            </Tooltip>

            {invoice.status !== 'PAID' && (
              <Popconfirm
                title="Supprimer ce paiement ?"
                onConfirm={() => handleRemovePayment(record.id)}
                okText="Oui"
                cancelText="Non"
              >
                <Button type="text" icon={<DeleteOutlined />} danger size="small" />
              </Popconfirm>
            )}
          </Space>
        )
      },
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      {}
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          Retour
        </Button>
      </Space>

      {isOverdue && (
        <Alert
          message="Cette facture est en retard de paiement."
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Card
        title={
          <Space>
            <Title level={4} style={{ margin: 0 }}>
              {invoice.number}
            </Title>
            <Tag color={getInvoiceTypeColor(invoice.invoiceType)}>
              {getInvoiceTypeLabel(invoice.invoiceType)}
            </Tag>
            <Tag color={getInvoiceStatusColor(invoice.status)}>
              {getInvoiceStatusLabel(invoice.status)}
            </Tag>
          </Space>
        }
        extra={
          <Space>
            {availableTransitions.length > 0 && (
              <Button icon={<SwapOutlined />} onClick={() => setStatusModalOpen(true)}>
                Changer statut
              </Button>
            )}
            {invoice.invoiceType === 'PARENT' && invoice.status !== 'CANCELLED' && (
              <Button icon={<PlusOutlined />} onClick={() => setShowCreatePartial(true)}>
                Créer un acompte
              </Button>
            )}
            {invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && (
              <Button
                type="primary"
                icon={<DollarOutlined />}
                onClick={() => setShowAddPayment(true)}
              >
                Ajouter un paiement
              </Button>
            )}
            <Button icon={<FilePdfOutlined />} onClick={handleGeneratePdf}>
              {invoice.pdfUrl ? 'Ouvrir PDF' : 'Générer PDF'}
            </Button>
            {invoice.pdfUrl && (
              <Tooltip title="Régénérer le PDF">
                <Button icon={<ReloadOutlined />} onClick={handleRegeneratePdf} />
              </Tooltip>
            )}
            {invoice.status === 'DRAFT' && (
              <Popconfirm
                title="Supprimer cette facture ?"
                onConfirm={handleDelete}
                okText="Oui"
                cancelText="Non"
              >
                <Button danger icon={<DeleteOutlined />} />
              </Popconfirm>
            )}
          </Space>
        }
      >
        {}
        <Row gutter={24} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <Text type="secondary">Progression du paiement</Text>
            <Progress
              percent={paidPercent}
              status={paidPercent === 100 ? 'success' : isOverdue ? 'exception' : 'active'}
              style={{ marginTop: 4 }}
            />
          </Col>
          <Col span={5}>
            <Text type="secondary">Total TTC</Text>
            <div>
              <strong>
                {formatMoney(parseFloat(invoice.totals.totalTtc), currency, currencySymbol)}
              </strong>
            </div>
          </Col>
          <Col span={5}>
            <Text type="secondary">Payé</Text>
            <div>
              <strong style={{ color: '#52c41a' }}>
                {formatMoney(parseFloat(invoice.paidAmount), currency, currencySymbol)}
              </strong>
            </div>
          </Col>
          <Col span={5}>
            <Text type="secondary">Solde restant</Text>
            <div>
              <strong
                style={{ color: parseFloat(invoice.remainingAmount) > 0 ? '#faad14' : 'inherit' }}
              >
                {formatMoney(parseFloat(invoice.remainingAmount), currency, currencySymbol)}
              </strong>
            </div>
          </Col>
        </Row>

        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={[
            {
              key: 'details',
              label: 'Détails',
              children: (
                <Row gutter={24}>
                  <Col span={12}>
                    <Descriptions column={1} size="small" bordered>
                      <Descriptions.Item label="Client">{invoice.clientName}</Descriptions.Item>
                      {invoice.projectName && (
                        <Descriptions.Item label="Projet">{invoice.projectName}</Descriptions.Item>
                      )}
                      <Descriptions.Item label="Devis source">
                        <a onClick={() => navigate(`/devis/${invoice.quoteId}`)}>
                          {invoice.quoteNumber}
                        </a>
                      </Descriptions.Item>
                      {invoice.parentInvoiceNumber && (
                        <Descriptions.Item label="Facture parente">
                          <a onClick={() => navigate(`/factures/${invoice.parentInvoiceId}`)}>
                            {invoice.parentInvoiceNumber}
                          </a>
                        </Descriptions.Item>
                      )}
                      <Descriptions.Item label="Date d'émission">
                        {dayjs(invoice.issueDate).format('DD/MM/YYYY')}
                      </Descriptions.Item>
                      {invoice.dueDate && (
                        <Descriptions.Item label="Date d'échéance">
                          <span style={{ color: isOverdue ? '#ff4d4f' : 'inherit' }}>
                            {dayjs(invoice.dueDate).format('DD/MM/YYYY')}
                          </span>
                        </Descriptions.Item>
                      )}
                      {invoice.paymentTermsDays && (
                        <Descriptions.Item label="Conditions de paiement">
                          {invoice.paymentTermsDays} jours
                        </Descriptions.Item>
                      )}
                    </Descriptions>
                    {invoice.notes && (
                      <div style={{ marginTop: 16 }}>
                        <Text type="secondary">Notes</Text>
                        <div
                          style={{
                            marginTop: 4,
                            padding: 8,
                            background: '#fafafa',
                            borderRadius: 4,
                          }}
                        >
                          {invoice.notes}
                        </div>
                      </div>
                    )}
                  </Col>

                  <Col span={12}>
                    <Table
                      rowKey="id"
                      dataSource={invoice.lines.filter(
                        l => l.lineType === 'PRODUCT' || l.lineType === 'SERVICE'
                      )}
                      columns={linesColumns}
                      pagination={false}
                      size="small"
                    />
                    <Divider />
                    <Row justify="end">
                      <Col span={10}>
                        <Descriptions column={1} size="small" bordered>
                          <Descriptions.Item label="Total HT">
                            {formatMoney(
                              parseFloat(invoice.totals.totalHt),
                              currency,
                              currencySymbol
                            )}
                          </Descriptions.Item>
                          <Descriptions.Item label="TVA">
                            {formatMoney(
                              parseFloat(invoice.totals.taxTotal),
                              currency,
                              currencySymbol
                            )}
                          </Descriptions.Item>
                          <Descriptions.Item label={<strong>Total TTC</strong>}>
                            <strong>
                              {formatMoney(
                                parseFloat(invoice.totals.totalTtc),
                                currency,
                                currencySymbol
                              )}
                            </strong>
                          </Descriptions.Item>
                        </Descriptions>
                      </Col>
                    </Row>
                  </Col>
                </Row>
              ),
            },
            {
              key: 'payments',
              label: `Paiements (${invoice.payments.length})`,
              children: (
                <>
                  {invoice.payments.length === 0 ? (
                    <Empty description="Aucun paiement enregistré" />
                  ) : (
                    <Table
                      rowKey="id"
                      dataSource={invoice.payments}
                      columns={paymentsColumns}
                      pagination={false}
                      size="small"
                    />
                  )}
                </>
              ),
            },
            ...(invoice.invoiceType === 'PARENT'
              ? [
                  {
                    key: 'partials',
                    label: `Acomptes (${invoice.partialInvoicesSummary.length})`,
                    children:
                      invoice.partialInvoicesSummary.length === 0 ? (
                        <Empty description="Aucun acompte créé" />
                      ) : (
                        <Table
                          rowKey="id"
                          dataSource={invoice.partialInvoicesSummary}
                          pagination={false}
                          size="small"
                          columns={[
                            {
                              title: 'Numéro',
                              dataIndex: 'number',
                              key: 'number',
                              render: (n: string, r: { id: number }) => (
                                <a onClick={() => navigate(`/factures/${r.id}`)}>{n}</a>
                              ),
                            },
                            {
                              title: 'Statut',
                              dataIndex: 'status',
                              key: 'status',
                              render: (s: InvoiceStatusValue) => (
                                <Tag color={getInvoiceStatusColor(s)}>
                                  {getInvoiceStatusLabel(s)}
                                </Tag>
                              ),
                            },
                            {
                              title: 'Total TTC',
                              dataIndex: 'totalTtc',
                              key: 'totalTtc',
                              align: 'right' as const,
                              render: (v: string) =>
                                formatMoney(parseFloat(v), currency, currencySymbol),
                            },
                            {
                              title: 'Payé',
                              dataIndex: 'paidAmount',
                              key: 'paidAmount',
                              align: 'right' as const,
                              render: (v: string) =>
                                formatMoney(parseFloat(v), currency, currencySymbol),
                            },
                            {
                              title: 'Date',
                              dataIndex: 'issueDate',
                              key: 'issueDate',
                              render: (d: string) => dayjs(d).format('DD/MM/YYYY'),
                            },
                          ]}
                        />
                      ),
                  },
                ]
              : []),
            {
              key: 'costs',
              label: 'Coûts liés',
              children:
                linkedExpenses.length === 0 ? (
                  <Empty description="Aucune dépense liée à cette facture" />
                ) : (
                  <Table
                    rowKey="id"
                    size="small"
                    pagination={false}
                    dataSource={linkedExpenses}
                    columns={[
                      {
                        title: 'N°',
                        dataIndex: 'number',
                        key: 'number',
                        render: (v: string) => <strong>{v}</strong>,
                      },
                      {
                        title: 'Date',
                        dataIndex: 'date',
                        key: 'date',
                        render: (d: string) => dayjs(d).format('DD/MM/YYYY'),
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
                        render: (c: string) => (
                          <Tag
                            color={getExpenseCategoryColor(
                              c as Parameters<typeof getExpenseCategoryColor>[0]
                            )}
                          >
                            {getExpenseCategoryLabel(
                              c as Parameters<typeof getExpenseCategoryLabel>[0]
                            )}
                          </Tag>
                        ),
                      },
                      {
                        title: 'Fournisseur',
                        dataIndex: 'vendorName',
                        key: 'vendor',
                        render: (v: string | null) => v ?? '—',
                      },
                      {
                        title: 'Montant HT',
                        dataIndex: 'amount',
                        key: 'amount',
                        align: 'right' as const,
                        render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
                      },
                      {
                        title: 'TVA',
                        dataIndex: 'taxAmount',
                        key: 'tva',
                        align: 'right' as const,
                        render: (v: string) => formatMoney(parseFloat(v), currency, currencySymbol),
                      },
                      {
                        title: 'Paiement',
                        dataIndex: 'paymentMethod',
                        key: 'payment',
                        render: (m: string) =>
                          getPaymentMethodExpenseLabel(
                            m as Parameters<typeof getPaymentMethodExpenseLabel>[0]
                          ),
                      },
                    ]}
                  />
                ),
            },
            {
              key: 'history',
              label: (
                <span>
                  <HistoryOutlined /> Historique
                </span>
              ),
              children:
                history.length === 0 ? (
                  <Empty description="Aucun historique" />
                ) : (
                  <Timeline
                    items={history.map(entry => ({
                      key: entry.id,
                      color:
                        entry.eventType === 'PAYMENT_ADDED'
                          ? 'green'
                          : entry.eventType === 'STATUS_CHANGED'
                            ? 'blue'
                            : 'gray',
                      children: (
                        <div>
                          <Text strong>{entry.comment ?? entry.eventType}</Text>
                          <br />
                          {entry.oldStatus && entry.newStatus && (
                            <Text type="secondary">
                              {getInvoiceStatusLabel(entry.oldStatus)} →{' '}
                              {getInvoiceStatusLabel(entry.newStatus)}
                            </Text>
                          )}
                          <br />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {dayjs(entry.eventDate).format('DD/MM/YYYY HH:mm')}
                            {entry.createdBy && ` — ${entry.createdBy}`}
                          </Text>
                        </div>
                      ),
                    }))}
                  />
                ),
            },
          ]}
        />
      </Card>

      {}
      <Modal
        title="Changer le statut"
        open={statusModalOpen}
        onOk={handleStatusChange}
        onCancel={() => {
          setStatusModalOpen(false)
          setNewStatus(null)
          setStatusComment('')
        }}
        okText="Confirmer"
        cancelText="Annuler"
        okButtonProps={{ disabled: !newStatus }}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          {!canMarkAsPaid && availableTransitions.includes('PAID') && (
            <Alert
              type="info"
              showIcon
              message="Le statut 'Payee' est disponible apres ajout d'un paiement couvrant le total."
            />
          )}
          <Select
            style={{ width: '100%' }}
            placeholder="Sélectionner un statut"
            value={newStatus}
            onChange={v => setNewStatus(v)}
            options={statusOptions}
          />
          <Input.TextArea
            placeholder="Commentaire (optionnel)"
            value={statusComment}
            onChange={e => setStatusComment(e.target.value)}
            rows={2}
          />
        </Space>
      </Modal>

      {}
      <AddPaymentModal
        open={showAddPayment}
        invoiceId={invoice.id}
        remainingAmount={parseFloat(invoice.remainingAmount)}
        currencySymbol={currencySymbol}
        onClose={() => setShowAddPayment(false)}
      />

      <AddPaymentModal
        open={showEditPayment}
        invoiceId={invoice.id}
        remainingAmount={parseFloat(invoice.remainingAmount)}
        maxAmount={parseFloat(invoice.remainingAmount) + parseFloat(editingPayment?.amount ?? '0')}
        initialPayment={editingPayment}
        currencySymbol={currencySymbol}
        onClose={() => {
          setShowEditPayment(false)
          setEditingPayment(null)
        }}
      />

      {}
      {invoice.invoiceType === 'PARENT' && (
        <CreatePartialInvoiceModal
          open={showCreatePartial}
          parentInvoice={invoice}
          currencySymbol={currencySymbol}
          onClose={() => setShowCreatePartial(false)}
          onCreated={id => navigate(`/factures/${id}`)}
        />
      )}
    </div>
  )
}

export default InvoiceDetailsPage
