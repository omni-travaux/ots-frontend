import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  Button,
  Space,
  Tabs,
  Spin,
  Typography,
  Tag,
  Row,
  Col,
  Descriptions,
  Table,
  Timeline,
  Empty,
  message,
} from 'antd'
import { FileAddOutlined } from '@ant-design/icons'
import ConvertToInvoiceModal from './components/ConvertToInvoiceModal'
import type { ColumnsType } from 'antd/es/table'
import {
  ArrowLeftOutlined,
  InfoCircleOutlined,
  HistoryOutlined,
  UserOutlined,
  FileTextOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  DollarOutlined,
} from '@ant-design/icons'
import { type AppDispatch, useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import {
  fetchQuoteById,
  fetchQuoteHistory,
  getQuoteStatusLabel,
  getQuoteStatusColor,
  type Quote,
  type QuoteSummary,
} from '@redux/features/quote'
import type { QuoteLine } from '@redux/features/quote'
import { formatMoney } from './utils'
import { QuoteActions } from './components'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/fr'
import { clearQuoteHistory } from '@redux/features/quote/quote.slice.ts'
import { Can } from '@services/auth'

dayjs.extend(relativeTime)
dayjs.locale('fr')

const { Title, Text } = Typography

const toQuoteSummary = (quote: Quote): QuoteSummary => ({
  id: quote.id,
  number: quote.number,
  clientName: quote.clientName,
  subject: quote.subject,
  status: quote.status,
  totalTtc: quote.totals.totalTtc,
  validityDate: quote.validityDate,
  createdAt: quote.createdAt,
})

const DevisDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useAppDispatch()
  const [activeTab, setActiveTab] = useState<string>('details')
  const [showConvertModal, setShowConvertModal] = useState(false)

  const quotesState = useSelector((state: RootState) => state.quotes)
  const settings = useSelector((state: RootState) => state.settings.data)
  const devis = quotesState.currentQuote
  const quoteHistory = quotesState.quoteHistory || []
  const loading = quotesState.loading

  const currency = settings?.tax?.currency || 'MAD'
  const currencySymbol = settings?.tax?.currencySymbol || 'DH'
  const defaultVat = settings?.tax?.defaultVat ?? 20

  useEffect(() => {
    if (id) {
      void dispatch(fetchQuoteById(Number(id))).catch(() => {
        message.error('Erreur lors du chargement du devis')
        void navigate('/devis')
      })
    }

    return () => {
      dispatch(clearQuoteHistory())
    }
  }, [id, dispatch, navigate])

  // Lazy-load history only when the history tab is first opened
  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    if (tab === 'history' && id && quoteHistory.length === 0) {
      void dispatch(fetchQuoteHistory(Number(id)))
    }
  }

  const handleEdit = () => {
    void navigate(`/devis/edit/${id}`)
  }

  const handleRefresh = () => {
    if (id) {
      void dispatch(fetchQuoteById(Number(id)))
      if (activeTab === 'history') {
        void dispatch(fetchQuoteHistory(Number(id)))
      }
    }
  }

  const handleBack = () => {
    void navigate(-1)
  }

  if (loading && !devis) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!devis) {
    return (
      <div style={{ padding: '24px' }}>
        <Card>
          <Text type="secondary">Devis non trouvé</Text>
        </Card>
      </div>
    )
  }

  const columns: ColumnsType<QuoteLine> = [
    {
      title: 'Type',
      dataIndex: 'lineType',
      key: 'lineType',
      width: 100,
      render: (type: string) => {
        const typeLabels: Record<string, string> = {
          PRODUCT: 'Produit',
          SERVICE: 'Service',
          TEXT: 'Texte',
          SUBTOTAL: 'Sous-total',
          SECTION: 'Section',
        }
        const typeColors: Record<string, string> = {
          PRODUCT: 'blue',
          SERVICE: 'green',
          TEXT: 'default',
          SUBTOTAL: 'orange',
          SECTION: 'purple',
        }
        return <Tag color={typeColors[type] ?? 'default'}>{typeLabels[type] ?? type}</Tag>
      },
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
      width: 120,
      align: 'right',
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION'
          ? null
          : `${record.product.quantity} ${record.product.unitLabel}`,
    },
    {
      title: 'Prix U. HT',
      key: 'unitPrice',
      width: 110,
      align: 'right',
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION'
          ? null
          : formatMoney(parseFloat(record.product.unitPrice), currency, currencySymbol),
    },
    {
      title: 'Total HT',
      key: 'total',
      width: 120,
      align: 'right',
      render: (_: unknown, record: QuoteLine) =>
        record.lineType === 'SECTION'
          ? null
          : formatMoney(parseFloat(record.lineTotal), currency, currencySymbol),
    },
  ]

  return (
    <div style={{ padding: '24px' }}>
      {}
      <Card style={{ marginBottom: 16 }}>
        <Row justify="space-between" align="middle">
          <Col>
            <Space size="large">
              <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
                Retour
              </Button>
              <div>
                <Title level={3} style={{ margin: 0 }}>
                  {devis.number}
                </Title>
                <Text type="secondary">{devis.subject}</Text>
              </div>
            </Space>
          </Col>
          <Col>
            <Space>
              <Tag
                color={getQuoteStatusColor(devis.status)}
                style={{ fontSize: '14px', padding: '4px 12px' }}
              >
                {getQuoteStatusLabel(devis.status)}
              </Tag>
              {(devis.status === 'ACCEPTED' || devis.status === 'PARTIALLY_INVOICED') && (
                <Can do="edit" on="quotes">
                  <Button
                    type="primary"
                    icon={<FileAddOutlined />}
                    onClick={() => setShowConvertModal(true)}
                  >
                    Convertir en facture
                  </Button>
                </Can>
              )}
              <Can do="edit" on="quotes">
                <QuoteActions
                  quote={toQuoteSummary(devis)}
                  pdfUrl={devis.pdfUrl}
                  onEdit={handleEdit}
                  onViewHistory={() => handleTabChange('history')}
                  onSuccess={handleRefresh}
                  onDelete={() => navigate('/devis')}
                />
              </Can>
            </Space>
          </Col>
        </Row>
      </Card>

      {}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={handleTabChange}
          items={[
            {
              key: 'details',
              label: (
                <span>
                  <InfoCircleOutlined /> Détails
                </span>
              ),
              children: (
                <Space direction="vertical" size="large" style={{ width: '100%' }}>
                  {}
                  <Card
                    title={
                      <Space>
                        <UserOutlined />
                        <span>Informations Client</span>
                      </Space>
                    }
                    size="small"
                  >
                    <Descriptions column={2} bordered>
                      <Descriptions.Item label="Client" span={2}>
                        {devis.clientName ?? '-'}
                      </Descriptions.Item>
                      {devis.projectId && (
                        <Descriptions.Item label="Projet" span={2}>
                          {devis.projectName ?? `Projet #${devis.projectId}`}
                        </Descriptions.Item>
                      )}
                    </Descriptions>
                  </Card>

                  {}
                  <Card
                    title={
                      <Space>
                        <FileTextOutlined />
                        <span>Informations Devis</span>
                      </Space>
                    }
                    size="small"
                  >
                    <Descriptions column={2} bordered>
                      <Descriptions.Item label="Numéro">{devis.number}</Descriptions.Item>
                      <Descriptions.Item label="Version">{devis.version}</Descriptions.Item>
                      <Descriptions.Item label="Date de création">
                        {devis.createdAt ? dayjs(devis.createdAt).format('DD/MM/YYYY') : '-'}
                      </Descriptions.Item>
                      <Descriptions.Item label="Date de validité">
                        {dayjs(devis.validityDate).format('DD/MM/YYYY')}
                      </Descriptions.Item>
                      {devis.acceptedDate && (
                        <Descriptions.Item label="Date d'acceptation">
                          {dayjs(devis.acceptedDate).format('DD/MM/YYYY')}
                        </Descriptions.Item>
                      )}
                      {devis.rejectedDate && (
                        <Descriptions.Item label="Date de refus">
                          {dayjs(devis.rejectedDate).format('DD/MM/YYYY')}
                        </Descriptions.Item>
                      )}
                      <Descriptions.Item label="Objet" span={2}>
                        {devis.subject}
                      </Descriptions.Item>
                      {devis.description && (
                        <Descriptions.Item label="Description" span={2}>
                          {devis.description}
                        </Descriptions.Item>
                      )}
                    </Descriptions>
                  </Card>

                  {}
                  {(devis.startPlanned ?? devis.endPlanned ?? devis.execution) && (
                    <Card
                      title={
                        <Space>
                          <CalendarOutlined />
                          <span>Détails d'exécution</span>
                        </Space>
                      }
                      size="small"
                    >
                      <Descriptions column={2} bordered>
                        {devis.startPlanned && (
                          <Descriptions.Item label="Date de début prévue">
                            {dayjs(devis.startPlanned).format('DD/MM/YYYY')}
                          </Descriptions.Item>
                        )}
                        {devis.endPlanned && (
                          <Descriptions.Item label="Date de fin prévue">
                            {dayjs(devis.endPlanned).format('DD/MM/YYYY')}
                          </Descriptions.Item>
                        )}
                        {devis.execution?.delayDays && (
                          <Descriptions.Item label="Délai (jours)">
                            {devis.execution.delayDays}
                          </Descriptions.Item>
                        )}
                        {devis.execution?.estimatedHours && (
                          <Descriptions.Item label="Heures estimées">
                            {devis.execution.estimatedHours}h
                          </Descriptions.Item>
                        )}
                      </Descriptions>
                    </Card>
                  )}

                  {}
                  {devis.workLocation && (
                    <Card
                      title={
                        <Space>
                          <EnvironmentOutlined />
                          <span>Lieu d'intervention</span>
                        </Space>
                      }
                      size="small"
                    >
                      <Descriptions bordered>
                        <Descriptions.Item label="Adresse" span={3}>
                          {devis.workLocation.address}
                          {devis.workLocation.city && `, ${devis.workLocation.city}`}
                          {devis.workLocation.postalCode && ` ${devis.workLocation.postalCode}`}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  )}

                  {}
                  <Card
                    title={
                      <Space>
                        <FileTextOutlined />
                        <span>Lignes du devis</span>
                      </Space>
                    }
                    size="small"
                  >
                    <Table
                      columns={columns}
                      dataSource={devis.lines}
                      rowKey="id"
                      pagination={false}
                      size="small"
                      scroll={{ x: 'max-content' }}
                      onRow={(record: QuoteLine) => ({
                        style:
                          record.lineType === 'SECTION'
                            ? { background: '#f0f5ff', fontWeight: 600 }
                            : undefined,
                      })}
                    />
                  </Card>

                  {}
                  <Card
                    title={
                      <Space>
                        <DollarOutlined />
                        <span>Totaux</span>
                      </Space>
                    }
                    size="small"
                  >
                    <Descriptions column={1} bordered>
                      <Descriptions.Item label="Total HT">
                        {formatMoney(parseFloat(devis.totals.totalHt), currency, currencySymbol)}
                      </Descriptions.Item>
                      <Descriptions.Item label={`TVA (${defaultVat}%)`}>
                        {formatMoney(parseFloat(devis.totals.taxTotal), currency, currencySymbol)}
                      </Descriptions.Item>
                      <Descriptions.Item label="Total TTC">
                        <Text strong style={{ fontSize: '16px' }}>
                          {formatMoney(parseFloat(devis.totals.totalTtc), currency, currencySymbol)}
                        </Text>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  {}
                  {devis.internalNotes && (
                    <Card
                      title={
                        <Space>
                          <InfoCircleOutlined />
                          <span>Notes internes</span>
                        </Space>
                      }
                      size="small"
                    >
                      <Typography.Paragraph>{devis.internalNotes}</Typography.Paragraph>
                    </Card>
                  )}
                </Space>
              ),
            },
            {
              key: 'history',
              label: (
                <span>
                  <HistoryOutlined /> Historique ({quoteHistory.length})
                </span>
              ),
              children:
                quoteHistory.length === 0 ? (
                  <Empty description="Aucun historique disponible" />
                ) : (
                  <>
                    <div style={{ marginBottom: 16 }}>
                      <Text type="secondary">
                        {quoteHistory.length} événement{quoteHistory.length > 1 ? 's' : ''}
                      </Text>
                    </div>

                    <Timeline mode="left">
                      {quoteHistory.map((entry, index) => (
                        <Timeline.Item key={entry.id ?? index} color="blue">
                          <Space direction="vertical" size="small">
                            <Space>
                              <Text strong>
                                Changement de statut: {entry.oldStatus ?? 'N/A'} →{' '}
                                {entry.newStatus ?? 'N/A'}
                              </Text>
                              <Text type="secondary">
                                {dayjs(entry.eventDate).format('DD/MM/YYYY HH:mm')}
                              </Text>
                            </Space>
                            {entry.createdBy && (
                              <Text type="secondary">Par: {entry.createdBy}</Text>
                            )}
                            {entry.oldStatus && entry.newStatus && (
                              <Space>
                                <Tag>{entry.oldStatus}</Tag>
                                <Text>→</Text>
                                <Tag color="processing">{entry.newStatus}</Tag>
                              </Space>
                            )}
                            {entry.comment && <Text>{entry.comment}</Text>}
                          </Space>
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  </>
                ),
            },
          ]}
        />
      </Card>

      {devis && (
        <ConvertToInvoiceModal
          open={showConvertModal}
          quote={devis}
          currencySymbol={currencySymbol}
          onClose={() => setShowConvertModal(false)}
        />
      )}
    </div>
  )
}

export default DevisDetailsPage
