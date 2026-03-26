import React, { useCallback, useEffect, useState } from 'react'
import {
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Checkbox,
  Upload,
  Button,
  message,
} from 'antd'
import { UploadOutlined } from '@ant-design/icons'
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
import invoiceApi from '@/services/api/invoiceApi'
import type { Project } from '@redux/features/project/project.types'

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
  const dispatch = useAppDispatch()
  const [form] = Form.useForm<FormValues>()
  const { saving, currentExpense } = useSelector((state: RootState) => state.expenses)
  const [receiptFile, setReceiptFile] = useState<File | undefined>()
  const [fileList, setFileList] = useState<UploadFile[]>([])

  // Tracks the currently linked project ID — used to filter the invoice search
  const [linkedProjectId, setLinkedProjectId] = useState<number | null>(defaultProjectId ?? null)
  // When an invoice is selected, project is locked to that invoice's project
  const [invoiceLinked, setInvoiceLinked] = useState(false)
  // Key increments force the async selects to remount (reset their internal state)
  const [invoiceSelectKey, setInvoiceSelectKey] = useState(0)
  const [projectSelectKey, setProjectSelectKey] = useState(0)
  // Holds a project auto-filled from an invoice selection (for ProjectSearchSelect initialProject)
  const [autoProject, setAutoProject] = useState<{ id: number; name: string } | null>(null)

  const isEdit = !!editingId

  useEffect(() => {
    if (open) {
      if (editingId) void dispatch(fetchExpenseById(editingId))
    } else {
      form.resetFields()
      setReceiptFile(undefined)
      setFileList([])
      setLinkedProjectId(defaultProjectId ?? null)
      setInvoiceLinked(false)
      setInvoiceSelectKey(0)
      setProjectSelectKey(0)
      setAutoProject(null)
      dispatch(clearCurrentExpense())
    }
  }, [open, editingId, dispatch, form, defaultProjectId])

  useEffect(() => {
    if (open && isEdit && currentExpense && currentExpense.id === editingId) {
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
        notes: currentExpense.notes ?? undefined,
      })
      setLinkedProjectId(currentExpense.projectId ?? null)
      setInvoiceLinked(!!currentExpense.invoiceId)
    }
  }, [currentExpense, open, isEdit, editingId, form])

  // When user picks (or clears) a project → filter invoice search to that project
  const handleProjectSelect = useCallback((project: Project | null) => {
    const pid = project?.id ?? null
    setLinkedProjectId(pid)
    // Reset the invoice field — the previously linked invoice may not belong to this project
    form.setFieldValue('invoiceId', undefined)
    setInvoiceSelectKey(k => k + 1)
  }, [form])

  // When user picks (or clears) an invoice → auto-fill & lock/unlock the project field
  const handleInvoiceSelect = useCallback(async (invoiceId: number | null) => {
    if (!invoiceId) {
      // Invoice cleared — unlock project field (keep current value, user can change it)
      setInvoiceLinked(false)
      return
    }
    try {
      const inv = await invoiceApi.getInvoiceById(invoiceId)
      if (inv.projectId && inv.projectName) {
        form.setFieldValue('projectId', inv.projectId)
        setAutoProject({ id: inv.projectId, name: inv.projectName })
        setLinkedProjectId(inv.projectId)
        setProjectSelectKey(k => k + 1)
      }
      // Lock project field — its value is determined by the invoice
      setInvoiceLinked(true)
    } catch {
      // Best-effort — if fetch fails, project field stays editable
    }
  }, [form])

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
            : 'Erreur lors de l\'enregistrement'
      void message.error(msg)
    }
  }

  const categoryOptions = Object.entries(EXPENSE_CATEGORY_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  const paymentMethodOptions = Object.entries(PAYMENT_METHOD_EXPENSE_CONFIG).map(([value, config]) => ({
    value,
    label: config.label,
  }))

  // Derive the initialProject for ProjectSearchSelect:
  // auto-filled from invoice takes precedence over edit-mode data
  const projectSelectInitial = autoProject ?? (
    currentExpense?.projectId && currentExpense.projectName
      ? { id: currentExpense.projectId, name: currentExpense.projectName }
      : null
  )

  return (
    <Modal
      open={open}
      title={isEdit ? 'Modifier la dépense' : 'Nouvelle dépense'}
      onCancel={onClose}
      onOk={() => { void handleSubmit() }}
      okText={isEdit ? 'Enregistrer' : 'Créer'}
      cancelText="Annuler"
      confirmLoading={saving}
      width={640}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" initialValues={{ isTaxRecoverable: false, taxAmount: 0 }}>
        <Form.Item name="date" label="Date" rules={[{ required: true, message: 'Date requise' }]}>
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>

        <Form.Item
          name="category"
          label="Catégorie"
          rules={[{ required: true, message: 'Catégorie requise' }]}
        >
          <Select options={categoryOptions} placeholder="Sélectionner une catégorie" />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: 'Description requise' }]}
        >
          <Input placeholder="Description de la dépense" />
        </Form.Item>

        <Form.Item name="vendorName" label="Fournisseur">
          <Input placeholder="Nom du fournisseur" />
        </Form.Item>

        <Form.Item name="amount" label="Montant HT (MAD)" rules={[{ required: true, message: 'Montant requis' }]}>
          <InputNumber
            style={{ width: '100%' }}
            min={0.01}
            precision={2}
            placeholder="0.00"
          />
        </Form.Item>

        <Form.Item name="taxAmount" label="TVA (MAD)">
          <InputNumber style={{ width: '100%' }} min={0} precision={2} placeholder="0.00" />
        </Form.Item>

        <Form.Item name="isTaxRecoverable" valuePropName="checked">
          <Checkbox>TVA déductible</Checkbox>
        </Form.Item>

        <Form.Item name="paymentMethod" label="Mode de paiement">
          <Select options={paymentMethodOptions} placeholder="Sélectionner" />
        </Form.Item>

        <Form.Item name="reference" label="Référence">
          <Input placeholder="N° facture fournisseur, bon de commande..." />
        </Form.Item>

        {!defaultProjectId && (
          <Form.Item
            name="projectId"
            label="Projet (optionnel)"
            tooltip={invoiceLinked ? 'Déterminé par la facture sélectionnée — effacez la facture pour modifier' : undefined}
          >
            <ProjectSearchSelect
              key={projectSelectKey}
              initialProject={projectSelectInitial}
              onSelectProject={handleProjectSelect}
              disabled={invoiceLinked}
            />
          </Form.Item>
        )}

        {!defaultInvoiceId && (
          <Form.Item name="invoiceId" label="Facture liée (optionnel)">
            <InvoiceSearchSelect
              key={invoiceSelectKey}
              initialInvoice={
                currentExpense?.invoiceId && currentExpense.invoiceNumber
                  ? { id: currentExpense.invoiceId, number: currentExpense.invoiceNumber }
                  : null
              }
              projectId={linkedProjectId}
              onSelectInvoice={(id) => { void handleInvoiceSelect(id) }}
              placeholder="Associer à une facture"
            />
          </Form.Item>
        )}

        <Form.Item name="notes" label="Notes">
          <Input.TextArea rows={3} placeholder="Informations complémentaires..." />
        </Form.Item>

        <Form.Item label="Justificatif (photo/scan)">
          <Upload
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
          >
            <Button icon={<UploadOutlined />}>Sélectionner un fichier</Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default ExpenseModal
