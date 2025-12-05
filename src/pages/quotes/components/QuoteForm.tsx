import React, { useEffect, useState } from 'react'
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
import type { LineTypeValue } from '@redux/features/quote/quote.enums'
import { getLineTypeLabel, getLineTypeColor } from '@redux/features/quote'
import { formatMoney, calculateQuoteTotals } from '../utils'
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'
import dayjs from 'dayjs'

const { TextArea } = Input
const { Text, Title } = Typography

interface QuoteFormProps {
  devis?: Quote
  onSave: (values: Partial<Quote>) => Promise<void>
  onCancel: () => void
  loading?: boolean
}

// Context to pass drag listeners to the drag handle cell
const DragHandleContext = React.createContext<SyntheticListenerMap | null>(null)

// Drag handle component that uses the context listeners
const DragHandle: React.FC = () => {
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
      <HolderOutlined style={{ fontSize: '16px', color: '#999' }} />
    </div>
  )
}

// SortableRow component for drag-and-drop table rows
const SortableRow: React.FC<{
  id: string
  children: React.ReactNode
  style?: React.CSSProperties
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any
}> = ({ id, children, style: externalStyle, ...props }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    backgroundColor: isDragging ? '#fafafa' : undefined,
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

const QuoteForm: React.FC<QuoteFormProps> = ({ devis, onSave, onCancel, loading }) => {
  const [form] = Form.useForm()
  const [lines, setLines] = useState<QuoteLine[]>(devis?.lines ?? [])
  const [showLineDrawer, setShowLineDrawer] = useState(false)
  const [editingLine, setEditingLine] = useState<QuoteLine | null>(null)
  const [lineForm] = Form.useForm()
  const [quoteType, setQuoteType] = useState<'client' | 'project'>(
    devis?.projectId ? 'project' : 'client'
  )

  // Get clients and projects from Redux
  const clients = useSelector((state: RootState) => state.clients?.data ?? [])
  const projects = useSelector((state: RootState) => state.projects?.data ?? [])
  const settings = useSelector((state: RootState) => state.settings.data)

  // Get currency and symbol from settings
  const currency = settings?.tax?.currency ?? 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol ?? 'DH'
  const defaultVat = settings?.tax?.defaultVat ?? 20

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Require 8px of movement before activating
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
        specificConditions: devis.specificConditions,
        internalNotes: devis.internalNotes,
      })
      // Set quote type based on whether projectId exists
      setQuoteType(devis.projectId ? 'project' : 'client')
      // Ensure all lines have IDs for drag-and-drop
      const linesWithIds = devis.lines.map((line, idx) => ({
        ...line,
        id: line.id ?? Date.now() + idx,
      }))
      setLines(linesWithIds)
    }
  }, [devis, form])

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = lines.findIndex(line => String(line.id) === String(active.id))
      const newIndex = lines.findIndex(line => String(line.id) === String(over.id))

      if (oldIndex !== -1 && newIndex !== -1) {
        const newLines = arrayMove([...lines], oldIndex, newIndex)

        // Update ordre for all lines with immutable approach
        const updatedLines = newLines.map((line, idx) => ({
          ...line,
          order: idx,
        }))

        setLines(updatedLines)
        message.success('Ordre des lignes modifié')
      }
    }
  }

  const handleAddLine = () => {
    setEditingLine(null)
    lineForm.resetFields()
    setShowLineDrawer(true)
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
      remise: parseFloat(line.product.discountRate || '0'),
    })
    setShowLineDrawer(true)
  }

  const handleDeleteLine = (id?: number) => {
    setLines(lines.filter(line => line.id !== id))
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
        remise: number
      }
      const unitPrice = values.prix_unitaire ?? 0
      const quantity = values.quantite ?? 1
      const discountRate = values.remise ?? 0

      // Calculate line total
      const subtotal = unitPrice * quantity
      const discountAmount = (subtotal * discountRate) / 100
      const lineTotal = subtotal - discountAmount

      const newLine: QuoteLine = {
        id: editingLine?.id ?? Date.now(),
        lineOrder: editingLine?.lineOrder ?? lines.length + 1,
        lineType: (values.lineType?.toUpperCase() || 'PRODUCT') as LineTypeValue,
        product: {
          designation: values.designation ?? '',
          description: values.description,
          quantity: quantity.toString(),
          unitLabel: values.unite ?? 'piece',
          unitPrice: unitPrice.toString(),
          discountRate: discountRate > 0 ? discountRate.toString() : null,
          discountAmount: discountAmount > 0 ? discountAmount.toString() : null,
        },
        lineTotal: lineTotal.toFixed(2),
      }

      if (editingLine) {
        setLines(lines.map(line => (line.id === editingLine.id ? newLine : line)))
        message.success('Ligne modifiée')
      } else {
        setLines([...lines, newLine])
        message.success('Ligne ajoutée')
      }

      setShowLineDrawer(false)
      lineForm.resetFields()
    } catch (error) {
      console.error('Validation failed:', error)
    }
  }

  const totals = calculateQuoteTotals(lines, defaultVat)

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

      // Transform form data to match API format
      const quoteData: Partial<Quote> = {
        clientId: quoteType === 'client' ? values.clientId : undefined,
        projectId: quoteType === 'project' ? values.projectId : undefined,
        subject: values.subject ?? '',
        description: values.description,
        validityDate: values.validityDate?.format('YYYY-MM-DD') ?? '',
        lines: lines,
        execution: values.executionDelay
          ? {
              delayDays: values.executionDelay,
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
        <Tag color={getLineTypeColor(type)}>{getLineTypeLabel(type)}</Tag>
      ),
    },
    {
      title: 'Désignation',
      key: 'designation',
      ellipsis: true,
      render: (_: unknown, record: QuoteLine) => record.product.designation,
    },
    {
      title: 'Quantité',
      key: 'quantity',
      width: 100,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) => {
        return `${record.product.quantity} ${record.product.unitLabel}`
      },
    },
    {
      title: 'Prix Unit.',
      key: 'unit_price',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) => formatMoney(parseFloat(record.product.unitPrice), currency, currencySymbol),
    },
    {
      title: 'Remise',
      key: 'discount',
      width: 80,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) =>
        `${record.product.discountRate ? parseFloat(record.product.discountRate) : 0}%`,
    },
    {
      title: 'Total HT',
      key: 'total',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) => (
        <Text strong>{formatMoney(parseFloat(record.lineTotal), currency, currencySymbol)}</Text>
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
      <Form form={form} layout="vertical">
        <Card title="Informations Générales" style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24}>
              <Form.Item label="Type de Devis">
                <Radio.Group
                  value={quoteType}
                  onChange={e => {
                    setQuoteType(e.target.value)
                    // Clear the opposite field when switching
                    if (e.target.value === 'client') {
                      form.setFieldValue('projectId', undefined)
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
              <Col xs={24} md={12}>
                <Form.Item
                  name="clientId"
                  label="Client"
                  rules={[{ required: true, message: 'Le client est requis' }]}
                >
                  <Select
                    placeholder="Sélectionnez un client"
                    showSearch
                    filterOption={(input, option) =>
                      (option?.label?.toString().toLowerCase() ?? '').includes(
                        input.toLowerCase()
                      )
                    }
                    options={clients.map(client => ({
                      value: client.id,
                      label: `${client.name} (${client.email})`,
                    }))}
                  />
                </Form.Item>
              </Col>
            ) : (
              <Col xs={24} md={12}>
                <Form.Item
                  name="projectId"
                  label="Projet"
                  rules={[{ required: true, message: 'Le projet est requis' }]}
                >
                  <Select
                    placeholder="Sélectionnez un projet"
                    showSearch
                    onChange={value => {
                      const project = projects.find(p => p.id === value)
                      if (project) {
                        message.info(`Client du projet: ${project.client.name}`)
                      }
                    }}
                    filterOption={(input, option) =>
                      (option?.label?.toString().toLowerCase() ?? '').includes(
                        input.toLowerCase()
                      )
                    }
                    options={projects.map(project => ({
                      value: project.id,
                      label: `${project.name} - ${project.client.name}`,
                    }))}
                  />
                </Form.Item>
              </Col>
            )}

            <Col xs={24} md={quoteType === 'client' ? 12 : 12}>
              <Form.Item
                name="validityDate"
                label="Date de Validité"
                rules={[{ required: true, message: 'La date de validité est requise' }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                name="subject"
                label="Objet du Devis"
                rules={[{ required: true, message: "L'objet est requis" }]}
              >
                <Input placeholder="Objet du devis" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item name="description" label="Description">
                <TextArea rows={3} placeholder="Description détaillée du devis" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="executionDelay" label="Délai d'Exécution (jours)">
                <InputNumber min={1} style={{ width: '100%' }} placeholder="15" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="workLocation" label="Lieu des Travaux">
                <Input placeholder="Adresse du chantier" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card
          title="Lignes du Devis"
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAddLine}>
              Ajouter une Ligne
            </Button>
          }
          style={{ marginBottom: 16 }}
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
                columns={lineColumns}
                dataSource={lines}
                rowKey={record => String(record.id)}
                pagination={false}
                scroll={{ x: 1200 }}
                locale={{ emptyText: 'Aucune ligne ajoutée' }}
                components={{
                  body: {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    row: (props: any) => {
                      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
                      const rowKey = props['data-row-key'] as string
                      return <SortableRow id={rowKey} {...props} />
                    },
                  },
                }}
              />
            </SortableContext>
          </DndContext>

          <Divider />
          <Row justify="end">
            <Col xs={24} md={8}>
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <Row justify="space-between">
                  <Text>Total HT:</Text>
                  <Text strong>{formatMoney(parseFloat(totals.totalHt), currency, currencySymbol)}</Text>
                </Row>
                <Row justify="space-between">
                  <Text>TVA ({defaultVat}%):</Text>
                  <Text>{formatMoney(parseFloat(totals.taxTotal), currency, currencySymbol)}</Text>
                </Row>
                <Divider style={{ margin: '8px 0' }} />
                <Row justify="space-between">
                  <Title level={5} style={{ margin: 0 }}>
                    Total TTC:
                  </Title>
                  <Title level={4} type="success" style={{ margin: 0 }}>
                    {formatMoney(parseFloat(totals.totalTtc), currency, currencySymbol)}
                  </Title>
                </Row>
              </Space>
            </Col>
          </Row>
        </Card>

        <Card title="Conditions & Notes" style={{ marginBottom: 16 }}>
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

        <Card>
          <Space>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSubmit} loading={loading}>
              Enregistrer le Devis
            </Button>
            <Button icon={<CloseOutlined />} onClick={onCancel}>
              Annuler
            </Button>
          </Space>
        </Card>
      </Form>

      {/* Line Editor Drawer */}
      <Drawer
        title={editingLine ? 'Modifier la Ligne' : 'Ajouter une Ligne'}
        width={600}
        open={showLineDrawer}
        onClose={() => setShowLineDrawer(false)}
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
                <InputNumber min={0} step={1} style={{ width: '100%' }} placeholder="1" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unite" label="Unité">
                <Select placeholder="Unité">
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

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="prix_unitaire"
                label="Prix Unitaire HT"
                rules={[{ required: true, message: 'Le prix est requis' }]}
              >
                <InputNumber
                  min={0}
                  step={0.01}
                  style={{ width: '100%' }}
                  placeholder="0.00"
                  addonAfter="DH"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="remise" label="Remise (%)">
                <InputNumber
                  min={0}
                  max={100}
                  step={0.1}
                  style={{ width: '100%' }}
                  placeholder="0"
                  addonAfter="%"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="tva_taux" label="Taux TVA (%)">
            <Select placeholder="Taux de TVA">
              <Select.Option value={0}>0%</Select.Option>
              <Select.Option value={7}>7%</Select.Option>
              <Select.Option value={10}>10%</Select.Option>
              <Select.Option value={14}>14%</Select.Option>
              <Select.Option value={20}>20%</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Drawer>
    </>
  )
}

export default QuoteForm
