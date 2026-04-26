import React, { useCallback, useEffect, useState } from 'react'
import {
  Drawer,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Checkbox,
  Upload,
  Button,
  Divider,
  Typography,
  message,
  Row,
  Col,
  Space,
  theme,
} from 'antd'

import { PlusOutlined, InboxOutlined, FileTextOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import {
  createExpense,
  updateExpense,
  fetchExpenseById,
  clearCurrentExpense,
  type CreateExpenseRequest,
  EXPENSE_CATEGORY_CONFIG,
  PAYMENT_METHOD_EXPENSE_CONFIG,
  PaymentMethodExpense,
  type ExpenseCategoryValue,
  type PaymentMethodExpenseValue,
} from '@redux/features/expense'
import { ProjectSearchSelect } from '@/components/ProjectSearchSelect'
import { InvoiceSearchSelect } from '@/components/InvoiceSearchSelect'
import { ClientSearchSelect } from '@/components/ClientSearchSelect'
import invoiceApi from '@/services/api/invoiceApi'
import { clientApi } from '@/services/api/clientApi'
import type { Project } from '@redux/features/project/project.types'

const { Text } = Typography

interface FormValues {
  date: Dayjs
  amount: number
  taxAmount: number
  isTaxRecoverable: boolean
  category: ExpenseCategoryValue
  description: string
  vendorName?: string
  reference?: string
  paymentMethod?: PaymentMethodExpenseValue
  projectId?: number
  invoiceId?: number
  clientId?: number
  notes?: string
}

interface ExpenseModalProps {
  open: boolean
  editingId?: number | null
  defaultProjectId?: number | null
  defaultInvoiceId?: number | null
  onClose: () => void
  onSaved: () => void
}

const ExpenseModal: React.FC<ExpenseModalProps> = ({
  open,
  editingId,
  defaultProjectId,
  defaultInvoiceId,
  onClose,
  onSaved,
}) => {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const [form] = Form.useForm<FormValues>()
  const { saving, currentExpense } = useSelector((state: RootState) => state.expenses)
  const settings = useSelector((state: RootState) => state.settings.data)
  const currencySymbol = settings?.tax?.currencySymbol ?? 'DH'

  const [receiptFile, setReceiptFile] = useState<File | undefined>()
  const [fileList, setFileList] = useState<UploadFile[]>([])

  const [showProject, setShowProject] = useState(false)
  const [showClient, setShowClient] = useState(false)

  const [invoiceLinked, setInvoiceLinked] = useState(false)

  const [projectLinked, setProjectLinked] = useState(false)

  const [linkedProjectId, setLinkedProjectId] = useState<number | null>(defaultProjectId ?? null)
  const [_linkedClientId, setLinkedClientId] = useState<number | null>(null)

  const [invoiceSelectKey, setInvoiceSelectKey] = useState(0)
  const [projectSelectKey, setProjectSelectKey] = useState(0)
  const [clientSelectKey, setClientSelectKey] = useState(0)

  const [autoProject, setAutoProject] = useState<{ id: number; name: string } | null>(null)
  const [autoClient, setAutoClient] = useState<{ id: number; name: string } | null>(null)

  const isEdit = !!editingId

  const resetContext = useCallback((projectId: number | null = null) => {
    setShowProject(false)
    setShowClient(false)
    setInvoiceLinked(false)
    setProjectLinked(false)
    setLinkedProjectId(projectId)
    setLinkedClientId(null)
    setInvoiceSelectKey(0)
    setProjectSelectKey(0)
    setClientSelectKey(0)
    setAutoProject(null)
    setAutoClient(null)
  }, [])

  useEffect(() => {
    if (open) {
      if (editingId) void dispatch(fetchExpenseById(editingId))
    } else {
      form.resetFields()
      setReceiptFile(undefined)
      setFileList([])
      resetContext(defaultProjectId ?? null)
      dispatch(clearCurrentExpense())
    }
  }, [open, editingId, dispatch, form, defaultProjectId, resetContext])

  useEffect(() => {
    if (open && isEdit && currentExpense?.id === editingId) {
      form.setFieldsValue({
        date: dayjs(currentExpense.date),
        amount: parseFloat(currentExpense.amount),
        taxAmount: parseFloat(currentExpense.taxAmount),
        isTaxRecoverable: currentExpense.isTaxRecoverable,
        category: currentExpense.category,
        description: currentExpense.description,
        vendorName: currentExpense.vendorName ?? undefined,
        reference: currentExpense.reference ?? undefined,
        paymentMethod: currentExpense.paymentMethod,
        projectId: currentExpense.projectId ?? undefined,
        invoiceId: currentExpense.invoiceId ?? undefined,
        clientId: currentExpense.clientId ?? undefined,
        notes: currentExpense.notes ?? undefined,
      })

      if (currentExpense.projectId) {
        setShowProject(true)
        setLinkedProjectId(currentExpense.projectId)
        if (currentExpense.projectName) {
          setAutoProject({ id: currentExpense.projectId, name: currentExpense.projectName })
        }
        setProjectSelectKey(k => k + 1)
      }
      if (currentExpense.clientId) {
        setShowClient(true)
        setLinkedClientId(currentExpense.clientId)
        if (currentExpense.clientName) {
          setAutoClient({ id: currentExpense.clientId, name: currentExpense.clientName })
        }
        setClientSelectKey(k => k + 1)
      }
      if (currentExpense.invoiceId) {
        setInvoiceLinked(true)
        setInvoiceSelectKey(k => k + 1)

        if (currentExpense.projectId) setProjectLinked(true)
      }
    }
  }, [currentExpense, open, isEdit, editingId, form])

  const handleInvoiceSelect = useCallback(
    async (invoiceId: number | null) => {
      if (!invoiceId) {
        setInvoiceLinked(false)
        setProjectLinked(false)
        return
      }
      try {
        const inv = await invoiceApi.getInvoiceById(invoiceId)
        if (inv.projectId && inv.projectName) {
          form.setFieldValue('projectId', inv.projectId)
          setAutoProject({ id: inv.projectId, name: inv.projectName })
          setLinkedProjectId(inv.projectId)
          setShowProject(true)
          setProjectSelectKey(k => k + 1)
          setProjectLinked(true)
        }
        if (inv.clientId && inv.clientName) {
          form.setFieldValue('clientId', inv.clientId)
          setAutoClient({ id: inv.clientId, name: inv.clientName })
          setLinkedClientId(inv.clientId)
          setShowClient(true)
          setClientSelectKey(k => k + 1)
        }
        setInvoiceLinked(true)
      } catch {
        void 0
      }
    },
    [form]
  )

  const handleProjectSelect = useCallback(
    async (project: Project | null) => {
      const pid = project?.id ?? null
      setLinkedProjectId(pid)

      form.setFieldValue('invoiceId', undefined)
      setInvoiceSelectKey(k => k + 1)
      setInvoiceLinked(false)

      if (!project) {
        setProjectLinked(false)
        return
      }

      try {
        const proj = await clientApi.getClientById(project.client.id)
        if (proj.id && proj.name) {
          form.setFieldValue('clientId', proj.id)
          setAutoClient({ id: proj.id, name: proj.name })
          setLinkedClientId(proj.id)
          setShowClient(true)
          setClientSelectKey(k => k + 1)
          setProjectLinked(true)
        }
      } catch {
        void 0
      }
    },
    [form]
  )

  const handleClientSelect = useCallback(
    (clientId: number | null) => {
      setLinkedClientId(clientId)
      if (!clientId) {
        if (projectLinked) {
          form.setFieldValue('projectId', undefined)
          setLinkedProjectId(null)
          setProjectSelectKey(k => k + 1)
          setProjectLinked(false)
        }
        form.setFieldValue('invoiceId', undefined)
        setInvoiceSelectKey(k => k + 1)
        setInvoiceLinked(false)
      }
    },
    [form, projectLinked]
  )

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const data: CreateExpenseRequest = {
        date: values.date.format('YYYY-MM-DD'),
        amount: values.amount.toString(),
        taxAmount: (values.taxAmount ?? 0).toString(),
        isTaxRecoverable: values.isTaxRecoverable ?? false,
        category: values.category,
        description: values.description,
        vendorName: values.vendorName ?? null,
        reference: values.reference ?? null,
        paymentMethod: values.paymentMethod ?? PaymentMethodExpense.OTHER,
        projectId: values.projectId ?? defaultProjectId ?? null,
        invoiceId: values.invoiceId ?? defaultInvoiceId ?? null,
        clientId: values.clientId ?? null,
        notes: values.notes ?? null,
      }

      if (isEdit && editingId) {
        await dispatch(updateExpense({ id: editingId, data, receiptFile })).unwrap()
        void message.success('Dépense mise à jour')
      } else {
        await dispatch(createExpense({ data, receiptFile })).unwrap()
        void message.success('Dépense créée')
      }
      onSaved()
      onClose()
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : "Erreur lors de l'enregistrement"
      void message.error(msg)
    }
  }

  const categoryOptions = Object.entries(EXPENSE_CATEGORY_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  const paymentMethodOptions = Object.entries(PAYMENT_METHOD_EXPENSE_CONFIG).map(
    ([value, config]) => ({
      value,
      label: config.label,
    })
  )

  const projectSelectInitial =
    autoProject ??
    (currentExpense?.projectId && currentExpense.projectName
      ? { id: currentExpense.projectId, name: currentExpense.projectName }
      : null)

  const clientSelectInitial =
    autoClient ??
    (currentExpense?.clientId && currentExpense.clientName
      ? { id: currentExpense.clientId, name: currentExpense.clientName }
      : null)

  const invoiceSelectInitial =
    currentExpense?.invoiceId && currentExpense.invoiceNumber
      ? { id: currentExpense.invoiceId, number: currentExpense.invoiceNumber }
      : null

  const drawerWidth = Math.min(560, typeof window !== 'undefined' ? window.innerWidth - 12 : 560)

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="right"
      width={drawerWidth}
      push={false}
      maskClosable
      destroyOnClose
      styles={{
        body: { paddingTop: 8 },
        footer: { borderTop: `1px solid ${token.colorBorderSecondary}` },
      }}
      title={
        <Space align="start" size={10}>
          <FileTextOutlined style={{ color: token.colorPrimary, fontSize: 20, marginTop: 2 }} />
          <div>
            <Text strong style={{ display: 'block', fontSize: 16 }}>
              {isEdit ? 'Modifier la dépense' : 'Nouvelle dépense'}
            </Text>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              Montants en {currencySymbol}
            </Text>
          </div>
        </Space>
      }
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Space>
            <Button size="large" onClick={onClose}>
              Annuler
            </Button>
            <Button
              type="primary"
              size="large"
              loading={saving}
              onClick={() => void handleSubmit()}
            >
              {isEdit ? 'Enregistrer' : 'Créer la dépense'}
            </Button>
          </Space>
        </div>
      }
    >
      <Form
        className="erp-expense-form"
        form={form}
        layout="vertical"
        size="large"
        initialValues={{ isTaxRecoverable: false, taxAmount: 0 }}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="date"
              label="Date"
              rules={[{ required: true, message: 'Date requise' }]}
            >
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="category"
              label="Catégorie"
              rules={[{ required: true, message: 'Catégorie requise' }]}
            >
              <Select
                options={categoryOptions}
                placeholder="Sélectionner une catégorie"
                allowClear={false}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: 'Description requise' }]}
        >
          <Input placeholder="Description de la dépense" />
        </Form.Item>

        <Form.Item name="vendorName" label="Fournisseur">
          <Input placeholder="Nom du fournisseur" allowClear />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="amount"
              label={`Montant HT (${currencySymbol})`}
              rules={[{ required: true, message: 'Montant requis' }]}
            >
              <InputNumber style={{ width: '100%' }} min={0.01} precision={2} placeholder="0,00" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="taxAmount" label={`TVA (${currencySymbol})`}>
              <InputNumber style={{ width: '100%' }} min={0} precision={2} placeholder="0,00" />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="isTaxRecoverable" valuePropName="checked" style={{ marginBottom: 12 }}>
          <Checkbox>TVA déductible</Checkbox>
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item name="paymentMethod" label="Mode de paiement">
              <Select options={paymentMethodOptions} placeholder="Sélectionner" allowClear />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="reference" label="Référence">
              <Input placeholder="N° facture fournisseur, bon de commande…" allowClear />
            </Form.Item>
          </Col>
        </Row>

        <Divider orientation="left" orientationMargin={0} style={{ marginTop: 8 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Contexte (optionnel)
          </Text>
        </Divider>

        {!defaultInvoiceId && (
          <Form.Item name="invoiceId" label="Facture liée">
            <InvoiceSearchSelect
              key={invoiceSelectKey}
              initialInvoice={invoiceSelectInitial}
              projectId={linkedProjectId}
              onSelectInvoice={id => {
                void handleInvoiceSelect(id)
              }}
              placeholder="Rechercher une facture…"
            />
          </Form.Item>
        )}

        {!defaultProjectId &&
          (showProject ? (
            <Form.Item
              name="projectId"
              label="Projet"
              tooltip={
                invoiceLinked
                  ? 'Déterminé par la facture — effacez la facture pour modifier'
                  : undefined
              }
            >
              <ProjectSearchSelect
                key={projectSelectKey}
                initialProject={projectSelectInitial}
                onSelectProject={p => {
                  void handleProjectSelect(p)
                }}
                disabled={invoiceLinked}
              />
            </Form.Item>
          ) : (
            <Button
              type="link"
              icon={<PlusOutlined />}
              style={{ padding: 0, marginBottom: 16 }}
              onClick={() => setShowProject(true)}
            >
              Lier à un projet
            </Button>
          ))}

        {showClient ? (
          <Form.Item
            name="clientId"
            label="Client"
            tooltip={
              invoiceLinked || projectLinked
                ? 'Déterminé par la facture / le projet — effacez-les pour modifier'
                : undefined
            }
          >
            <ClientSearchSelect
              key={clientSelectKey}
              initialClient={clientSelectInitial}
              disabled={invoiceLinked || projectLinked}
              onChange={value => handleClientSelect(typeof value === 'number' ? value : null)}
            />
          </Form.Item>
        ) : (
          <Button
            type="link"
            icon={<PlusOutlined />}
            style={{ padding: 0, marginBottom: 16 }}
            onClick={() => setShowClient(true)}
          >
            Lier à un client
          </Button>
        )}

        <Form.Item name="notes" label="Notes" extra="Optionnel.">
          <Input.TextArea
            rows={3}
            placeholder="Informations complémentaires…"
            showCount
            maxLength={1000}
          />
        </Form.Item>

        <Form.Item label="Justificatif" extra="Photo, scan ou PDF (un seul fichier).">
          <Upload.Dragger
            name="receipt"
            beforeUpload={file => {
              setReceiptFile(file)
              setFileList([{ uid: '-1', name: file.name, status: 'done' }])
              return false
            }}
            fileList={fileList}
            onRemove={() => {
              setReceiptFile(undefined)
              setFileList([])
            }}
            accept="image/*,application/pdf"
            maxCount={1}
            style={{
              background: token.colorFillAlter,
              borderColor: token.colorBorder,
            }}
          >
            <p className="ant-upload-drag-icon">
              <InboxOutlined style={{ color: token.colorPrimary, fontSize: 28 }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 14 }}>
              Cliquez ou glissez le justificatif ici
            </p>
            <p className="ant-upload-hint" style={{ fontSize: 12 }}>
              Un seul fichier — image ou PDF
            </p>
          </Upload.Dragger>
        </Form.Item>
      </Form>
    </Drawer>
  )
}

export default ExpenseModal
