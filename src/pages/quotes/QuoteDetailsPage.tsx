import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  Button,
  Space,
  Tabs,
  Spin,
  Popconfirm,
  Typography,
  Tag,
  Row,
  Col,
  Descriptions,
  Table,
  Timeline,
  Empty,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  ArrowLeftOutlined,
  EditOutlined,
  DeleteOutlined,
  CopyOutlined,
  InfoCircleOutlined,
  HistoryOutlined,
  UserOutlined,
  FileTextOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  CreditCardOutlined,
  MailOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import {
  fetchQuotes,
  getQuoteStatusLabel,
  getQuoteStatusColor,
  getHistoryActionLabel,
  getHistoryActionIcon,
  getHistoryActionColor,
} from '@redux/features/quote'
import type { QuoteLine, QuoteHistoryEntry, HistoryAction } from '@redux/features/quote'
import { formatMoney } from './utils'
import { useQuoteActions } from './hooks'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/fr'

dayjs.extend(relativeTime)
dayjs.locale('fr')

const { Title, Text } = Typography

const DevisDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [activeTab, setActiveTab] = useState<string>('details')

  const { handleDelete, handleDuplicate } = useQuoteActions()

  const devisState = useSelector((state: RootState) => state.quotes)
  const devis = devisState.items.find(d => d.id === Number(id))
  const loading = devisState.loading

  useEffect(() => {
    if (!devis && id) {
      void dispatch(fetchQuotes({ filters: {}, page: 1, limit: 100 }))
    }
  }, [id, devis, dispatch])

  const getActionIcon = (action: HistoryAction) => {
    const iconName = getHistoryActionIcon(action)
    const color = getHistoryActionColor(action)
    const IconMap: Record<string, React.ReactNode> = {
      FileTextOutlined: <FileTextOutlined style={{ color }} />,
      EditOutlined: <EditOutlined style={{ color }} />,
      MailOutlined: <MailOutlined style={{ color }} />,
      SwapOutlined: <EditOutlined style={{ color }} />,
      CheckCircleOutlined: <CheckCircleOutlined style={{ color }} />,
      CloseCircleOutlined: <CloseCircleOutlined style={{ color }} />,
      CopyOutlined: <CopyOutlined style={{ color }} />,
      StopOutlined: <StopOutlined style={{ color }} />,
    }
    return IconMap[iconName] ?? <FileTextOutlined style={{ color }} />
  }

  const handleEdit = () => {
    void navigate(`/devis/edit/${id}`)
  }

  const handleBack = () => {
    void navigate('/devis')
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
      title: 'Pos',
      dataIndex: 'position',
      key: 'position',
      width: 60,
      align: 'center',
    },
    {
      title: 'Type',
      dataIndex: 'type_ligne',
      key: 'type_ligne',
      width: 100,
      render: (type: string) => {
        const typeLabels: Record<string, string> = {
          produit: 'Produit',
          service: 'Service',
          texte: 'Texte',
          sous_total: 'Sous-total',
          section: 'Section',
        }
        const typeColors: Record<string, string> = {
          produit: 'blue',
          service: 'green',
          texte: 'default',
          sous_total: 'orange',
          section: 'purple',
        }
        return <Tag color={typeColors[type] ?? 'default'}>{typeLabels[type] ?? type}</Tag>
      },
    },
    {
      title: 'Désignation',
      dataIndex: 'designation',
      key: 'designation',
      ellipsis: true,
    },
    {
      title: 'Référence',
      dataIndex: 'reference',
      key: 'reference',
      width: 120,
    },
    {
      title: 'Quantité',
      dataIndex: 'quantite',
      key: 'quantite',
      width: 90,
      align: 'right',
      render: (qte: number | undefined) => qte ?? '-',
    },
    {
      title: 'Unité',
      dataIndex: 'unite',
      key: 'unite',
      width: 80,
      align: 'center',
    },
    {
      title: 'Prix U. HT',
      dataIndex: 'prix_unitaire_ht',
      key: 'prix_unitaire_ht',
      width: 110,
      align: 'right',
      render: (prix: number | undefined) => (prix ? formatMoney(prix, 'MAD') : '-'),
    },
    {
      title: 'Remise',
      dataIndex: 'remise',
      key: 'remise',
      width: 90,
      align: 'right',
      render: (remise: number | undefined) => (remise ? `${remise}%` : '-'),
    },
    {
      title: 'Total HT',
      dataIndex: 'total_ht',
      key: 'total_ht',
      width: 120,
      align: 'right',
      render: (total: number | undefined) => (total ? formatMoney(total, 'MAD') : '-'),
    },
  ]

  const renderEntryContent = (entry: QuoteHistoryEntry) => {
    return (
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Space>
          <Tag color={getHistoryActionColor(entry.action)}>
            {getHistoryActionLabel(entry.action)}
          </Tag>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {dayjs(entry.date).format('DD/MM/YYYY HH:mm')}
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            ({dayjs(entry.date).fromNow()})
          </Text>
        </Space>

        {entry.user && <Text strong>Par: {entry.user.name}</Text>}

        {entry.action === 'statusChange' && entry.oldStatus && entry.newStatus && (
          <Space>
            <Text>Statut changé de</Text>
            <Tag color="default">{entry.oldStatus}</Tag>
            <Text>à</Text>
            <Tag color="processing">{entry.newStatus}</Tag>
          </Space>
        )}

        {entry.action === 'emailSent' && entry.comment && (
          <Text type="secondary">
            <MailOutlined /> {entry.comment}
          </Text>
        )}

        {entry.action === 'modification' && entry.comment && (
          <Text type="secondary">Détails: {entry.comment}</Text>
        )}

        {entry.action === 'duplication' && entry.comment && (
          <Text type="secondary">
            <CopyOutlined /> {entry.comment}
          </Text>
        )}

        {entry.action === 'acceptance' && (
          <Text type="success">
            <CheckCircleOutlined /> Le devis a été accepté par le client
          </Text>
        )}

        {entry.action === 'rejection' && (
          <Space direction="vertical" size={0}>
            <Text type="danger">
              <CloseCircleOutlined /> Le devis a été refusé par le client
            </Text>
            {entry.comment && <Text type="secondary">Raison: {entry.comment}</Text>}
          </Space>
        )}

        {entry.action === 'cancellation' && entry.comment && (
          <Text type="secondary">Raison: {entry.comment}</Text>
        )}
      </Space>
    )
  }

  const sortedHistory = devis.history
    ? [...devis.history].sort((a, b) => {
        return dayjs(b.date).valueOf() - dayjs(a.date).valueOf()
      })
    : []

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
              <Button icon={<EditOutlined />} onClick={handleEdit}>
                Modifier
              </Button>
              <Button icon={<CopyOutlined />} onClick={() => handleDuplicate(Number(id))}>
                Dupliquer
              </Button>
              <Popconfirm
                title="Êtes-vous sûr de vouloir supprimer ce devis ?"
                onConfirm={() => handleDelete(Number(id))}
                okText="Oui"
                cancelText="Non"
              >
                <Button icon={<DeleteOutlined />} danger>
                  Supprimer
                </Button>
              </Popconfirm>
            </Space>
          </Col>
        </Row>
      </Card>

      {}
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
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
                        {devis.client?.company?.name ?? devis.client?.contact?.name ?? '-'}
                      </Descriptions.Item>
                      {devis.client?.contact && (
                        <>
                          <Descriptions.Item label="Contact">
                            {devis.client.contact.name}
                          </Descriptions.Item>
                          <Descriptions.Item label="Email">
                            {devis.client.contact.email ?? '-'}
                          </Descriptions.Item>
                          <Descriptions.Item label="Téléphone">
                            {devis.client.contact.phone ?? '-'}
                          </Descriptions.Item>
                        </>
                      )}
                      {devis.client?.company?.address && (
                        <Descriptions.Item label="Adresse" span={2}>
                          {devis.client.company.address}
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
                        {dayjs(devis.dates.created).format('DD/MM/YYYY')}
                      </Descriptions.Item>
                      <Descriptions.Item label="Date de validité">
                        {dayjs(devis.dates.validity).format('DD/MM/YYYY')}
                      </Descriptions.Item>
                      {devis.dates.accepted && (
                        <Descriptions.Item label="Date d'acceptation">
                          {dayjs(devis.dates.accepted).format('DD/MM/YYYY')}
                        </Descriptions.Item>
                      )}
                      {devis.dates.rejected && (
                        <Descriptions.Item label="Date de refus">
                          {dayjs(devis.dates.rejected).format('DD/MM/YYYY')}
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
                  {(devis.dates.startPlanned ?? devis.dates.endPlanned ?? devis.execution) && (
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
                        {devis.dates.startPlanned && (
                          <Descriptions.Item label="Date de début prévue">
                            {dayjs(devis.dates.startPlanned).format('DD/MM/YYYY')}
                          </Descriptions.Item>
                        )}
                        {devis.dates.endPlanned && (
                          <Descriptions.Item label="Date de fin prévue">
                            {dayjs(devis.dates.endPlanned).format('DD/MM/YYYY')}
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
                        {formatMoney(devis.totals.subtotal.amount, 'MAD')}
                      </Descriptions.Item>
                      {devis.totals.discount && devis.totals.discount.amount > 0 && (
                        <Descriptions.Item label="Remise totale">
                          {formatMoney(devis.totals.discount.amount, 'MAD')}
                        </Descriptions.Item>
                      )}
                      <Descriptions.Item label="TVA">
                        {formatMoney(devis.totals.tax.amount, 'MAD')}
                      </Descriptions.Item>
                      <Descriptions.Item label="Total TTC">
                        <Text strong style={{ fontSize: '16px' }}>
                          {formatMoney(devis.totals.total.amount, 'MAD')}
                        </Text>
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>

                  {}
                  {devis.paymentTerms && (
                    <Card
                      title={
                        <Space>
                          <CreditCardOutlined />
                          <span>Conditions de paiement</span>
                        </Space>
                      }
                      size="small"
                    >
                      <Descriptions column={1} bordered>
                        {devis.paymentTerms.conditions && (
                          <Descriptions.Item label="Conditions">
                            {devis.paymentTerms.conditions}
                          </Descriptions.Item>
                        )}
                        {devis.paymentTerms.deposit && (
                          <Descriptions.Item
                            label={`Acompte (${devis.paymentTerms.deposit.percentage}%)`}
                          >
                            {formatMoney(devis.paymentTerms.deposit.amount.amount, 'MAD')}
                          </Descriptions.Item>
                        )}
                        {devis.paymentTerms.methods && devis.paymentTerms.methods.length > 0 && (
                          <Descriptions.Item label="Modalités">
                            {devis.paymentTerms.methods.join(', ')}
                          </Descriptions.Item>
                        )}
                      </Descriptions>
                    </Card>
                  )}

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
                  <HistoryOutlined /> Historique ({sortedHistory.length})
                </span>
              ),
              children:
                sortedHistory.length === 0 ? (
                  <Empty description="Aucun historique disponible" />
                ) : (
                  <>
                    <div style={{ marginBottom: 16 }}>
                      <Text type="secondary">
                        {sortedHistory.length} événement{sortedHistory.length > 1 ? 's' : ''}
                      </Text>
                    </div>

                    <Timeline mode="left">
                      {sortedHistory.map(entry => (
                        <Timeline.Item key={entry.date} dot={getActionIcon(entry.action)}>
                          {renderEntryContent(entry)}
                        </Timeline.Item>
                      ))}
                    </Timeline>
                  </>
                ),
            },
          ]}
        />
      </Card>
    </div>
  )
}

export default DevisDetailsPage
