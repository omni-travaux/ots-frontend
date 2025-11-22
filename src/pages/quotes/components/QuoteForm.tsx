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
} from 'antd'
import {
  PlusOutlined,
  DeleteOutlined,
  SaveOutlined,
  CloseOutlined,
  EditOutlined,
  HolderOutlined,
} from '@ant-design/icons'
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
import type { Quote, QuoteLine, LineType } from '@redux/features/quote'
import { getLineTypeLabel, getLineTypeColor } from '@redux/features/quote'
import { formatMoney, calculateLineAmounts, calculateQuoteTotals } from '../utils'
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
        dateValidity: devis.dates?.validity ? dayjs(devis.dates.validity) : null,
        workLocation: devis.workLocation?.address,
        executionDelay: devis.execution?.delayDays,
        paymentConditions: devis.paymentTerms?.conditions,
        paymentMethods: devis.paymentTerms?.methods?.join(', '),
        specificConditions: devis.specificConditions,
        internalNotes: devis.internalNotes,
      })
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
      designation: line.designation,
      description: line.description,
      quantite: line.quantity.value,
      unite: line.quantity.unit,
      prix_unitaire: line.amounts.unitPrice.amount,
      remise: line.amounts.discount.percentage,
      tva_taux: line.taxRate,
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
        lineType: 'product' | 'service' | 'text'
        designation: string
        description?: string
        quantite: number
        unite: string
        prix_unitaire: number
        remise: number
        tva_taux: number
      }
      const unitPrice = values.prix_unitaire ?? 0
      const quantity = values.quantite ?? 1
      const discountPercentage = values.remise ?? 0
      const taxRate = values.tva_taux ?? 20

      // Calculate amounts using utility
      const amounts = calculateLineAmounts(unitPrice, quantity, discountPercentage, taxRate, 'MAD')

      const newLine: QuoteLine = {
        id: editingLine?.id ?? Date.now(),
        order: editingLine?.order ?? lines.length,
        lineType: values.lineType ?? 'product',
        designation: values.designation ?? '',
        description: values.description,
        quantity: {
          value: quantity,
          unit: values.unite ?? 'piece',
        },
        amounts,
        taxRate: taxRate,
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

  const totals = calculateQuoteTotals(lines, 'MAD')

  const handleSubmit = async () => {
    try {
      const values = (await form.validateFields()) as Record<string, unknown> & {
        date_validite?: dayjs.Dayjs
      }
      await onSave({
        ...values,
        lines: lines,
        dates: {
          ...devis?.dates,
          created: devis?.dates?.created ?? new Date().toISOString(),
          validity: values.date_validite?.toISOString() ?? '',
        },
        totals,
      })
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
      render: (type: LineType) => (
        <Tag color={getLineTypeColor(type)}>{getLineTypeLabel(type)}</Tag>
      ),
    },
    {
      title: 'Désignation',
      dataIndex: 'designation',
      ellipsis: true,
    },
    {
      title: 'Quantité',
      key: 'quantity',
      width: 100,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) => {
        const unit =
          typeof record.quantity.unit === 'string'
            ? record.quantity.unit
            : record.quantity.unit.label
        return `${record.quantity.value} ${unit}`
      },
    },
    {
      title: 'Prix Unit.',
      key: 'unit_price',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) =>
        formatMoney(record.amounts.unitPrice.amount, 'MAD'),
    },
    {
      title: 'Remise',
      key: 'discount',
      width: 80,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) => `${record.amounts.discount.percentage}%`,
    },
    {
      title: 'Total HT',
      key: 'subtotal',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) =>
        formatMoney(record.amounts.priceAfterDiscount.amount, 'MAD'),
    },
    {
      title: 'TVA',
      dataIndex: 'tax_rate',
      width: 80,
      align: 'right' as const,
      render: (rate: number) => `${rate}%`,
    },
    {
      title: 'Total TTC',
      key: 'total',
      width: 120,
      align: 'right' as const,
      render: (_: unknown, record: QuoteLine) => (
        <Text strong>{formatMoney(record.amounts.total.amount, 'MAD')}</Text>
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
            onConfirm={() => handleDeleteLine(record.id)}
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
            <Col xs={24} md={12}>
              <Form.Item
                name="client_id"
                label="Client"
                rules={[{ required: true, message: 'Le client est requis' }]}
              >
                <Select placeholder="Sélectionnez un client" showSearch>
                  <Select.Option value={1}>Client Demo</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="projet_id" label="Projet">
                <Select placeholder="Sélectionnez un projet (optionnel)" showSearch allowClear>
                  <Select.Option value={1}>Projet Demo</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                name="objet"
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
            <Col xs={24} md={8}>
              <Form.Item name="date_validite" label="Date de Validité">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="delai_execution" label="Délai d'Exécution (jours)">
                <InputNumber min={1} style={{ width: '100%' }} placeholder="15" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item name="lieu_travaux" label="Lieu des Travaux">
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
                  <Text>Sous-total HT:</Text>
                  <Text strong>{formatMoney(totals.subtotal.amount, 'MAD')}</Text>
                </Row>
                <Row justify="space-between">
                  <Text>Remise:</Text>
                  <Text>-{formatMoney(totals.discount.amount, 'MAD')}</Text>
                </Row>
                <Row justify="space-between">
                  <Text>Sous-total après remise:</Text>
                  <Text strong>{formatMoney(totals.subtotalAfterDiscount.amount, 'MAD')}</Text>
                </Row>
                <Row justify="space-between">
                  <Text>TVA:</Text>
                  <Text>{formatMoney(totals.tax.amount, 'MAD')}</Text>
                </Row>
                <Divider style={{ margin: '8px 0' }} />
                <Row justify="space-between">
                  <Title level={5} style={{ margin: 0 }}>
                    Total TTC:
                  </Title>
                  <Title level={4} type="success" style={{ margin: 0 }}>
                    {formatMoney(totals.total.amount, 'MAD')}
                  </Title>
                </Row>
              </Space>
            </Col>
          </Row>
        </Card>

        <Card title="Conditions & Notes" style={{ marginBottom: 16 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Form.Item name="conditions_paiement" label="Conditions de Paiement">
                <TextArea rows={3} placeholder="Conditions de paiement" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="modalites_paiement" label="Modalités de Paiement">
                <TextArea rows={3} placeholder="Modalités de paiement" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="conditions_particulieres" label="Conditions Particulières">
                <TextArea rows={3} placeholder="Conditions particulières du devis" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="notes_internes" label="Notes Internes">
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
            name="type_ligne"
            label="Type de Ligne"
            rules={[{ required: true, message: 'Le type est requis' }]}
          >
            <Select placeholder="Sélectionnez le type">
              <Select.Option value="produit">Produit</Select.Option>
              <Select.Option value="service">Service</Select.Option>
              <Select.Option value="texte">Texte/Section</Select.Option>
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
