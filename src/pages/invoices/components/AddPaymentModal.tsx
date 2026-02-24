import React, { useState } from 'react'
import { Modal, Form, InputNumber, DatePicker, Select, Input, Upload, Button, message } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import type { UploadFile } from 'antd/es/upload'
import dayjs from 'dayjs'
import { useAppDispatch } from '@redux/store.tsx'
import { addPayment, type AddPaymentRequest, type PaymentMethodValue } from '@redux/features/invoice'

interface Props {
  open: boolean
  invoiceId: number
  remainingAmount: number
  currencySymbol: string
  onClose: () => void
}

const AddPaymentModal: React.FC<Props> = ({ open, invoiceId, remainingAmount, currencySymbol, onClose }) => {
  const dispatch = useAppDispatch()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [fileList, setFileList] = useState<UploadFile[]>([])

  const handleOk = async () => {
    try {
      const values = await form.validateFields()
      setSaving(true)

      const data: AddPaymentRequest = {
        amount: values.amount.toString(),
        paymentDate: values.paymentDate.format('YYYY-MM-DD'),
        paymentMethod: values.paymentMethod as PaymentMethodValue,
        reference: values.reference || undefined,
        notes: values.notes || undefined,
      }

      const receiptFile = fileList[0]?.originFileObj as File | undefined

      await dispatch(addPayment({ id: invoiceId, data, receiptFile })).unwrap()
      message.success('Paiement ajouté avec succès')
      form.resetFields()
      setFileList([])
      onClose()
    } catch (err: any) {
      if (err?.errorFields) return // form validation error
      message.error(err?.message ?? 'Erreur lors de l\'ajout du paiement')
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
      title="Ajouter un paiement"
      open={open}
      onOk={handleOk}
      onCancel={handleClose}
      okText="Enregistrer"
      cancelText="Annuler"
      confirmLoading={saving}
      width={480}
    >
      <Form form={form} layout="vertical" initialValues={{ paymentDate: dayjs(), paymentMethod: 'BANK_TRANSFER' }}>
        <Form.Item
          name="amount"
          label={`Montant (${currencySymbol})`}
          rules={[
            { required: true, message: 'Le montant est requis' },
            { type: 'number', min: 0.01, message: 'Le montant doit être supérieur à 0' },
            { type: 'number', max: remainingAmount, message: `Le montant ne peut pas dépasser ${remainingAmount.toFixed(2)} ${currencySymbol}` },
          ]}
        >
          <InputNumber
            style={{ width: '100%' }}
            precision={2}
            min={0.01}
            max={remainingAmount}
            placeholder={`Max: ${remainingAmount.toFixed(2)} ${currencySymbol}`}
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
            <Button icon={<UploadOutlined />}>Joindre un justificatif</Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default AddPaymentModal
