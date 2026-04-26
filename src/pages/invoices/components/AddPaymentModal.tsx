import React, { useEffect, useState } from 'react'
import {
  Drawer,
  Form,
  InputNumber,
  DatePicker,
  Input,
  Upload,
  Button,
  message,
  theme,
  Row,
  Col,
  Space,
  Segmented,
  Typography,
  Collapse,
  Select,
} from 'antd'
import type { SegmentedProps } from 'antd'
import {
  DollarCircleOutlined,
  InboxOutlined,
  FileAddOutlined,
  PercentageOutlined,
  ThunderboltOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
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

const { Text } = Typography

interface PaymentFormValues {
  amount: number
  paymentDate: dayjs.Dayjs
  paymentMethod: PaymentMethodValue
  reference?: string
  notes?: string
}

const METHOD_OPTIONS: { value: PaymentMethodValue; label: string }[] = [
  { value: 'BANK_TRANSFER', label: 'Virement' },
  { value: 'CASH', label: 'Espèces' },
  { value: 'CHECK', label: 'Chèque' },
  { value: 'OTHER', label: 'Autre' },
]

const methodSegmentedOptions: SegmentedProps['options'] = METHOD_OPTIONS.map(
  ({ value, label }) => ({ value, label })
)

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
  const { token } = theme.useToken()
  const dispatch = useAppDispatch()
  const [form] = Form.useForm<PaymentFormValues>()
  const [saving, setSaving] = useState(false)
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const allowedMaxAmount = Math.max(0, Number(maxAmount ?? remainingAmount ?? 0))
  const isEditMode = !!initialPayment
  const [viewMode, setViewMode] = useState<'quick' | 'full'>('quick')

  useEffect(() => {
    if (!open) return
    if (initialPayment) {
      const hasDetails = !!(
        initialPayment.reference?.trim() ||
        initialPayment.notes?.trim() ||
        initialPayment.receiptUrl
      )
      setViewMode(hasDetails ? 'full' : 'quick')
      form.setFieldsValue({
        amount: Number(initialPayment.amount),
        paymentDate: dayjs(initialPayment.paymentDate),
        paymentMethod: initialPayment.paymentMethod,
        reference: initialPayment.reference ?? undefined,
        notes: initialPayment.notes ?? undefined,
      })
      return
    }
    setViewMode('quick')
    form.setFieldsValue({
      paymentDate: dayjs(),
      paymentMethod: 'BANK_TRANSFER',
    })
  }, [open, initialPayment, form])

  const setAmountFromPercent = (pct: number) => {
    const v = Math.round(allowedMaxAmount * pct * 100) / 100
    if (v >= 0.01) {
      form.setFieldValue('amount', v)
    }
  }

  const handleOk = async () => {
    try {
      const values = await form.validateFields()

      if (Number(values.amount) > allowedMaxAmount) {
        message.error(
          `Le montant ne peut pas dépasser ${allowedMaxAmount.toFixed(2)} ${currencySymbol}`
        )
        return
      }

      setSaving(true)

      const data: AddPaymentRequest | UpdatePaymentRequest = {
        amount: values.amount.toString(),
        paymentDate: values.paymentDate.format('YYYY-MM-DD'),
        paymentMethod: values.paymentMethod,
        reference: values.reference?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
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
        message.success('Paiement modifié avec succès')
      } else {
        await dispatch(
          addPayment({ id: invoiceId, data: data as AddPaymentRequest, receiptFile })
        ).unwrap()
        message.success('Paiement ajouté avec succès')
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

  const summaryPanelStyle: React.CSSProperties = {
    marginBottom: 16,
    padding: '12px 14px',
    borderRadius: token.borderRadiusLG,
    background: token.colorInfoBg,
    border: `1px solid ${token.colorPrimary}33`,
  }

  const drawerWidth = Math.min(
    viewMode === 'quick' ? 420 : 520,
    typeof window !== 'undefined' ? window.innerWidth - 12 : 520
  )

  return (
    <Drawer
      title={
        <Space size={10} align="start">
          <DollarCircleOutlined style={{ color: token.colorPrimary, fontSize: 20, marginTop: 2 }} />
          <div>
            <Text strong style={{ display: 'block', fontSize: 16 }}>
              {isEditMode ? 'Modifier le paiement' : 'Nouveau paiement'}
            </Text>
            {!isEditMode && viewMode === 'quick' && (
              <Text
                type="secondary"
                style={{ display: 'block', fontSize: 12, fontWeight: 400, marginTop: 2 }}
              >
                Saisie rapide : l’essentiel en un écran
              </Text>
            )}
            {!isEditMode && viewMode === 'full' && (
              <Text
                type="secondary"
                style={{ display: 'block', fontSize: 12, fontWeight: 400, marginTop: 2 }}
              >
                Référence, notes et justificatif
              </Text>
            )}
          </div>
        </Space>
      }
      placement="right"
      width={drawerWidth}
      open={open}
      onClose={handleClose}
      afterOpenChange={visible => {
        if (!visible) {
          form.resetFields()
          setFileList([])
        }
      }}
      destroyOnClose
      maskClosable
      push={false}
      styles={{
        body: { paddingTop: 8 },
        footer: { borderTop: `1px solid ${token.colorBorderSecondary}` },
      }}
      footer={
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Space size="middle">
            <Button size="large" onClick={handleClose}>
              Annuler
            </Button>
            <Button type="primary" size="large" loading={saving} onClick={handleOk}>
              {viewMode === 'quick' && !isEditMode ? 'Enregistrer le versement' : 'Enregistrer'}
            </Button>
          </Space>
        </div>
      }
    >
      {allowedMaxAmount > 0 && (
        <div style={summaryPanelStyle}>
          <Text type="secondary" style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>
            Plafond pour ce versement
          </Text>
          <Text
            strong
            style={{ fontSize: 18, color: token.colorPrimary, fontVariantNumeric: 'tabular-nums' }}
          >
            {allowedMaxAmount.toFixed(2)} {currencySymbol}
          </Text>
        </div>
      )}

      <Form
        form={form}
        layout="vertical"
        size="large"
        initialValues={{
          paymentDate: dayjs(),
          paymentMethod: 'BANK_TRANSFER' as PaymentMethodValue,
        }}
      >
        <Segmented
          block
          size="large"
          value={viewMode}
          onChange={v => setViewMode(v as 'quick' | 'full')}
          options={[
            {
              value: 'quick',
              label: (
                <Space>
                  <ThunderboltOutlined />
                  Paiement rapide
                </Space>
              ),
            },
            {
              value: 'full',
              label: (
                <Space>
                  <UnorderedListOutlined />
                  Complet
                </Space>
              ),
            },
          ]}
          style={{ marginBottom: 20 }}
        />

        <Form.Item
          name="amount"
          label={`Montant (${currencySymbol})`}
          rules={[
            {
              validator: (_: unknown, value: number | null | undefined) => {
                if (value == null) {
                  return Promise.reject(new Error('Le montant est requis'))
                }
                if (value < 0.01) {
                  return Promise.reject(new Error('Le montant doit être supérieur à 0'))
                }
                if (value > allowedMaxAmount) {
                  return Promise.reject(
                    new Error(
                      `Le montant ne peut pas dépasser ${allowedMaxAmount.toFixed(2)} ${currencySymbol}`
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
            min={0.01}
            max={allowedMaxAmount}
            step={0.01}
            precision={2}
            placeholder="0,00"
            controls
          />
        </Form.Item>

        {allowedMaxAmount > 0.01 && (
          <div style={{ marginTop: -8, marginBottom: 16 }}>
            <Text type="secondary" style={{ fontSize: 12, marginRight: 8 }}>
              <PercentageOutlined /> Remplir le montant
            </Text>
            <Space size={8} wrap>
              <Button type="dashed" size="small" onClick={() => setAmountFromPercent(1)}>
                100 %
              </Button>
              <Button type="dashed" size="small" onClick={() => setAmountFromPercent(0.5)}>
                50 %
              </Button>
              <Button type="dashed" size="small" onClick={() => setAmountFromPercent(0.25)}>
                25 %
              </Button>
            </Space>
          </div>
        )}

        {viewMode === 'quick' ? (
          <>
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
              <Select size="large" options={METHOD_OPTIONS} placeholder="Choisir" />
            </Form.Item>
            <Form.Item name="reference" hidden preserve>
              <Input />
            </Form.Item>
            <Text type="secondary" style={{ display: 'block', fontSize: 12, marginTop: 4 }}>
              <Button
                type="link"
                size="small"
                style={{ padding: 0, height: 'auto' }}
                onClick={() => setViewMode('full')}
              >
                Besoin d’une référence, de notes ou d’un justificatif ?
              </Button>
            </Text>
          </>
        ) : (
          <>
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="paymentDate"
                  label="Date de paiement"
                  rules={[{ required: true, message: 'La date est requise' }]}
                >
                  <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  name="reference"
                  label="Référence"
                  tooltip="N° de chéque, réf. virement, etc."
                >
                  <Input placeholder="Ex. CHQ-12345" allowClear />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item
              name="paymentMethod"
              label="Mode de paiement"
              rules={[{ required: true, message: 'Le mode de paiement est requis' }]}
            >
              <Segmented block size="large" options={methodSegmentedOptions} />
            </Form.Item>
            <div style={{ marginTop: 4, marginBottom: 12 }}>
              <Button
                type="link"
                size="small"
                style={{ padding: 0, height: 'auto' }}
                onClick={() => setViewMode('quick')}
              >
                ← Revenir au paiement rapide
              </Button>
            </div>

            <Collapse
              bordered={false}
              style={{ marginTop: 8, background: 'transparent' }}
              defaultActiveKey={isEditMode ? ['options'] : []}
              items={[
                {
                  key: 'options',
                  label: (
                    <Space size={8}>
                      <FileAddOutlined style={{ color: token.colorTextSecondary }} />
                      <span>Notes et justificatif</span>
                      <Text type="secondary" style={{ fontSize: 12, fontWeight: 'normal' }}>
                        (optionnel)
                      </Text>
                    </Space>
                  ),
                  children: (
                    <div style={{ paddingTop: 4 }}>
                      <Form.Item
                        name="notes"
                        label="Notes internes"
                        extra="Visible côté gestion."
                        style={{ marginBottom: 16 }}
                        preserve
                      >
                        <Input.TextArea
                          rows={2}
                          placeholder="Détails visibles en interne…"
                          showCount
                          maxLength={500}
                        />
                      </Form.Item>

                      <Form.Item
                        label="Justificatif"
                        extra="Reçu, capture virement, scan de chèque (image ou PDF)."
                        style={{ marginBottom: 0 }}
                      >
                        <Upload.Dragger
                          name="receipt"
                          beforeUpload={() => false}
                          fileList={fileList}
                          onChange={({ fileList: list }) => setFileList(list.slice(-1))}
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
                            {isEditMode
                              ? 'Déposez un nouveau fichier pour remplacer le justificatif'
                              : 'Cliquez ou glissez un justificatif ici'}
                          </p>
                          <p className="ant-upload-hint" style={{ fontSize: 12 }}>
                            Un seul fichier — image ou PDF
                          </p>
                        </Upload.Dragger>
                      </Form.Item>
                    </div>
                  ),
                },
              ]}
            />
          </>
        )}
      </Form>
    </Drawer>
  )
}

export default AddPaymentModal
