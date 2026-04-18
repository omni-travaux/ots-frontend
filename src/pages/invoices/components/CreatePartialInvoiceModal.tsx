import React, { useState } from 'react'
import {
  Modal,
  Form,
  DatePicker,
  InputNumber,
  Input,
  Table,
  Checkbox,
  message,
  Typography,
  Space,
} from 'antd'
import { useAppDispatch } from '@redux/store.tsx'
import { createPartialInvoice, type Invoice, type InvoiceLineDto } from '@redux/features/invoice'

const { Text } = Typography

interface Props {
  open: boolean
  parentInvoice: Invoice
  currencySymbol: string
  onClose: () => void
  onCreated: (invoiceId: number) => void
}

const CreatePartialInvoiceModal: React.FC<Props> = ({
  open,
  parentInvoice,
  currencySymbol,
  onClose,
  onCreated,
}) => {
  const dispatch = useAppDispatch()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [selectedLineIds, setSelectedLineIds] = useState<number[]>([])

  const billableLines = parentInvoice.lines.filter(
    l => l.lineType === 'PRODUCT' || l.lineType === 'SERVICE'
  )

  const selectedTotal = billableLines
    .filter(l => l.id && selectedLineIds.includes(l.id))
    .reduce((sum, l) => sum + parseFloat(l.lineTotal), 0)

  const handleOk = async () => {
    if (selectedLineIds.length === 0) {
      message.warning('Veuillez sélectionner au moins une ligne')
      return
    }

    try {
      const values = await form.validateFields()
      setSaving(true)

      const result = await dispatch(
        createPartialInvoice({
          parentId: parentInvoice.id,
          data: {
            paymentTermsDays: values.paymentTermsDays || undefined,
            dueDate: values.dueDate?.format('YYYY-MM-DD') || undefined,
            notes: values.notes || undefined,
            internalNotes: values.internalNotes || undefined,
            selectedLineIds,
          },
        })
      ).unwrap()

      message.success('Acompte créé avec succès')
      form.resetFields()
      setSelectedLineIds([])
      onCreated(result.id)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.message ?? "Erreur lors de la création de l'acompte")
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    form.resetFields()
    setSelectedLineIds([])
    onClose()
  }

  const lineColumns = [
    {
      title: '',
      key: 'select',
      width: 40,
      render: (_: unknown, record: InvoiceLineDto) =>
        record.id ? (
          <Checkbox
            checked={selectedLineIds.includes(record.id)}
            onChange={e => {
              setSelectedLineIds(prev =>
                e.target.checked ? [...prev, record.id!] : prev.filter(id => id !== record.id)
              )
            }}
          />
        ) : null,
    },
    { title: 'Désignation', dataIndex: ['product', 'designation'], key: 'designation' },
    {
      title: 'Qté',
      dataIndex: ['product', 'quantity'],
      key: 'qty',
      width: 70,
      align: 'right' as const,
    },
    { title: 'Unité', dataIndex: ['product', 'unitLabel'], key: 'unit', width: 60 },
    {
      title: `Montant HT (${currencySymbol})`,
      dataIndex: 'lineTotal',
      key: 'lineTotal',
      width: 130,
      align: 'right' as const,
      render: (v: string) => parseFloat(v).toFixed(2),
    },
  ]

  return (
    <Modal
      title={`Créer un acompte — ${parentInvoice.number}`}
      open={open}
      onOk={handleOk}
      onCancel={handleClose}
      okText="Créer l'acompte"
      cancelText="Annuler"
      confirmLoading={saving}
      width={700}
    >
      <Text type="secondary">Sélectionnez les lignes à inclure dans cet acompte :</Text>

      <Table
        rowKey="id"
        dataSource={billableLines}
        columns={lineColumns}
        pagination={false}
        size="small"
        style={{ margin: '12px 0' }}
        footer={() =>
          selectedLineIds.length > 0 ? (
            <Space>
              <Text strong>Total sélectionné :</Text>
              <Text strong style={{ color: '#1890ff' }}>
                {selectedTotal.toFixed(2)} {currencySymbol} HT
              </Text>
            </Space>
          ) : null
        }
      />

      <Form form={form} layout="vertical">
        <Form.Item name="paymentTermsDays" label="Délai de paiement (jours)">
          <InputNumber style={{ width: '100%' }} min={0} placeholder="Ex: 30" />
        </Form.Item>

        <Form.Item name="dueDate" label="Date d'échéance">
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>

        <Form.Item name="notes" label="Notes (visibles par le client)">
          <Input.TextArea rows={2} />
        </Form.Item>

        <Form.Item name="internalNotes" label="Notes internes">
          <Input.TextArea rows={2} />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default CreatePartialInvoiceModal
