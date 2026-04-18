import React, { useEffect, useState } from 'react'
import { Modal, Form, InputNumber, DatePicker, Select, Input, Upload, Button, message } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd/es/upload'
import dayjs from 'dayjs'
import { useAppDispatch } from '@redux/store.tsx'
import {
  addPayment,
  updatePayment,
  type AddPaymentRequest,
  type InvoicePayment,
  type PaymentMethodValue,
  type UpdatePaymentRequest,
} from '@redux/features/invoice'

interface PaymentFormValues {
  amount: number
  paymentDate: dayjs.Dayjs
  paymentMethod: PaymentMethodValue
  reference?: string
  notes?: string
}

interface Props {
  open: boolean
  invoiceId: number
  remainingAmount: number
  maxAmount?: number
  initialPayment?: InvoicePayment | null
  currencySymbol: string
  onClose: () => void
}

const AddPaymentModal: React.FC<Props> = ({
  open,
  invoiceId,
  remainingAmount,
  maxAmount,
  initialPayment,
  currencySymbol,
  onClose,
}) => {
  const dispatch = useAppDispatch()
  const [form] = Form.useForm<PaymentFormValues>()
  const [saving, setSaving] = useState(false)
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const allowedMaxAmount = Math.max(0, Number(maxAmount ?? remainingAmount ?? 0))
  const isEditMode = !!initialPayment

  useEffect(() => {
    if (!open) return
    if (initialPayment) {
      form.setFieldsValue({
        amount: Number(initialPayment.amount),
        paymentDate: dayjs(initialPayment.paymentDate),
        paymentMethod: initialPayment.paymentMethod,
        reference: initialPayment.reference ?? undefined,
        notes: initialPayment.notes ?? undefined,
      })
      return
    }
    form.setFieldsValue({ paymentDate: dayjs(), paymentMethod: 'BANK_TRANSFER' })
  }, [open, initialPayment, form])

  const handleOk = async () => {
    try {
      const values = await form.validateFields()

      // Defensive guard in case value slips through browser/form edge-cases.
      if (Number(values.amount) > allowedMaxAmount) {
        message.error(
          `Le montant ne peut pas depasser ${allowedMaxAmount.toFixed(2)} ${currencySymbol}`
        )
        return
      }

      setSaving(true)

      const data: AddPaymentRequest | UpdatePaymentRequest = {
        amount: values.amount.toString(),
        paymentDate: values.paymentDate.format('YYYY-MM-DD'),
        paymentMethod: values.paymentMethod,
        reference: values.reference ?? undefined,
        notes: values.notes ?? undefined,
      }

      const receiptFile = fileList[0]?.originFileObj as File | undefined

      if (isEditMode && initialPayment) {
        await dispatch(
          updatePayment({
            invoiceId,
            paymentId: initialPayment.id,
            data: data as UpdatePaymentRequest,
            receiptFile,
          })
        ).unwrap()
        message.success('Paiement modifie avec succes')
      } else {
        await dispatch(
          addPayment({ id: invoiceId, data: data as AddPaymentRequest, receiptFile })
        ).unwrap()
        message.success('Paiement ajoute avec succes')
      }
      form.resetFields()
      setFileList([])
      onClose()
    } catch (err: unknown) {
      if (typeof err === 'object' && err !== null && 'errorFields' in err) return
      const rawMessage =
        typeof err === 'object' && err !== null && 'message' in err
          ? (err as { message?: unknown }).message
          : undefined
      const errorMessage = typeof rawMessage === 'string' ? rawMessage : undefined
      message.error(errorMessage ?? "Erreur lors de l'ajout du paiement")
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    form.resetFields()
    setFileList([])
    onClose()
  }

  return (
    <Modal
      title={isEditMode ? 'Modifier le paiement' : 'Ajouter un paiement'}
      open={open}
      onOk={handleOk}
      onCancel={handleClose}
      okText="Enregistrer"
      cancelText="Annuler"
      confirmLoading={saving}
      width={480}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ paymentDate: dayjs(), paymentMethod: 'BANK_TRANSFER' }}
      >
        <Form.Item
          name="amount"
          label={`Montant (${currencySymbol})`}
          rules={[
            { required: true, message: 'Le montant est requis' },
            {
              validator: (_, value: number | undefined) => {
                if (value == null) {
                  return Promise.reject(new Error('Le montant est requis'))
                }
                if (value < 0.01) {
                  return Promise.reject(new Error('Le montant doit etre superieur a 0'))
                }
                if (value > allowedMaxAmount) {
                  return Promise.reject(
                    new Error(
                      `Le montant ne peut pas depasser ${allowedMaxAmount.toFixed(2)} ${currencySymbol}`
                    )
                  )
                }
                return Promise.resolve()
              },
            },
          ]}
        >
          <InputNumber
            style={{ width: '100%' }}
            precision={2}
            min={0.01}
            max={allowedMaxAmount}
            placeholder={`Max: ${allowedMaxAmount.toFixed(2)} ${currencySymbol}`}
            suffix={currencySymbol}
          />
        </Form.Item>

        <Form.Item
          name="paymentDate"
          label="Date de paiement"
          rules={[{ required: true, message: 'La date est requise' }]}
        >
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>

        <Form.Item
          name="paymentMethod"
          label="Mode de paiement"
          rules={[{ required: true, message: 'Le mode de paiement est requis' }]}
        >
          <Select
            options={[
              { value: 'BANK_TRANSFER', label: 'Virement bancaire' },
              { value: 'CASH', label: 'Espèces' },
              { value: 'CHECK', label: 'Chèque' },
              { value: 'OTHER', label: 'Autre' },
            ]}
          />
        </Form.Item>

        <Form.Item name="reference" label="Référence (n° chèque, virement...)">
          <Input placeholder="Ex: CHQ-12345" />
        </Form.Item>

        <Form.Item name="notes" label="Notes">
          <Input.TextArea rows={2} placeholder="Informations complémentaires..." />
        </Form.Item>

        <Form.Item label="Justificatif (photo / scan)">
          <Upload
            beforeUpload={() => false}
            fileList={fileList}
            onChange={({ fileList: list }) => setFileList(list.slice(-1))}
            accept="image/*,application/pdf"
            maxCount={1}
          >
            <Button icon={<UploadOutlined />}>
              {isEditMode ? 'Remplacer le justificatif' : 'Joindre un justificatif'}
            </Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default AddPaymentModal
