import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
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
  Progress,
  Popconfirm,
  Select,
  Modal,
  Input,
  message,
  Tooltip,
  Alert,
  Empty,
  Flex,
  Spin,
  theme,
  Divider,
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
  FileTextOutlined,
  FileExcelOutlined,
  ExportOutlined,
  InfoCircleOutlined,
  UnorderedListOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  WalletOutlined,
  AccountBookOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/fr'

dayjs.extend(relativeTime)
dayjs.locale('fr')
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
  type PaymentMethodValue,
} from '@redux/features/invoice'
import type { InvoiceLineDto } from '@redux/features/invoice/invoice.types'
import type { LineTypeValue } from '@redux/features/quote/quote.enums'
import type { ColumnsType } from 'antd/es/table'
import {
  fetchExpenses,
  getExpenseCategoryLabel,
  getExpenseCategoryColor,
  getPaymentMethodExpenseLabel,
  type ExpenseDto,
  type PaymentMethodExpenseValue,
} from '@redux/features/expense'
import * as XLSX from 'xlsx'
import { formatMoney } from './utils/formatters'
import AddPaymentModal from './components/AddPaymentModal'
import CreatePartialInvoiceModal from './components/CreatePartialInvoiceModal'
import Seo from '@/shared/layouts-components/seo/seo'
import { KpiCard, PageHero } from '@/components/ui'
import { EntityHistoryTimeline } from '@/components/entity-history'

const { Text, Title } = Typography

const LINE_TYPE_LABELS: Record<LineTypeValue, string> = {
  PRODUCT: 'Produit',
  SERVICE: 'Service',
  TEXT: 'Texte',
  SUBTOTAL: 'Sous-total',
  SECTION: 'Section',
}

const LINE_TYPE_TAG_COLORS: Record<LineTypeValue, string> = {
  PRODUCT: 'blue',
  SERVICE: 'green',
  TEXT: 'default',
  SUBTOTAL: 'orange',
  SECTION: 'purple',
}

const PAYMENT_METHOD_TAG_COLOR: Record<PaymentMethodValue, string> = {
  BANK_TRANSFER: 'geekblue',
  CASH: 'green',
  CHECK: 'orange',
  OTHER: 'default',
}

const EXPENSE_PAYMENT_TAG_COLOR: Record<PaymentMethodExpenseValue, string> = {
  BANK_TRANSFER: 'geekblue',
  CASH: 'green',
  CHECK: 'orange',
  OTHER: 'default',
}

function sortInvoiceLines(lines: InvoiceLineDto[]): InvoiceLineDto[] {
  return [...lines].sort((a, b) => a.lineOrder - b.lineOrder)
}

function lineHasExpandableDetail(record: InvoiceLineDto): boolean {
  if (record.lineType === 'SECTION' || record.lineType === 'TEXT') return false
  const p = record.product
  const m = record.metadata
  return !!(
    p.description?.trim() ||
    (p.discountRate && parseFloat(p.discountRate) > 0) ||
    (p.discountAmount && parseFloat(p.discountAmount) > 0) ||
    p.productReference?.trim() ||
    m?.section?.trim() ||
    m?.uniteOeuvre?.trim() ||
    m?.tempsEstime != null ||
    (m?.coefficient && String(m.coefficient).trim())
  )
}

const InvoiceInfoField: React.FC<{
  label: string
  children: React.ReactNode
}> = ({ label, children }) => {
  const { token } = theme.useToken()
  return (
    <div>
      <Text
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: token.colorTextSecondary,
          display: 'block',
          marginBottom: 6,
        }}
      >
        {label}
      </Text>
      <div>{children}</div>
    </div>
  )
}

function buildLinesWorkbook(lines: InvoiceLineDto[]) {
  const header = ['Type', 'Désignation', 'Qté', 'Unité', 'Prix HT', 'Montant HT'] as const
  const dataRows = lines.map(line => {
    const p = line.product
    const t = line.lineType
    const skipQty = t === 'SECTION' || t === 'TEXT' || t === 'SUBTOTAL'
    const qty = skipQty ? '' : p.quantity
    const unit = t === 'SECTION' || t === 'TEXT' ? '' : t === 'SUBTOTAL' ? '' : p.unitLabel
    const up = t === 'SECTION' || t === 'TEXT' ? '' : t === 'SUBTOTAL' ? '' : p.unitPrice
    const mt = line.lineTotal
    return [
      LINE_TYPE_LABELS[line.lineType] ?? line.lineType,
      p.designation ?? '',
      qty,
      unit,
      up,
      mt,
    ]
  })
  const aoa = [header, ...dataRows] as (string | number)[][]
  const ws = XLSX.utils.aoa_to_sheet(aoa)
  ws['!cols'] = [{ wch: 14 }, { wch: 44 }, { wch: 10 }, { wch: 10 }, { wch: 14 }, { wch: 16 }]
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Lignes facturées')
  return XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
}

const InvoiceDetailsPage: React.FC = () => {
  const { token } = theme.useToken()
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
  const sortedLinkedExpenses = useMemo(
    () => [...linkedExpenses].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf()),
    [linkedExpenses]
  )
  const linkedExpensesTotals = useMemo(() => {
    let totalHt = 0
    let totalTva = 0
    for (const e of linkedExpenses) {
      totalHt += parseFloat(e.amount) || 0
      totalTva += parseFloat(e.taxAmount) || 0
    }
    return { totalHt, totalTva, totalTtc: totalHt + totalTva }
  }, [linkedExpenses])

  const currency = settings?.tax?.currency ?? 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol ?? 'DH'
  const defaultVat = settings?.tax?.defaultVat ?? 20

  const [activeTab, setActiveTab] = useState('details')
  const [expensesLoaded, setExpensesLoaded] = useState(false)
  const [showAddPayment, setShowAddPayment] = useState(false)
  const [showEditPayment, setShowEditPayment] = useState(false)
  const [editingPayment, setEditingPayment] = useState<InvoicePayment | null>(null)
  const [showCreatePartial, setShowCreatePartial] = useState(false)
  const [statusModalOpen, setStatusModalOpen] = useState(false)
  const [newStatus, setNewStatus] = useState<InvoiceStatusValue | null>(null)
  const [statusComment, setStatusComment] = useState('')
  const [pdfFrameLoading, setPdfFrameLoading] = useState(false)
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null)

  useEffect(() => {
    if (id) {
      void dispatch(fetchInvoiceById(Number(id)))
    }
    return () => {
      dispatch(clearCurrentInvoice())
    }
  }, [id])

  useEffect(() => {
    let revoked = false
    if (!invoice?.pdfUrl) {
      setPdfBlobUrl(null)
      return
    }
    setPdfFrameLoading(true)
    fetch(invoice.pdfUrl)
      .then(r => {
        if (!r.ok) throw new Error('fetch failed')
        return r.blob()
      })
      .then(blob => {
        if (revoked) return
        const url = URL.createObjectURL(blob)
        setPdfBlobUrl(url)
        setPdfFrameLoading(false)
      })
      .catch(() => {
        if (!revoked) setPdfFrameLoading(false)
      })
    return () => {
      revoked = true
      setPdfBlobUrl(prev => {
        if (prev) URL.revokeObjectURL(prev)
        return null
      })
    }
  }, [invoice?.pdfUrl])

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
        .then(() => {
          setActiveTab('pdf-preview')
          message.success('PDF généré — voir l’onglet Aperçu PDF')
        })
        .catch(() => message.error('Erreur lors de la génération du PDF'))
    }
  }

  const handleRegeneratePdf = () => {
    if (!invoice) return
    setPdfFrameLoading(true)
    dispatch(regenerateInvoicePdf(invoice.id))
      .unwrap()
      .then(() => {
        setActiveTab('pdf-preview')
        message.success('PDF régénéré')
      })
      .catch(() => {
        message.error('Erreur lors de la régénération du PDF')
        setPdfFrameLoading(false)
      })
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

  const sortedPayments = useMemo(() => {
    if (!invoice) return [] as InvoicePayment[]
    return [...invoice.payments].sort(
      (a, b) => dayjs(b.paymentDate).valueOf() - dayjs(a.paymentDate).valueOf()
    )
  }, [invoice])

  const canRecordPayment = !!invoice && invoice.status !== 'PAID' && invoice.status !== 'CANCELLED'

  if (loading && !invoice) {
    return (
      <div className="erp-page-shell" style={{ paddingTop: 48, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="erp-page-shell">
        <Card
          style={{
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
            boxShadow: token.boxShadowTertiary,
          }}
        >
          <Text type="secondary">Facture introuvable</Text>
          <div style={{ marginTop: 16 }}>
            <Button type="primary" onClick={() => void navigate('/factures')}>
              Retour à la liste
            </Button>
          </div>
        </Card>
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

  const sortedLines = sortInvoiceLines(invoice.lines)

  const handleExportLinesExcel = () => {
    const buf = buildLinesWorkbook(sortedLines)
    const blob = new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `facture-${invoice.number.replace(/[^\w.-]+/g, '_')}-lignes.xlsx`
    a.click()
    URL.revokeObjectURL(url)
    message.success('Fichier Excel téléchargé')
  }

  const linesColumns: ColumnsType<InvoiceLineDto> = [
    {
      title: 'N°',
      key: 'idx',
      width: 44,
      align: 'center' as const,
      render: (_: unknown, record: InvoiceLineDto, index: number) => {
        if (record.lineType !== 'PRODUCT' && record.lineType !== 'SERVICE') return '—'
        const before = sortedLines
          .slice(0, index)
          .filter(l => l.lineType === 'PRODUCT' || l.lineType === 'SERVICE').length
        return before + 1
      },
    },
    {
      title: 'Type',
      key: 'lineType',
      width: 96,
      render: (t: LineTypeValue) => (
        <Tag
          color={LINE_TYPE_TAG_COLORS[t] ?? 'default'}
          bordered={false}
          style={{ fontWeight: 500, marginInlineEnd: 0 }}
        >
          {LINE_TYPE_LABELS[t] ?? t}
        </Tag>
      ),
      dataIndex: 'lineType',
    },
    {
      title: 'Désignation',
      key: 'designation',
      ellipsis: true,
      render: (_: unknown, record: InvoiceLineDto) => {
        const d = record.product.designation ?? '—'
        if (record.lineType === 'SECTION') {
          return (
            <Text strong style={{ fontSize: 14 }}>
              {d}
            </Text>
          )
        }
        if (record.lineType === 'TEXT') {
          return <Text type="secondary">{d}</Text>
        }
        if (record.lineType === 'SUBTOTAL') {
          return <Text strong>{d}</Text>
        }
        return d
      },
    },
    {
      title: 'Unité',
      key: 'unit',
      width: 72,
      align: 'center' as const,
      render: (_: unknown, record: InvoiceLineDto) =>
        record.lineType === 'SECTION' ||
        record.lineType === 'TEXT' ||
        record.lineType === 'SUBTOTAL'
          ? '—'
          : (record.product.unitLabel ?? '—'),
    },
    {
      title: 'Qté',
      key: 'qty',
      width: 72,
      align: 'right' as const,
      render: (_: unknown, record: InvoiceLineDto) =>
        record.lineType === 'SECTION' ||
        record.lineType === 'TEXT' ||
        record.lineType === 'SUBTOTAL'
          ? '—'
          : record.product.quantity,
    },
    {
      title: 'Prix HT',
      key: 'unitPrice',
      width: 108,
      align: 'right' as const,
      render: (_: unknown, record: InvoiceLineDto) =>
        record.lineType === 'SECTION' ||
        record.lineType === 'TEXT' ||
        record.lineType === 'SUBTOTAL'
          ? '—'
          : formatMoney(parseFloat(record.product.unitPrice), currency, currencySymbol),
    },
    {
      title: 'Montant HT',
      key: 'lineTotal',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: InvoiceLineDto) => {
        if (record.lineType === 'SECTION' || record.lineType === 'TEXT') return '—'
        const v = parseFloat(record.lineTotal)
        return (
          <Text strong style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatMoney(v, currency, currencySymbol)}
          </Text>
        )
      },
    },
  ]

  const paymentsColumns: ColumnsType<InvoicePayment> = [
    {
      title: 'Date',
      dataIndex: 'paymentDate',
      key: 'paymentDate',
      width: 118,
      render: (d: string) => (
        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>{dayjs(d).format('DD/MM/YYYY')}</Text>
      ),
    },
    {
      title: 'Montant',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right' as const,
      width: 128,
      render: (v: string) => (
        <Text strong style={{ color: token.colorSuccess, fontVariantNumeric: 'tabular-nums' }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </Text>
      ),
    },
    {
      title: 'Mode',
      dataIndex: 'paymentMethod',
      key: 'paymentMethod',
      width: 130,
      render: (m: string) => {
        const key = m as PaymentMethodValue
        return (
          <Tag
            color={PAYMENT_METHOD_TAG_COLOR[key] ?? 'default'}
            bordered={false}
            style={{ fontWeight: 500, marginInlineEnd: 0 }}
          >
            {getPaymentMethodLabel(key)}
          </Tag>
        )
      },
    },
    {
      title: 'Référence',
      dataIndex: 'reference',
      key: 'reference',
      ellipsis: true,
      render: (v: string | null) => (v?.trim() ? v : '—'),
    },
    {
      title: 'Justificatif',
      dataIndex: 'receiptUrl',
      key: 'receipt',
      width: 100,
      render: (url: string | null) =>
        url ? (
          <a href={url} target="_blank" rel="noreferrer">
            <LinkOutlined /> Voir
          </a>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: '',
      key: 'actions',
      width: 96,
      align: 'right' as const,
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

  const linkedExpensesColumns: ColumnsType<ExpenseDto> = [
    {
      title: 'N°',
      dataIndex: 'number',
      key: 'number',
      width: 102,
      render: (v: string) => (
        <Text strong style={{ fontVariantNumeric: 'tabular-nums' }}>
          {v}
        </Text>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      width: 110,
      render: (d: string) => (
        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>{dayjs(d).format('DD/MM/YYYY')}</Text>
      ),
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
      width: 130,
      render: (c: string) => (
        <Tag
          color={getExpenseCategoryColor(c as Parameters<typeof getExpenseCategoryColor>[0])}
          bordered={false}
          style={{ fontWeight: 500, margin: 0 }}
        >
          {getExpenseCategoryLabel(c as Parameters<typeof getExpenseCategoryLabel>[0])}
        </Tag>
      ),
    },
    {
      title: 'Fournisseur',
      dataIndex: 'vendorName',
      key: 'vendor',
      width: 120,
      ellipsis: true,
      render: (v: string | null) => (v?.trim() ? v : '—'),
    },
    {
      title: 'Montant HT',
      dataIndex: 'amount',
      key: 'amount',
      width: 116,
      align: 'right' as const,
      render: (v: string) => (
        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </Text>
      ),
    },
    {
      title: 'TVA',
      dataIndex: 'taxAmount',
      key: 'tva',
      width: 100,
      align: 'right' as const,
      render: (v: string) => (
        <Text type="secondary" style={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatMoney(parseFloat(v), currency, currencySymbol)}
        </Text>
      ),
    },
    {
      title: 'Paiement',
      dataIndex: 'paymentMethod',
      key: 'payment',
      width: 118,
      render: (m: string) => {
        const p = m as PaymentMethodExpenseValue
        return (
          <Tag
            color={EXPENSE_PAYMENT_TAG_COLOR[p] ?? 'default'}
            bordered={false}
            style={{ fontWeight: 500, margin: 0 }}
          >
            {getPaymentMethodExpenseLabel(p)}
          </Tag>
        )
      },
    },
  ]

  const lineCount = sortedLines.length
  const dueKpiValue = invoice.dueDate ? dayjs(invoice.dueDate).format('DD/MM/YYYY') : '—'
  const dueKpiFootnote =
    invoice.dueDate && !isOverdue && invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' ? (
      <Text type="secondary" style={{ fontSize: 12 }}>
        {dayjs(invoice.dueDate).fromNow()}
      </Text>
    ) : isOverdue ? (
      <Text type="secondary" style={{ fontSize: 12 }}>
        En retard
      </Text>
    ) : undefined

  const cardTitleStyle = {
    background: token.colorFillAlter,
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }
  const shellCardStyle: React.CSSProperties = {
    borderRadius: token.borderRadiusLG,
    borderColor: token.colorBorderSecondary,
    boxShadow: token.boxShadowTertiary,
  }

  return (
    <div className="erp-page-shell invoice-detail-print" style={{ maxWidth: 1280 }}>
      <Seo title={`Facture ${invoice.number}`} />
      <PageHero eyebrow="FACTURE" title={invoice.number} subtitle={invoice.subject} />

      <Card
        size="small"
        className="erp-print-hide"
        style={{
          marginBottom: 16,
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          background: token.colorBgContainer,
          boxShadow: token.boxShadowTertiary,
        }}
        styles={{
          body: {
            padding: '12px 16px',
            background: `linear-gradient(180deg, ${token.colorFillAlter} 0%, ${token.colorBgContainer} 100%)`,
          },
        }}
      >
        <Flex gap={16} align="center" justify="space-between" wrap="wrap">
          <Space size={12} align="center" wrap>
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
              Retour
            </Button>
            <Divider type="vertical" style={{ height: 22, margin: 0 }} />
            <Tag
              color={getInvoiceTypeColor(invoice.invoiceType)}
              bordered={false}
              style={{ fontSize: 13, padding: '4px 11px', fontWeight: 600, margin: 0 }}
            >
              {getInvoiceTypeLabel(invoice.invoiceType)}
            </Tag>
            <Tag
              color={getInvoiceStatusColor(invoice.status)}
              bordered={false}
              style={{ fontSize: 13, padding: '4px 11px', fontWeight: 600, margin: 0 }}
            >
              {getInvoiceStatusLabel(invoice.status)}
            </Tag>
          </Space>
          <Flex
            gap={10}
            wrap="wrap"
            align="center"
            justify="flex-end"
            style={{ flex: '1 1 280px' }}
          >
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
          </Flex>
        </Flex>
      </Card>

      {isOverdue && (
        <Alert
          message="Cette facture est en retard de paiement."
          type="warning"
          showIcon
          style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
        />
      )}

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="primary"
            title="Total TTC"
            value={formatMoney(parseFloat(invoice.totals.totalTtc), currency, currencySymbol)}
            icon={<DollarOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone={isOverdue ? 'danger' : invoice.dueDate ? 'warning' : 'default'}
            title="Échéance"
            value={dueKpiValue}
            icon={<CalendarOutlined />}
            footnote={dueKpiFootnote}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="success"
            title="Payé"
            value={formatMoney(parseFloat(invoice.paidAmount), currency, currencySymbol)}
            icon={<CheckCircleOutlined />}
            footnote={
              <Progress
                percent={paidPercent}
                size="small"
                status={paidPercent === 100 ? 'success' : isOverdue ? 'exception' : 'active'}
                strokeColor={{ '0%': token.colorSuccess, '100%': token.colorSuccess }}
              />
            }
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone={parseFloat(invoice.remainingAmount) > 0 ? 'warning' : 'default'}
            title="Reste dû"
            value={formatMoney(parseFloat(invoice.remainingAmount), currency, currencySymbol)}
            icon={<FileTextOutlined />}
            footnote={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {lineCount} ligne{lineCount !== 1 ? 's' : ''}
              </Text>
            }
          />
        </Col>
      </Row>

      <Card style={shellCardStyle}>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={[
            {
              key: 'details',
              label: (
                <span>
                  <InfoCircleOutlined /> Détails
                </span>
              ),
              children: (
                <Space direction="vertical" size={16} style={{ width: '100%' }}>
                  <Card
                    size="small"
                    styles={{
                      header: cardTitleStyle,
                      body: { paddingBlock: 12, paddingInline: 16 },
                    }}
                    title={
                      <Space>
                        <InfoCircleOutlined style={{ color: token.colorPrimary }} />
                        <span style={{ fontWeight: 600 }}>Informations générales</span>
                      </Space>
                    }
                    style={shellCardStyle}
                  >
                    <div
                      className="erp-invoice-info-grid"
                      style={{
                        border: `1px solid ${token.colorBorder}`,
                        borderRadius: token.borderRadiusLG,
                        background: token.colorFillAlter,
                        padding: 16,
                      }}
                    >
                      <Row
                        gutter={[16, 16]}
                        className="erp-invoice-info-row erp-invoice-info-row--pair"
                      >
                        <Col xs={24} md={12}>
                          <InvoiceInfoField label="Client">
                            <Link to={`/clients/${invoice.clientId}`}>
                              <Text strong>{invoice.clientName ?? '—'}</Text>
                            </Link>
                          </InvoiceInfoField>
                        </Col>
                        <Col xs={24} md={12}>
                          <InvoiceInfoField label="Projet">
                            {invoice.projectId ? (
                              <Link to={`/projects/${invoice.projectId}`}>
                                <Text strong>
                                  {invoice.projectName ?? `Projet #${invoice.projectId}`}
                                </Text>
                              </Link>
                            ) : (
                              <Text type="secondary" italic>
                                Aucun projet lié
                              </Text>
                            )}
                          </InvoiceInfoField>
                        </Col>
                      </Row>
                      <Row
                        gutter={[16, 16]}
                        className="erp-invoice-info-row erp-invoice-info-row--pair"
                      >
                        <Col xs={24} md={12}>
                          <InvoiceInfoField label="N° de facture">
                            <Space align="center" wrap size={8}>
                              <span
                                style={{
                                  fontSize: 17,
                                  fontWeight: 700,
                                  color: token.colorPrimary,
                                  fontVariantNumeric: 'tabular-nums',
                                  wordBreak: 'break-word',
                                }}
                              >
                                {invoice.number}
                              </span>
                              <Tag bordered={false} style={{ marginInlineEnd: 0 }}>
                                v{invoice.version}
                              </Tag>
                            </Space>
                          </InvoiceInfoField>
                        </Col>
                        <Col xs={24} md={12}>
                          <InvoiceInfoField label="Devis d'origine">
                            <Link to={`/devis/${invoice.quoteId}`}>{invoice.quoteNumber}</Link>
                          </InvoiceInfoField>
                        </Col>
                      </Row>
                      <Row gutter={[16, 16]} className="erp-invoice-info-row">
                        <Col span={24}>
                          <InvoiceInfoField label="Objet de la facture">
                            <Text style={{ lineHeight: 1.55 }}>{invoice.subject}</Text>
                          </InvoiceInfoField>
                        </Col>
                      </Row>
                      {invoice.dueDate ? (
                        <Row
                          gutter={[16, 16]}
                          className="erp-invoice-info-row erp-invoice-info-row--pair"
                        >
                          <Col xs={24} md={12}>
                            <InvoiceInfoField label="Date d'émission">
                              <Space direction="vertical" size={4}>
                                <Text
                                  strong
                                  style={{ fontVariantNumeric: 'tabular-nums', fontSize: 15 }}
                                >
                                  {dayjs(invoice.issueDate).format('DD/MM/YYYY')}
                                </Text>
                                <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.45 }}>
                                  {dayjs(invoice.issueDate).fromNow()}
                                </Text>
                              </Space>
                            </InvoiceInfoField>
                          </Col>
                          <Col xs={24} md={12}>
                            <InvoiceInfoField label="Date d'échéance">
                              <Space direction="vertical" size={4}>
                                <Text
                                  strong
                                  style={{
                                    fontVariantNumeric: 'tabular-nums',
                                    fontSize: 15,
                                    color: isOverdue ? token.colorError : undefined,
                                  }}
                                >
                                  {dayjs(invoice.dueDate).format('DD/MM/YYYY')}
                                </Text>
                                <Text
                                  type={isOverdue ? 'danger' : 'secondary'}
                                  style={{ fontSize: 12, lineHeight: 1.45 }}
                                >
                                  {isOverdue
                                    ? 'En retard de paiement'
                                    : dayjs(invoice.dueDate).fromNow()}
                                </Text>
                              </Space>
                            </InvoiceInfoField>
                          </Col>
                        </Row>
                      ) : (
                        <Row gutter={[16, 16]} className="erp-invoice-info-row">
                          <Col span={24}>
                            <InvoiceInfoField label="Date d'émission">
                              <Space direction="vertical" size={4}>
                                <Text
                                  strong
                                  style={{ fontVariantNumeric: 'tabular-nums', fontSize: 15 }}
                                >
                                  {dayjs(invoice.issueDate).format('DD/MM/YYYY')}
                                </Text>
                                <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.45 }}>
                                  {dayjs(invoice.issueDate).fromNow()}
                                </Text>
                              </Space>
                            </InvoiceInfoField>
                          </Col>
                        </Row>
                      )}
                      {invoice.paymentTermsDays != null && invoice.parentInvoiceNumber && (
                        <Row
                          gutter={[16, 16]}
                          className="erp-invoice-info-row erp-invoice-info-row--pair"
                        >
                          <Col xs={24} md={12}>
                            <InvoiceInfoField label="Conditions de paiement">
                              <Space direction="vertical" size={4}>
                                <Text strong style={{ fontSize: 15 }}>
                                  {invoice.paymentTermsDays} jour
                                  {invoice.paymentTermsDays !== 1 ? 's' : ''}
                                </Text>
                                <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.45 }}>
                                  À compter de la date d&apos;émission
                                </Text>
                              </Space>
                            </InvoiceInfoField>
                          </Col>
                          <Col xs={24} md={12}>
                            <InvoiceInfoField label="Facture parente (acomptes)">
                              <Link to={`/factures/${invoice.parentInvoiceId}`}>
                                {invoice.parentInvoiceNumber}
                              </Link>
                            </InvoiceInfoField>
                          </Col>
                        </Row>
                      )}
                      {invoice.paymentTermsDays != null && !invoice.parentInvoiceNumber && (
                        <Row gutter={[16, 16]} className="erp-invoice-info-row">
                          <Col span={24}>
                            <InvoiceInfoField label="Conditions de paiement">
                              <Space direction="vertical" size={4}>
                                <Text strong style={{ fontSize: 15 }}>
                                  {invoice.paymentTermsDays} jour
                                  {invoice.paymentTermsDays !== 1 ? 's' : ''}
                                </Text>
                                <Text type="secondary" style={{ fontSize: 12, lineHeight: 1.45 }}>
                                  À compter de la date d&apos;émission
                                </Text>
                              </Space>
                            </InvoiceInfoField>
                          </Col>
                        </Row>
                      )}
                      {invoice.paymentTermsDays == null && invoice.parentInvoiceNumber && (
                        <Row gutter={[16, 16]} className="erp-invoice-info-row">
                          <Col span={24}>
                            <InvoiceInfoField label="Facture parente (acomptes)">
                              <Link to={`/factures/${invoice.parentInvoiceId}`}>
                                {invoice.parentInvoiceNumber}
                              </Link>
                            </InvoiceInfoField>
                          </Col>
                        </Row>
                      )}
                    </div>
                    {invoice.notes && (
                      <div style={{ marginTop: 16 }}>
                        <Text type="secondary">Notes</Text>
                        <div
                          style={{
                            marginTop: 4,
                            padding: 12,
                            background: token.colorFillAlter,
                            borderRadius: token.borderRadiusLG,
                            border: `1px solid ${token.colorBorderSecondary}`,
                          }}
                        >
                          {invoice.notes}
                        </div>
                      </div>
                    )}
                  </Card>

                  <Row gutter={[16, 16]}>
                    <Col xs={24}>
                      <Card
                        size="small"
                        styles={{ header: cardTitleStyle }}
                        title={
                          <Space>
                            <UnorderedListOutlined style={{ color: token.colorPrimary }} />
                            <span style={{ fontWeight: 600 }}>Lignes facturées</span>
                            <Tag bordered={false} style={{ marginInlineStart: 8 }}>
                              {sortedLines.length}
                            </Tag>
                          </Space>
                        }
                        extra={
                          <Button
                            className="erp-print-hide"
                            type="default"
                            icon={<FileExcelOutlined />}
                            onClick={handleExportLinesExcel}
                          >
                            Télécharger Excel
                          </Button>
                        }
                        style={shellCardStyle}
                      >
                        <Table<InvoiceLineDto>
                          className="erp-invoice-detail-lines-table"
                          rowKey={(r, i) => String(r.id ?? `line-${r.lineOrder}-${i}`)}
                          dataSource={sortedLines}
                          columns={linesColumns}
                          pagination={false}
                          size="middle"
                          scroll={{ x: 'max-content' }}
                          sticky
                          locale={{
                            emptyText: (
                              <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="Aucune ligne"
                              />
                            ),
                          }}
                          onRow={record => ({
                            style:
                              record.lineType === 'SECTION'
                                ? { background: token.colorPrimaryBg, fontWeight: 600 }
                                : record.lineType === 'TEXT'
                                  ? { background: token.colorFillQuaternary }
                                  : undefined,
                          })}
                          expandable={{
                            expandedRowRender: record => {
                              if (!lineHasExpandableDetail(record)) return null
                              const p = record.product
                              const m = record.metadata
                              return (
                                <div
                                  style={{
                                    padding: '4px 8px 12px 12px',
                                    borderLeft: `3px solid ${token.colorPrimary}`,
                                    marginLeft: 8,
                                    background: token.colorFillAlter,
                                    borderRadius: token.borderRadius,
                                  }}
                                >
                                  <Space
                                    direction="vertical"
                                    size="small"
                                    style={{ width: '100%' }}
                                  >
                                    {p.productReference ? (
                                      <Text type="secondary">
                                        Réf. <Text code>{p.productReference}</Text>
                                      </Text>
                                    ) : null}
                                    {p.description ? <Text>{p.description}</Text> : null}
                                    {(p.discountRate && parseFloat(p.discountRate) > 0) ||
                                    (p.discountAmount && parseFloat(p.discountAmount) > 0) ? (
                                      <Text type="secondary">
                                        Remise
                                        {p.discountRate ? ` ${p.discountRate}%` : ''}
                                        {p.discountAmount
                                          ? ` · ${formatMoney(parseFloat(p.discountAmount), currency, currencySymbol)}`
                                          : ''}
                                      </Text>
                                    ) : null}
                                    {m?.section ? (
                                      <Text type="secondary">Section: {m.section}</Text>
                                    ) : null}
                                    {m?.uniteOeuvre ? (
                                      <Text type="secondary">
                                        Unité d&apos;œuvre: {m.uniteOeuvre}
                                      </Text>
                                    ) : null}
                                    {m?.tempsEstime != null ? (
                                      <Text type="secondary">Temps estimé: {m.tempsEstime} h</Text>
                                    ) : null}
                                    {m?.coefficient ? (
                                      <Text type="secondary">Coefficient: {m.coefficient}</Text>
                                    ) : null}
                                  </Space>
                                </div>
                              )
                            },
                            rowExpandable: record => lineHasExpandableDetail(record),
                          }}
                        />
                      </Card>
                    </Col>
                    <Col xs={24}>
                      <Flex justify="flex-end">
                        <div style={{ width: '100%', maxWidth: 360 }}>
                          <Card
                            size="small"
                            style={{
                              borderRadius: token.borderRadiusLG,
                              borderColor: token.colorPrimary,
                              background: token.colorPrimaryBg,
                              boxShadow: token.boxShadowTertiary,
                            }}
                            title={
                              <Space>
                                <DollarOutlined style={{ color: token.colorPrimary }} />
                                <Title level={5} style={{ margin: 0 }}>
                                  Montants
                                </Title>
                              </Space>
                            }
                          >
                            <Descriptions
                              column={1}
                              size="small"
                              styles={{
                                label: { color: token.colorTextSecondary, fontWeight: 500 },
                                content: { fontVariantNumeric: 'tabular-nums' },
                              }}
                            >
                              <Descriptions.Item label="Total HT">
                                {formatMoney(
                                  parseFloat(invoice.totals.totalHt),
                                  currency,
                                  currencySymbol
                                )}
                              </Descriptions.Item>
                              <Descriptions.Item label={`TVA (${defaultVat}%)`}>
                                {formatMoney(
                                  parseFloat(invoice.totals.taxTotal),
                                  currency,
                                  currencySymbol
                                )}
                              </Descriptions.Item>
                              <Descriptions.Item label="Total TTC">
                                <Text
                                  strong
                                  style={{
                                    fontSize: 18,
                                    color: token.colorPrimary,
                                    fontVariantNumeric: 'tabular-nums',
                                  }}
                                >
                                  {formatMoney(
                                    parseFloat(invoice.totals.totalTtc),
                                    currency,
                                    currencySymbol
                                  )}
                                </Text>
                              </Descriptions.Item>
                            </Descriptions>
                          </Card>
                        </div>
                      </Flex>
                    </Col>
                  </Row>
                </Space>
              ),
            },
            {
              key: 'pdf-preview',
              label: (
                <span>
                  <FilePdfOutlined /> Aperçu PDF
                </span>
              ),
              children: (
                <div style={{ maxWidth: 960, margin: '0 auto' }}>
                  {invoice.pdfUrl ? (
                    <>
                      <Space wrap style={{ marginBottom: 12 }} className="erp-print-hide">
                        <Button
                          type="primary"
                          icon={<ExportOutlined />}
                          onClick={() => window.open(invoice.pdfUrl!, '_blank')}
                        >
                          Ouvrir dans un nouvel onglet
                        </Button>
                        <Tooltip title="Recalcule le PDF côté serveur">
                          <Button icon={<ReloadOutlined />} onClick={handleRegeneratePdf}>
                            Régénérer le PDF
                          </Button>
                        </Tooltip>
                      </Space>
                      <Card
                        style={{
                          borderColor: token.colorBorderSecondary,
                          overflow: 'hidden',
                          boxShadow: token.boxShadowTertiary,
                        }}
                        styles={{ body: { padding: 0 } }}
                      >
                        <div
                          style={{
                            position: 'relative',
                            minHeight: 560,
                            height: 'min(70vh, 900px)',
                            background: token.colorFillAlter,
                          }}
                        >
                          {pdfFrameLoading ? (
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 1,
                                background: token.colorFillAlter,
                              }}
                            >
                              <Spin size="large" tip="Chargement du PDF…" />
                            </div>
                          ) : null}
                          <iframe
                            key={pdfBlobUrl ?? invoice.pdfUrl}
                            title={`Aperçu PDF — ${invoice.number}`}
                            src={pdfBlobUrl ?? undefined}
                            onLoad={() => setPdfFrameLoading(false)}
                            style={{
                              width: '100%',
                              height: '100%',
                              minHeight: 560,
                              border: 'none',
                              display: 'block',
                            }}
                          />
                        </div>
                      </Card>
                      <Text
                        type="secondary"
                        style={{ display: 'block', marginTop: 12, fontSize: 12 }}
                      >
                        Aperçu intégré (comme sur les écrans de mise en forme type Invoice Ninja).
                        Si le document ne s&apos;affiche pas, utilisez « Ouvrir dans un nouvel
                        onglet » — certains hébergeurs bloquent l&apos;affichage dans un cadre
                        (en-têtes <Text code>X-Frame-Options</Text>).
                      </Text>
                    </>
                  ) : (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <>
                          Aucun PDF pour cette facture. Générez-le pour voir l&apos;aperçu ici, ou
                          utilisez le bouton « Générer PDF » dans la barre d&apos;actions ci-dessus.
                        </>
                      }
                    >
                      <Button type="primary" icon={<FilePdfOutlined />} onClick={handleGeneratePdf}>
                        Générer le PDF
                      </Button>
                    </Empty>
                  )}
                </div>
              ),
            },
            {
              key: 'payments',
              label: (
                <span>
                  <WalletOutlined style={{ marginRight: 6 }} />
                  Paiements
                  <Tag style={{ marginInlineStart: 8 }} bordered={false}>
                    {invoice.payments.length}
                  </Tag>
                </span>
              ),
              children: (
                <div>
                  {invoice.payments.length > 0 && (
                    <Flex
                      justify="space-between"
                      align="center"
                      wrap="wrap"
                      gap={12}
                      style={{
                        marginBottom: 14,
                        padding: '10px 14px',
                        borderRadius: token.borderRadiusLG,
                        background: token.colorFillAlter,
                        border: `1px solid ${token.colorBorderSecondary}`,
                      }}
                    >
                      <Space size="small" wrap align="center">
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          {invoice.payments.length} versement
                          {invoice.payments.length > 1 ? 's' : ''}
                        </Text>
                        <Text type="secondary">·</Text>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          Total payé
                        </Text>
                        <Text
                          strong
                          style={{
                            color: token.colorSuccess,
                            fontVariantNumeric: 'tabular-nums',
                            fontSize: 14,
                          }}
                        >
                          {formatMoney(parseFloat(invoice.paidAmount), currency, currencySymbol)}
                        </Text>
                        {parseFloat(invoice.remainingAmount) > 0 && (
                          <>
                            <Text type="secondary">·</Text>
                            <Text type="secondary" style={{ fontSize: 13 }}>
                              Reste dû
                            </Text>
                            <Text
                              strong
                              style={{
                                color: token.colorWarning,
                                fontVariantNumeric: 'tabular-nums',
                                fontSize: 14,
                              }}
                            >
                              {formatMoney(
                                parseFloat(invoice.remainingAmount),
                                currency,
                                currencySymbol
                              )}
                            </Text>
                          </>
                        )}
                      </Space>
                      {canRecordPayment && parseFloat(invoice.remainingAmount) > 0 && (
                        <Button
                          type="primary"
                          size="small"
                          icon={<PlusOutlined />}
                          onClick={() => setShowAddPayment(true)}
                        >
                          Nouveau versement
                        </Button>
                      )}
                    </Flex>
                  )}
                  {invoice.payments.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <span>
                          <Text>Aucun paiement enregistré pour cette facture.</Text>
                          {canRecordPayment && parseFloat(invoice.remainingAmount) > 0 && (
                            <Text type="secondary" style={{ display: 'block', marginTop: 8 }}>
                              Enregistrez un encaissement pour suivre l&apos;avancement du
                              règlement.
                            </Text>
                          )}
                        </span>
                      }
                    >
                      {canRecordPayment && (
                        <Button
                          type="primary"
                          size="large"
                          icon={<DollarOutlined />}
                          onClick={() => setShowAddPayment(true)}
                        >
                          Ajouter un paiement
                        </Button>
                      )}
                    </Empty>
                  ) : (
                    <Table<InvoicePayment>
                      className="erp-invoice-payments-table"
                      rowKey="id"
                      dataSource={sortedPayments}
                      columns={paymentsColumns}
                      pagination={false}
                      size="middle"
                    />
                  )}
                </div>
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
              label: (
                <span>
                  <AccountBookOutlined style={{ marginRight: 6 }} />
                  Coûts liés
                  <Tag style={{ marginInlineStart: 8 }} bordered={false}>
                    {linkedExpenses.length}
                  </Tag>
                </span>
              ),
              children: (
                <div>
                  {linkedExpenses.length > 0 && (
                    <Flex
                      justify="space-between"
                      align="center"
                      wrap="wrap"
                      gap={12}
                      style={{
                        marginBottom: 14,
                        padding: '10px 14px',
                        borderRadius: token.borderRadiusLG,
                        background: token.colorFillAlter,
                        border: `1px solid ${token.colorBorderSecondary}`,
                      }}
                    >
                      <Space size="small" wrap align="center">
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          {linkedExpenses.length} dépense{linkedExpenses.length > 1 ? 's' : ''}
                        </Text>
                        <Text type="secondary">·</Text>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          Total HT
                        </Text>
                        <Text strong style={{ fontVariantNumeric: 'tabular-nums', fontSize: 14 }}>
                          {formatMoney(linkedExpensesTotals.totalHt, currency, currencySymbol)}
                        </Text>
                        <Text type="secondary">·</Text>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          TVA
                        </Text>
                        <Text
                          type="secondary"
                          style={{ fontVariantNumeric: 'tabular-nums', fontSize: 14 }}
                        >
                          {formatMoney(linkedExpensesTotals.totalTva, currency, currencySymbol)}
                        </Text>
                        <Text type="secondary">·</Text>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          TTC
                        </Text>
                        <Text
                          strong
                          style={{
                            color: token.colorPrimary,
                            fontVariantNumeric: 'tabular-nums',
                            fontSize: 14,
                          }}
                        >
                          {formatMoney(linkedExpensesTotals.totalTtc, currency, currencySymbol)}
                        </Text>
                      </Space>
                      <Button
                        type="default"
                        size="small"
                        onClick={() => void navigate('/depenses')}
                      >
                        Liste des dépenses
                      </Button>
                    </Flex>
                  )}
                  {linkedExpenses.length === 0 ? (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <span>
                          <Text>
                            Aucune dépense n’est associée à cette facture. Liez un achat à la
                            facture depuis l’écran Dépenses pour suivre le coût.
                          </Text>
                        </span>
                      }
                    >
                      <Button
                        type="primary"
                        icon={<AccountBookOutlined />}
                        onClick={() => void navigate('/depenses')}
                      >
                        Ouvrir les dépenses
                      </Button>
                    </Empty>
                  ) : (
                    <Table<ExpenseDto>
                      className="erp-invoice-linked-costs-table"
                      rowKey="id"
                      dataSource={sortedLinkedExpenses}
                      columns={linkedExpensesColumns}
                      pagination={false}
                      size="middle"
                      scroll={{ x: 'max-content' }}
                    />
                  )}
                </div>
              ),
            },
            {
              key: 'history',
              label: (
                <span>
                  <HistoryOutlined /> Historique
                  {history.length > 0 ? (
                    <Tag style={{ marginInlineStart: 8 }} bordered={false}>
                      {history.length}
                    </Tag>
                  ) : null}
                </span>
              ),
              children: <EntityHistoryTimeline variant="invoice" entries={history} />,
            },
          ]}
        />
      </Card>

      <style>{`
        .erp-invoice-detail-lines-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-invoice-detail-lines-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorFillSecondary} !important;
        }
        .erp-invoice-detail-lines-table .ant-table-row {
          transition: background 0.15s ease;
        }
        .erp-invoice-payments-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-invoice-payments-table .ant-table-tbody > tr > td {
          vertical-align: middle;
        }
        .erp-invoice-payments-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorFillSecondary} !important;
        }
        .erp-invoice-linked-costs-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-invoice-linked-costs-table .ant-table-tbody > tr > td {
          vertical-align: middle;
        }
        .erp-invoice-linked-costs-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorFillSecondary} !important;
        }
      `}</style>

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
