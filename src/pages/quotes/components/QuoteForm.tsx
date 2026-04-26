import React, { useEffect, useMemo, useState } from 'react'
import {
  Form,
  Input,
  Select,
  DatePicker,
  Button,
  Card,
  Row,
  Col,
  InputNumber,
  Space,
  Table,
  Popconfirm,
  message,
  Drawer,
  Divider,
  Tag,
  Typography,
  Radio,
  Modal,
  Tooltip,
  Alert,
  theme,
  Flex,
} from 'antd'
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  CloseOutlined,
  EditOutlined,
  HolderOutlined,
  UserOutlined,
  ProjectOutlined,
  AppstoreAddOutlined,
  UploadOutlined,
  InfoCircleOutlined,
  UnorderedListOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Quote, QuoteLine } from '@redux/features/quote'
import ExcelImportModal from './ExcelImportModal'
import type { LineTypeValue, ComplexityLevel } from '@redux/features/quote/quote.enums'
import { getLineTypeLabel, getLineTypeColor } from '@redux/features/quote'
import { formatMoney, calculateQuoteTotals } from '../utils'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import dayjs from 'dayjs'
import { ProjectSearchSelect } from '@/components/ProjectSearchSelect'
import { ClientSearchSelect } from '@/components/ClientSearchSelect'

const { TextArea } = Input
const { Text, Title } = Typography

interface QuoteFormProps {
  devis?: Quote
  onSave: (values: Partial<Quote>) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

const DragHandleContext = React.createContext<SyntheticListenerMap | null>(null)

const DragHandle: React.FC = () => {
  const { token } = theme.useToken()
  const listeners = React.use(DragHandleContext)
  return (
    <div
      {...listeners}
      style={{
        cursor: 'grab',
        display: 'flex',
        alignItems: 'center',
        padding: '4px',
      }}
    >
      <HolderOutlined
        style={{ fontSize: '16px', color: token.colorTextQuaternary ?? token.colorTextTertiary }}
      />
    </div>
  )
}

interface SortableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  id: string
  children: React.ReactNode
}

const SortableRow: React.FC<SortableRowProps> = ({
  id,
  children,
  style: externalStyle,
  ...props
}) => {
  const { token } = theme.useToken()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    backgroundColor: isDragging ? token.colorFillAlter : undefined,
    ...externalStyle,
  }

  return (
    <DragHandleContext value={listeners ?? null}>
      <tr ref={setNodeRef} style={style} {...attributes} {...props}>
        {children}
      </tr>
    </DragHandleContext>
  )
}

const DRAFT_KEY = 'quote_draft'

const QuoteForm: React.FC<QuoteFormProps> = ({ devis, onSave, onCancel, loading }) => {
  const { token } = theme.useToken()
  const [form] = Form.useForm()
  const [lines, setLines] = useState<QuoteLine[]>(devis?.lines ?? [])
  const [hasDraft, setHasDraft] = useState(false)
  const [draftDate, setDraftDate] = useState<string | null>(null)
  const [showLineDrawer, setShowLineDrawer] = useState(false)
  const [editingLine, setEditingLine] = useState<QuoteLine | null>(null)
  const [lineForm] = Form.useForm()
  const [quoteType, setQuoteType] = useState<'client' | 'project'>(
    devis?.projectId ? 'project' : 'client'
  )
  // In project mode, the client is derived from the selected project.
  // We track the client name here only for the read-only display in the UI.
  // The actual clientId is written to the form store via form.setFieldValue('clientId')
  // and the backend re-derives it from the project anyway (source of truth).
  const [projectClientName, setProjectClientName] = useState<string | null>(
    devis?.projectId ? (devis.clientName ?? null) : null
  )

  const settings = useSelector((state: RootState) => state.settings.data)

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'
  const defaultVat = settings?.tax?.defaultVat ?? 20

  const shellCardStyle: React.CSSProperties = {
    borderRadius: token.borderRadiusLG,
    borderColor: token.colorBorderSecondary,
    boxShadow: token.boxShadowTertiary,
  }

  const cardTitleStyle = {
    background: token.colorFillAlter,
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    if (devis) {
      form.setFieldsValue({
        clientId: devis.clientId,
        projectId: devis.projectId,
        subject: devis.subject,
        description: devis.description,
        validityDate: devis.validityDate ? dayjs(devis.validityDate) : null,
        workLocation: devis.workLocation?.address,
        executionDelay: devis.execution?.delayDays,
        estimatedHours: devis.execution?.estimatedHours,
        complexity: devis.execution?.complexity,
        specificConditions: devis.specificConditions,
        internalNotes: devis.internalNotes,
      })

      setQuoteType(devis.projectId ? 'project' : 'client')

      const linesWithIds = devis.lines.map((line, idx) => ({
        ...line,
        id: line.id ?? Date.now() + idx,
        lineOrder: line.lineOrder ?? idx,
      }))
      setLines(linesWithIds)
    }
  }, [devis, form])

  // ─── Draft: check on mount (create mode only) ────────────────────────────
  useEffect(() => {
    if (devis) return
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (raw) {
        const draft = JSON.parse(raw) as { savedAt: string }
        setHasDraft(true)
        setDraftDate(draft.savedAt)
      }
    } catch {
      /* ignore */
    }
  }, [devis])

  // ─── Draft: auto-save on every lines change (create mode only) ───────────
  useEffect(() => {
    if (devis) return
    try {
      const formValues = form.getFieldsValue() as Record<string, unknown> & {
        validityDate?: { toISOString?: () => string }
      }
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          savedAt: new Date().toISOString(),
          formValues: {
            ...formValues,
            validityDate:
              formValues.validityDate && typeof formValues.validityDate.toISOString === 'function'
                ? formValues.validityDate.toISOString()
                : null,
          },
          lines,
        })
      )
    } catch {
      /* ignore */
    }
  }, [lines, devis, form])

  const handleRestoreDraft = () => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const draft = JSON.parse(raw) as {
        formValues: Record<string, unknown> & { validityDate?: string }
        lines: QuoteLine[]
      }
      form.setFieldsValue({
        ...draft.formValues,
        validityDate: draft.formValues.validityDate
          ? dayjs(draft.formValues.validityDate)
          : undefined,
      })
      setLines(draft.lines)
      setHasDraft(false)
      void message.success('Brouillon restauré')
    } catch {
      void message.error('Impossible de restaurer le brouillon')
    }
  }

  const handleDismissDraft = () => {
    localStorage.removeItem(DRAFT_KEY)
    setHasDraft(false)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = lines.findIndex(line => String(line.id) === String(active.id))
      const newIndex = lines.findIndex(line => String(line.id) === String(over.id))

      if (oldIndex !== -1 && newIndex !== -1) {
        const newLines = arrayMove([...lines], oldIndex, newIndex)

        const updatedLines = newLines.map((line, idx) => ({
          ...line,
          lineOrder: idx,
        }))

        setLines(updatedLines)
        message.success('Ordre des lignes modifié')
      }
    }
  }

  const [sectionModalOpen, setSectionModalOpen] = useState(false)
  const [sectionName, setSectionName] = useState('')
  const [importModalOpen, setImportModalOpen] = useState(false)

  const handleAddLine = () => {
    setEditingLine(null)
    lineForm.resetFields()
    setShowLineDrawer(true)
  }

  const handleAddSection = () => {
    setSectionName('')
    setSectionModalOpen(true)
  }

  const handleConfirmSection = () => {
    const label = sectionName.trim()
    if (!label) {
      void message.warning('Veuillez saisir un nom de section')
      return
    }
    const newSection: QuoteLine = {
      id: Date.now(),
      lineOrder: lines.length,
      lineType: 'SECTION',
      product: {
        designation: label,
        quantity: '1',
        unitLabel: '',
        unitPrice: '0',
        discountRate: null,
        discountAmount: null,
      },
      lineTotal: '0',
      metadata: null,
    }
    setLines(prev => [...prev, newSection].map((l, idx) => ({ ...l, lineOrder: idx })))
    setSectionModalOpen(false)
    setSectionName('')
    void message.success('Section ajoutée')
  }

  const handleEditLine = (line: QuoteLine) => {
    setEditingLine(line)
    lineForm.setFieldsValue({
      lineType: line.lineType,
      designation: line.product.designation,
      description: line.product.description,
      quantite: parseFloat(line.product.quantity),
      unite: line.product.unitLabel,
      prix_unitaire: parseFloat(line.product.unitPrice),
      section: line.metadata?.section ?? undefined,
      uniteOeuvre: line.metadata?.uniteOeuvre ?? undefined,
      tempsEstime: line.metadata?.tempsEstime ?? undefined,
      coefficient: line.metadata?.coefficient ? parseFloat(line.metadata.coefficient) : undefined,
    })
    setShowLineDrawer(true)
  }

  const handleDeleteLine = (id?: number) => {
    const filteredLines = lines.filter(line => line.id !== id)

    const reorderedLines = filteredLines.map((line, idx) => ({
      ...line,
      lineOrder: idx,
    }))
    setLines(reorderedLines)
    message.success('Ligne supprimée')
  }

  const handleSaveLine = async () => {
    try {
      const values = (await lineForm.validateFields()) as {
        lineType: 'PRODUCT' | 'SERVICE' | 'TEXT'
        designation: string
        description?: string
        quantite: number
        unite: string
        prix_unitaire: number
        section?: string
        uniteOeuvre?: string
        tempsEstime?: number
        coefficient?: number
      }
      const unitPrice = values.prix_unitaire ?? 0
      const quantity = values.quantite ?? 1

      const lineTotal = unitPrice * quantity

      const metadata =
        values.section || values.uniteOeuvre || values.tempsEstime || values.coefficient
          ? {
              section: values.section ?? null,
              uniteOeuvre: values.uniteOeuvre ?? null,
              tempsEstime: values.tempsEstime ?? null,
              coefficient: values.coefficient?.toString() ?? null,
            }
          : null

      const newLine: QuoteLine = {
        id: editingLine?.id ?? Date.now(),
        lineOrder: editingLine?.lineOrder ?? lines.length,
        lineType: (values.lineType?.toUpperCase() || 'PRODUCT') as LineTypeValue,
        product: {
          designation: values.designation ?? '',
          description: values.description,
          quantity: quantity.toString(),
          unitLabel: values.unite ?? 'piece',
          unitPrice: unitPrice.toString(),
          discountRate: null,
          discountAmount: null,
        },
        lineTotal: lineTotal.toFixed(2),
        metadata,
      }

      if (editingLine) {
        setLines(lines.map(line => (line.id === editingLine.id ? newLine : line)))
        message.success('Ligne modifiée')
      } else {
        const updatedLines = [...lines, newLine]

        const finalLines = updatedLines.map((line, idx) => ({
          ...line,
          lineOrder: idx,
        }))
        setLines(finalLines)
        message.success('Ligne ajoutée')
      }

      setShowLineDrawer(false)
      lineForm.resetFields()
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const totals = useMemo(() => calculateQuoteTotals(lines, defaultVat), [lines, defaultVat])

  const handleSubmit = async () => {
    try {
      const values = (await form.validateFields()) as Record<string, unknown> & {
        validityDate?: dayjs.Dayjs
        clientId?: number
        projectId?: number
        subject?: string
        description?: string
        executionDelay?: number
        workLocation?: string
        paymentConditions?: string
        paymentMethods?: string
        specificConditions?: string
        internalNotes?: string
      }

      const quoteData: Partial<Quote> = {
        clientId:
          quoteType === 'client'
            ? values.clientId
            : (form.getFieldValue('clientId') as number | undefined),
        projectId: quoteType === 'project' ? values.projectId : undefined,
        subject: values.subject ?? '',
        description: values.description,
        validityDate: values.validityDate?.format('YYYY-MM-DD') ?? '',
        lines: lines,
        execution:
          values.executionDelay || values.estimatedHours || values.complexity
            ? {
                delayDays: values.executionDelay,
                estimatedHours: values.estimatedHours as number | null | undefined,
                complexity: values.complexity as ComplexityLevel | null | undefined,
              }
            : undefined,
        workLocation: values.workLocation
          ? {
              address: values.workLocation,
            }
          : undefined,
        specificConditions: values.specificConditions,
        internalNotes: values.internalNotes,
        totals,
      }

      await onSave(quoteData)
      if (!devis) localStorage.removeItem(DRAFT_KEY)
    } catch (error) {
      console.error('Form validation failed:', error)
    }
  }

  const lineColumns = [
    {
      title: '',
      key: 'drag',
      width: 50,
      render: () => <DragHandle />,
    },
    {
      title: 'Type',
      dataIndex: 'lineType',
      width: 100,
      render: (type: LineTypeValue) => (
        <Tag
          color={getLineTypeColor(type)}
          bordered={false}
          style={{ fontWeight: 500, marginInlineEnd: 0 }}
        >
          {getLineTypeLabel(type)}
        </Tag>
      ),
    },
    {
      title: 'Désignation',
      key: 'designation',
      ellipsis: true,
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION' ? (
          <Text strong style={{ color: token.colorPrimary }}>
            {record.product.designation}
          </Text>
        ) : (
          record.product.designation
        ),
    },
    {
      title: 'Quantité',
      key: 'quantity',
      width: 100,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION'
          ? null
          : `${record.product.quantity} ${record.product.unitLabel}`,
    },
    {
      title: 'Prix Unit.',
      key: 'unit_price',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION'
          ? null
          : formatMoney(parseFloat(record.product.unitPrice), currency, currencySymbol),
    },
    {
      title: 'Total HT',
      key: 'total',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION' ? null : (
          <Text strong style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatMoney(parseFloat(record.lineTotal), currency, currencySymbol)}
          </Text>
        ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 100,
      fixed: 'right' as const,
      render: (_: unknown, record: QuoteLine) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            style={{ color: token.colorWarning }}
            onClick={() => handleEditLine(record)}
            size="small"
          />
          <Popconfirm
            title="Supprimer cette ligne ?"
            onConfirm={() => handleDeleteLine(record.id ?? undefined)}
            okText="Oui"
            cancelText="Non"
          >
            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      {hasDraft && !devis && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16, borderRadius: token.borderRadiusLG }}
          message="Brouillon non sauvegardé"
          description={`Un brouillon a été trouvé (${draftDate ? new Date(draftDate).toLocaleString('fr-MA') : ''}). Souhaitez-vous le restaurer ?`}
          action={
            <Space>
              <Button size="small" type="primary" onClick={handleRestoreDraft}>
                Restaurer
              </Button>
              <Button size="small" onClick={handleDismissDraft}>
                Ignorer
              </Button>
            </Space>
          }
        />
      )}

      <Form
        form={form}
        layout="vertical"
        onValuesChange={() => {
          if (!devis) {
            try {
              const formValues = form.getFieldsValue() as Record<string, unknown> & {
                validityDate?: { toISOString?: () => string }
              }
              localStorage.setItem(
                DRAFT_KEY,
                JSON.stringify({
                  savedAt: new Date().toISOString(),
                  formValues: {
                    ...formValues,
                    validityDate:
                      formValues.validityDate &&
                      typeof formValues.validityDate.toISOString === 'function'
                        ? formValues.validityDate.toISOString()
                        : null,
                  },
                  lines,
                })
              )
            } catch {
              /* ignore */
            }
          }
        }}
      >
        <Card
          styles={{ header: cardTitleStyle }}
          title={
            <Space>
              <InfoCircleOutlined style={{ color: token.colorPrimary }} />
              <span style={{ fontWeight: 600 }}>Informations générales</span>
            </Space>
          }
          style={{ marginBottom: 16, ...shellCardStyle }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Form.Item label="Type de devis">
                <Radio.Group
                  value={quoteType}
                  size="large"
                  onChange={e => {
                    const next = e.target.value as 'client' | 'project'
                    setQuoteType(next)
                    if (next === 'client') {
                      form.setFieldValue('projectId', undefined)
                      setProjectClientName(null)
                    } else {
                      form.setFieldValue('clientId', undefined)
                    }
                  }}
                  buttonStyle="solid"
                >
                  <Radio.Button value="client">
                    <UserOutlined /> Client direct
                  </Radio.Button>
                  <Radio.Button value="project">
                    <ProjectOutlined /> Lié à un projet
                  </Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>

            {quoteType === 'client' ? (
              <>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="clientId"
                    label="Client"
                    rules={[{ required: true, message: 'Le client est requis' }]}
                  >
                    <ClientSearchSelect
                      size="large"
                      placeholder="Sélectionnez un client"
                      initialClient={
                        devis?.clientId && devis.clientName
                          ? { id: devis.clientId, name: devis.clientName }
                          : null
                      }
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="validityDate"
                    label="Date de Validité"
                    rules={[{ required: true, message: 'La date de validité est requise' }]}
                  >
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24}>
                  <Form.Item
                    name="subject"
                    label="Objet du Devis"
                    rules={[{ required: true, message: "L'objet est requis" }]}
                  >
                    <Input placeholder="Objet du devis" size="large" />
                  </Form.Item>
                </Col>
              </>
            ) : (
              <>
                <Col xs={24}>
                  <Form.Item
                    name="projectId"
                    label="Projet"
                    rules={[{ required: true, message: 'Le projet est requis' }]}
                  >
                    <ProjectSearchSelect
                      size="large"
                      placeholder="Sélectionnez un projet"
                      formatLabel={p => `${p.name} — ${p.client.name}`}
                      initialProject={
                        devis?.projectId && devis.projectName
                          ? { id: devis.projectId, name: devis.projectName }
                          : null
                      }
                      onSelectProject={p => {
                        // Client is derived from the project — backend enforces this too.
                        // We write the clientId to the form store so the submit payload
                        // is self-consistent, and update the display name for the UI.
                        form.setFieldValue('clientId', p?.client.id ?? undefined)
                        setProjectClientName(p?.client.name ?? null)
                      }}
                    />
                  </Form.Item>
                  {(projectClientName ?? devis?.clientName) != null &&
                  (projectClientName ?? devis?.clientName) !== '' ? (
                    <Text
                      type="secondary"
                      style={{ display: 'block', marginTop: -8, marginBottom: 4 }}
                    >
                      Client : {projectClientName ?? devis?.clientName}
                    </Text>
                  ) : null}
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="subject"
                    label="Objet du Devis"
                    rules={[{ required: true, message: "L'objet est requis" }]}
                  >
                    <Input placeholder="Objet du devis" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24} md={12}>
                  <Form.Item
                    name="validityDate"
                    label="Date de Validité"
                    rules={[{ required: true, message: 'La date de validité est requise' }]}
                  >
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" size="large" />
                  </Form.Item>
                </Col>
              </>
            )}
            <Col xs={24}>
              <Form.Item name="description" label="Description">
                <TextArea rows={3} placeholder="Description détaillée du devis" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="executionDelay" label="Délai d'Exécution (jours)">
                <InputNumber min={1} style={{ width: '100%' }} placeholder="15" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="estimatedHours" label="Heures Estimées">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="40" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="complexity" label="Complexité">
                <Select placeholder="Sélectionner" allowClear>
                  <Select.Option value="SIMPLE">Simple</Select.Option>
                  <Select.Option value="MEDIUM">Moyen</Select.Option>
                  <Select.Option value="COMPLEX">Complexe</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="workLocation" label="Lieu des Travaux">
                <Input placeholder="Adresse du chantier" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card
          styles={{ header: cardTitleStyle }}
          title={
            <Space>
              <UnorderedListOutlined style={{ color: token.colorPrimary }} />
              <span style={{ fontWeight: 600 }}>Lignes du devis</span>
            </Space>
          }
          extra={
            <Space wrap className="erp-print-hide">
              <Tooltip title="Importer depuis Excel">
                <Button
                  variant="outlined"
                  icon={<UploadOutlined />}
                  onClick={() => setImportModalOpen(true)}
                >
                  Importer
                </Button>
              </Tooltip>
              <Button variant="outlined" icon={<AppstoreAddOutlined />} onClick={handleAddSection}>
                Section
              </Button>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleAddLine}>
                Ligne
              </Button>
            </Space>
          }
          style={{ marginBottom: 16, ...shellCardStyle }}
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={lines.map(line => String(line.id))}
              strategy={verticalListSortingStrategy}
            >
              <Table
                className="erp-quote-form-lines-table"
                columns={lineColumns}
                dataSource={lines}
                rowKey={record => String(record.id)}
                pagination={false}
                size="middle"
                scroll={{ x: 1200 }}
                locale={{ emptyText: 'Aucune ligne ajoutée' }}
                onRow={record => ({
                  style:
                    record.lineType === 'SECTION'
                      ? { background: token.colorPrimaryBg, fontWeight: 600 }
                      : undefined,
                })}
                components={{
                  body: {
                    row: (props: SortableRowProps & { 'data-row-key': string }) => {
                      const rowKey = props['data-row-key']
                      return <SortableRow {...props} id={rowKey} />
                    },
                  },
                }}
              />
            </SortableContext>
          </DndContext>

          <Divider style={{ margin: '16px 0' }} />
          <Row justify="end">
            <Col xs={24} md={10} lg={8}>
              <div
                style={{
                  padding: token.paddingMD,
                  background: token.colorPrimaryBg,
                  borderRadius: token.borderRadiusLG,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <Space direction="vertical" style={{ width: '100%' }} size="small">
                  <Row justify="space-between">
                    <Text type="secondary">Total HT</Text>
                    <Text strong style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatMoney(parseFloat(totals.totalHt), currency, currencySymbol)}
                    </Text>
                  </Row>
                  <Row justify="space-between">
                    <Text type="secondary">TVA ({defaultVat}%)</Text>
                    <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatMoney(parseFloat(totals.taxTotal), currency, currencySymbol)}
                    </Text>
                  </Row>
                  <Divider style={{ margin: '8px 0' }} />
                  <Row justify="space-between" align="middle">
                    <Title level={5} style={{ margin: 0 }}>
                      Total TTC
                    </Title>
                    <Title
                      level={4}
                      style={{
                        margin: 0,
                        color: token.colorPrimary,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatMoney(parseFloat(totals.totalTtc), currency, currencySymbol)}
                    </Title>
                  </Row>
                </Space>
              </div>
            </Col>
          </Row>
        </Card>

        <Card
          styles={{ header: cardTitleStyle }}
          title={
            <Space>
              <FileTextOutlined style={{ color: token.colorPrimary }} />
              <span style={{ fontWeight: 600 }}>Conditions et notes</span>
            </Space>
          }
          style={{ marginBottom: 16, ...shellCardStyle }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item name="paymentConditions" label="Conditions de Paiement">
                <TextArea rows={3} placeholder="Conditions de paiement" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="paymentMethods" label="Modalités de Paiement">
                <TextArea rows={3} placeholder="Modalités de paiement" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="specificConditions" label="Conditions Particulières">
                <TextArea rows={3} placeholder="Conditions particulières du devis" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="internalNotes" label="Notes Internes">
                <TextArea rows={3} placeholder="Notes internes (non visibles sur le PDF)" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <div
          className="erp-print-hide"
          style={{
            marginTop: 8,
            padding: '14px 18px',
            background: token.colorFillAlter,
            border: `1px solid ${token.colorBorderSecondary}`,
            borderRadius: token.borderRadiusLG,
            boxShadow: token.boxShadowTertiary,
          }}
        >
          <Flex justify="space-between" align="center" wrap="wrap" gap={12}>
            <Text type="secondary" style={{ fontSize: 13, maxWidth: 420 }}>
              {devis
                ? 'Enregistrer applique les changements sur ce devis.'
                : 'Enregistrer crée le devis et renvoie vers la liste.'}
            </Text>
            <Space wrap>
              <Button size="large" icon={<CloseOutlined />} onClick={onCancel}>
                Annuler
              </Button>
              <Button
                type="primary"
                size="large"
                icon={<SaveOutlined />}
                onClick={handleSubmit}
                loading={loading}
              >
                {devis ? 'Enregistrer les modifications' : 'Créer le devis'}
              </Button>
            </Space>
          </Flex>
        </div>
      </Form>

      <style>{`
        .erp-quote-form-lines-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-quote-form-lines-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorFillSecondary} !important;
        }
        .erp-quote-form-lines-table .ant-table-row {
          transition: background 0.15s ease;
        }
      `}</style>

      {}
      <Drawer
        title={editingLine ? 'Modifier la ligne' : 'Ajouter une ligne'}
        width={600}
        open={showLineDrawer}
        onClose={() => setShowLineDrawer(false)}
        styles={{
          header: { background: token.colorFillAlter },
        }}
        extra={
          <Space>
            <Button onClick={() => setShowLineDrawer(false)}>Annuler</Button>
            <Button type="primary" onClick={handleSaveLine}>
              {editingLine ? 'Modifier' : 'Ajouter'}
            </Button>
          </Space>
        }
      >
        <Form form={lineForm} layout="vertical">
          <Form.Item
            name="lineType"
            label="Type de Ligne"
            rules={[{ required: true, message: 'Le type est requis' }]}
          >
            <Select placeholder="Sélectionnez le type">
              <Select.Option value="product">Produit</Select.Option>
              <Select.Option value="service">Service</Select.Option>
              <Select.Option value="text">Texte/Section</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="designation"
            label="Désignation"
            rules={[{ required: true, message: 'La désignation est requise' }]}
          >
            <Input placeholder="Désignation de la ligne" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Description détaillée" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="quantite"
                label="Quantité"
                rules={[{ required: true, message: 'La quantité est requise' }]}
              >
                <InputNumber
                  min={0.01}
                  step={1}
                  precision={2}
                  style={{ width: '100%' }}
                  placeholder="1"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unite" label="Unité">
                <Select placeholder="Unité">
                  <Select.Option value="forfait">Forfait</Select.Option>
                  <Select.Option value="unite">Unité</Select.Option>
                  <Select.Option value="piece">Pièce</Select.Option>
                  <Select.Option value="hour">Heure</Select.Option>
                  <Select.Option value="day">Jour</Select.Option>
                  <Select.Option value="meter">Mètre</Select.Option>
                  <Select.Option value="m2">M²</Select.Option>
                  <Select.Option value="m3">M³</Select.Option>
                  <Select.Option value="kilogram">Kg</Select.Option>
                  <Select.Option value="ton">Tonne</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="prix_unitaire"
            label="Prix Unitaire HT"
            rules={[{ required: true, message: 'Le prix est requis' }]}
          >
            <InputNumber
              min={0}
              step={0.01}
              precision={2}
              style={{ width: '100%' }}
              placeholder="0.00"
              addonAfter="DH"
            />
          </Form.Item>

          <Divider orientation="left">Métadonnées (Optionnel)</Divider>

          <Form.Item name="section" label="Section">
            <Input placeholder="Section ou catégorie" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="uniteOeuvre" label="Unité d'Oeuvre">
                <Input placeholder="ex: ml, m2, forfait" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="coefficient" label="Coefficient">
                <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="1.00" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="tempsEstime" label="Temps Estimé (heures)">
            <InputNumber min={0} step={0.5} style={{ width: '100%' }} placeholder="0" />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Excel import modal */}
      <ExcelImportModal
        open={importModalOpen}
        onCancel={() => setImportModalOpen(false)}
        currentLineCount={lines.length}
        onImport={newLines => {
          setLines(prev => [...prev, ...newLines].map((l, idx) => ({ ...l, lineOrder: idx })))
          setImportModalOpen(false)
          void message.success(`${newLines.length} ligne(s) importée(s)`)
        }}
      />

      {/* Section modal */}
      <Modal
        title="Ajouter une section"
        open={sectionModalOpen}
        onOk={handleConfirmSection}
        onCancel={() => setSectionModalOpen(false)}
        okText="Ajouter"
        cancelText="Annuler"
        destroyOnHidden
      >
        <Input
          placeholder="Ex: ÉTANCHÉITÉ, CLIMATISATION, PLOMBERIE..."
          value={sectionName}
          onChange={e => setSectionName(e.target.value)}
          onPressEnter={handleConfirmSection}
          autoFocus
          style={{ marginTop: 8 }}
        />
      </Modal>
    </>
  )
}

export default QuoteForm
