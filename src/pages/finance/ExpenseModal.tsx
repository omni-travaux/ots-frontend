import React, { useEffect, useState } from 'react'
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
import { fetchInvoices, type InvoiceSummary } from '@redux/features/invoice'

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
  const projects = useSelector((state: RootState) => state.projects.data)
  const invoices = useSelector((state: RootState): InvoiceSummary[] => state.invoices.items)
  const { saving, currentExpense } = useSelector((state: RootState) => state.expenses)
  const [receiptFile, setReceiptFile] = useState<File | undefined>()
  const [fileList, setFileList] = useState<UploadFile[]>([])

  const isEdit = !!editingId

  useEffect(() => {
    if (open) {
      if (editingId) void dispatch(fetchExpenseById(editingId))
      if (invoices.length === 0) void dispatch(fetchInvoices({ filters: {} }))
    } else {
      form.resetFields()
      setReceiptFile(undefined)
      setFileList([])
      dispatch(clearCurrentExpense())
    }
  }, [open, editingId, dispatch, form])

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
    }
  }, [currentExpense, open, isEdit, editingId, form])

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
    } catch (err) {
      if (err instanceof Error) {
        void message.error(err.message)
      }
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

  const projectOptions = projects.map(p => ({ value: p.id, label: p.name }))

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
          <Form.Item name="projectId" label="Projet (optionnel)">
            <Select
              options={projectOptions}
              placeholder="Associer à un projet"
              allowClear
              showSearch
              filterOption={(input, option) =>
                (option?.label?.toString() ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
        )}

        {!defaultInvoiceId && (
          <Form.Item name="invoiceId" label="Facture liée (optionnel)">
            <Select
              options={invoices.map((inv: InvoiceSummary) => ({
                value: inv.id,
                label: `${inv.number} — ${inv.clientName}`,
              }))}
              placeholder="Associer à une facture"
              allowClear
              showSearch
              filterOption={(input, option) =>
                (option?.label?.toString() ?? '').toLowerCase().includes(input.toLowerCase())
              }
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
