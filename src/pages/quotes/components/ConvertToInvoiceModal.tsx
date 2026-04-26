import React, { useState } from 'react'
import {
  Modal,
  Form,
  Radio,
  DatePicker,
  InputNumber,
  Input,
  Table,
  Checkbox,
  message,
  Typography,
  Space,
  Divider,
  Alert,
  theme,
} from 'antd'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@redux/store.tsx'
import {
  convertQuoteToInvoice,
  type ConvertQuoteToInvoiceRequest,
  type InvoiceTypeValue,
} from '@redux/features/invoice'
import type { Quote, QuoteLineDto } from '@redux/features/quote/quote.types'

const { Text } = Typography

interface Props {
  open: boolean
  quote: Quote
  currencySymbol: string
  onClose: () => void
}

const ConvertToInvoiceModal: React.FC<Props> = ({ open, quote, currencySymbol, onClose }) => {
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [form] = Form.useForm()
  const [saving, setSaving] = useState(false)
  const [invoiceType, setInvoiceType] = useState<InvoiceTypeValue>('STANDARD')
  const [selectedLineIds, setSelectedLineIds] = useState<number[]>([])

  const billableLines = quote.lines.filter(
    l => l.lineType === 'PRODUCT' || l.lineType === 'SERVICE'
  )
  const isPartialMode = invoiceType === 'PARTIAL'

  const linesToUse = isPartialMode
    ? billableLines.filter(l => l.id && selectedLineIds.includes(l.id))
    : billableLines

  const selectedTotal = linesToUse.reduce((sum, l) => sum + parseFloat(l.lineTotal), 0)

  const handleOk = async () => {
    if (isPartialMode && selectedLineIds.length === 0) {
      message.warning('Veuillez sélectionner au moins une ligne')
      return
    }

    try {
      const values = await form.validateFields()
      setSaving(true)

      const data: ConvertQuoteToInvoiceRequest = {
        invoiceType,
        paymentTermsDays: values.paymentTermsDays || undefined,
        dueDate: values.dueDate?.format('YYYY-MM-DD') || undefined,
        notes: values.notes || undefined,
        internalNotes: values.internalNotes || undefined,
        selectedLineIds: isPartialMode ? selectedLineIds : undefined,
      }

      const result = await dispatch(convertQuoteToInvoice({ quoteId: quote.id, data })).unwrap()
      message.success('Facture créée avec succès')
      form.resetFields()
      setSelectedLineIds([])
      setInvoiceType('STANDARD')
      onClose()
      navigate(`/factures/${result.id}`)
    } catch (err: any) {
      if (err?.errorFields) return
      message.error(err?.message ?? 'Erreur lors de la conversion')
    } finally {
      setSaving(false)
    }
  }

  const handleClose = () => {
    form.resetFields()
    setSelectedLineIds([])
    setInvoiceType('STANDARD')
    onClose()
  }

  const lineColumns = [
    {
      title: '',
      key: 'select',
      width: 40,
      render: (_: unknown, record: QuoteLineDto) =>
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
      title="Convertir en facture"
      open={open}
      onOk={handleOk}
      onCancel={handleClose}
      okText="Créer la facture"
      cancelText="Annuler"
      confirmLoading={saving}
      width={700}
    >
      <Form form={form} layout="vertical">
        <Form.Item name="invoiceType" label="Type de facturation" initialValue="STANDARD">
          <Radio.Group value={invoiceType} onChange={e => setInvoiceType(e.target.value)}>
            <Space direction="vertical">
              <Radio value="STANDARD">
                <strong>Facture complète</strong>
                <br />
                <Text type="secondary">Une seule facture couvrant 100% du devis</Text>
              </Radio>
              <Radio value="PARENT">
                <strong>Facture globale avec acomptes</strong>
                <br />
                <Text type="secondary">
                  Crée une facture de référence depuis laquelle vous pourrez générer des acomptes
                  progressifs
                </Text>
              </Radio>
              <Radio value="PARTIAL">
                <strong>Acompte simple</strong>
                <br />
                <Text type="secondary">Sélectionnez les lignes à facturer maintenant</Text>
              </Radio>
            </Space>
          </Radio.Group>
        </Form.Item>

        {invoiceType === 'PARENT' && (
          <Alert
            message="La facture globale couvre la totalité du devis. Depuis la page de cette facture, vous pourrez ensuite créer des acomptes pour chaque tranche de travaux."
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {isPartialMode && (
          <>
            <Divider orientation="left">Lignes à inclure</Divider>
            <Table
              rowKey="id"
              dataSource={billableLines}
              columns={lineColumns}
              pagination={false}
              size="small"
              style={{ marginBottom: 16 }}
              footer={() =>
                selectedLineIds.length > 0 ? (
                  <Space>
                    <Text strong>Total sélectionné :</Text>
                    <Text strong style={{ color: token.colorPrimary }}>
                      {selectedTotal.toFixed(2)} {currencySymbol} HT
                    </Text>
                  </Space>
                ) : null
              }
            />
          </>
        )}

        <Divider orientation="left">Conditions de paiement</Divider>

        <Form.Item name="paymentTermsDays" label="Délai de paiement (jours)">
          <InputNumber style={{ width: '100%' }} min={0} placeholder="Ex: 30" />
        </Form.Item>

        <Form.Item
          name="dueDate"
          label="Date d'échéance (optionnel — calculée automatiquement si délai renseigné)"
        >
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
        </Form.Item>

        <Form.Item name="notes" label="Notes (visibles par le client)">
          <Input.TextArea rows={2} />
        </Form.Item>

        <Form.Item name="internalNotes" label="Notes internes">
          <Input.TextArea rows={2} />
        </Form.Item>

        <Divider />
        <Space>
          <Text type="secondary">Devis :</Text>
          <Text strong>{quote.number}</Text>
          <Text type="secondary">Total TTC :</Text>
          <Text strong>
            {parseFloat(quote.totals.totalTtc).toFixed(2)} {currencySymbol}
          </Text>
        </Space>
      </Form>
    </Modal>
  )
}

export default ConvertToInvoiceModal
