import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Card,
  Button,
  Space,
  Tabs,
  Spin,
  Typography,
  Tag,
  Descriptions,
  Table,
  message,
  theme,
  Row,
  Col,
  Empty,
  Tooltip,
  Flex,
  Divider,
} from 'antd'
import { FileAddOutlined } from '@ant-design/icons'
import ConvertToInvoiceModal from './components/ConvertToInvoiceModal'
import type { ColumnsType } from 'antd/es/table'
import {
  ArrowLeftOutlined,
  InfoCircleOutlined,
  HistoryOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  DollarOutlined,
  UnorderedListOutlined,
  NumberOutlined,
  ClockCircleOutlined,
  FilePdfOutlined,
  ExportOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { type AppDispatch, useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import {
  fetchQuoteById,
  fetchQuoteHistory,
  generatePdf,
  regeneratePdf,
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
import Seo from '@/shared/layouts-components/seo/seo'
import { PageHero, KpiCard } from '@/components/ui'
import { EntityHistoryTimeline } from '@/components/entity-history'

dayjs.extend(relativeTime)
dayjs.locale('fr')

const { Text, Title } = Typography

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
  const { token } = theme.useToken()
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useAppDispatch()
  const [activeTab, setActiveTab] = useState<string>('details')
  const [showConvertModal, setShowConvertModal] = useState(false)
  const [pdfFrameLoading, setPdfFrameLoading] = useState(false)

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

  useEffect(() => {
    if (devis?.pdfUrl) setPdfFrameLoading(true)
  }, [devis?.pdfUrl])

  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
    if (tab === 'history' && id && quoteHistory.length === 0) {
      void dispatch(fetchQuoteHistory(Number(id)))
    }
  }

  const handleGenerateQuotePdf = () => {
    if (!devis) return
    if (devis.pdfUrl) {
      window.open(devis.pdfUrl, '_blank')
      return
    }
    void dispatch(generatePdf(devis.id))
      .unwrap()
      .then(() => {
        setActiveTab('pdf-preview')
        message.success('PDF généré — voir l’onglet Aperçu PDF')
      })
      .catch(() => message.error('Erreur lors de la génération du PDF'))
  }

  const handleRegenerateQuotePdf = () => {
    if (!devis) return
    setPdfFrameLoading(true)
    void dispatch(regeneratePdf(devis.id))
      .unwrap()
      .then(() => {
        setActiveTab('pdf-preview')
        message.success('PDF régénéré')
      })
      .catch(() => {
        message.error('Erreur lors de la régénération du PDF')
        setPdfFrameLoading(false)
      })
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

  const lineCount = devis?.lines?.length ?? 0
  const validityEnd = devis ? dayjs(devis.validityDate).endOf('day') : null
  const isValidityExpired = validityEnd ? validityEnd.isBefore(dayjs()) : false

  const columns: ColumnsType<QuoteLine> = useMemo(() => {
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

    return [
      {
        title: 'Type',
        dataIndex: 'lineType',
        key: 'lineType',
        width: 108,
        render: (type: string) => (
          <Tag
            color={typeColors[type] ?? 'default'}
            bordered={false}
            style={{ fontWeight: 500, marginInlineEnd: 0 }}
          >
            {typeLabels[type] ?? type}
          </Tag>
        ),
      },
      {
        title: 'Désignation',
        key: 'designation',
        ellipsis: true,
        render: (_: unknown, record: QuoteLine) =>
          record.lineType === 'SECTION' ? (
            <Text strong style={{ color: token.colorPrimary }}>
              {record.product.designation}
            </Text>
          ) : (
            <Text style={{ color: token.colorText }}>{record.product.designation}</Text>
          ),
      },
      {
        title: 'Quantité',
        key: 'quantity',
        width: 120,
        align: 'right',
        render: (_: unknown, record: QuoteLine) =>
          record.lineType === 'SECTION' ? (
            <Text type="secondary">—</Text>
          ) : (
            <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
              {record.product.quantity} {record.product.unitLabel}
            </Text>
          ),
      },
      {
        title: 'Prix U. HT',
        key: 'unitPrice',
        width: 118,
        align: 'right',
        render: (_: unknown, record: QuoteLine) =>
          record.lineType === 'SECTION' ? (
            <Text type="secondary">—</Text>
          ) : (
            <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatMoney(parseFloat(record.product.unitPrice), currency, currencySymbol)}
            </Text>
          ),
      },
      {
        title: 'Total HT',
        key: 'total',
        width: 124,
        align: 'right',
        render: (_: unknown, record: QuoteLine) =>
          record.lineType === 'SECTION' ? (
            <Text type="secondary">—</Text>
          ) : (
            <Text strong style={{ fontVariantNumeric: 'tabular-nums', color: token.colorText }}>
              {formatMoney(parseFloat(record.lineTotal), currency, currencySymbol)}
            </Text>
          ),
      },
    ]
  }, [currency, currencySymbol, token.colorPrimary, token.colorText])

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

  const cardTitleStyle = {
    background: token.colorFillAlter,
    borderBottom: `1px solid ${token.colorBorderSecondary}`,
  }

  const shellCardStyle: React.CSSProperties = {
    borderRadius: token.borderRadiusLG,
    borderColor: token.colorBorderSecondary,
    boxShadow: token.boxShadowTertiary,
  }

  const hasPlanning = !!(devis.startPlanned || devis.endPlanned || devis.execution)

  return (
    <div className="erp-page-shell" style={{ maxWidth: 1280 }}>
      <Seo title={`Devis ${devis.number}`} />
      <PageHero eyebrow="DEVIS" title={devis.number} subtitle={devis.subject} />

      <Card
        size="small"
        style={{
          marginBottom: 16,
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          background: token.colorBgContainer,
          boxShadow: token.boxShadowTertiary,
        }}
        styles={{
          body: {
            padding: '12px 16px',
            background: `linear-gradient(180deg, ${token.colorFillAlter} 0%, ${token.colorBgContainer} 100%)`,
          },
        }}
      >
        <Flex gap={16} align="center" justify="space-between" wrap="wrap">
          <Space size={12} align="center" wrap>
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleBack}>
              Retour
            </Button>
            <Divider type="vertical" style={{ height: 22, margin: 0 }} />
            <Tag
              color={getQuoteStatusColor(devis.status)}
              bordered={false}
              style={{ fontSize: 13, padding: '4px 11px', fontWeight: 600, margin: 0 }}
            >
              {getQuoteStatusLabel(devis.status)}
            </Tag>
          </Space>
          <Flex
            gap={10}
            wrap="wrap"
            align="center"
            justify="flex-end"
            style={{ flex: '1 1 280px' }}
          >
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
                toolbar
                quote={toQuoteSummary(devis)}
                pdfUrl={devis.pdfUrl}
                onEdit={handleEdit}
                onViewHistory={() => handleTabChange('history')}
                onSuccess={handleRefresh}
                onDelete={() => navigate('/devis')}
                onOpenPdfTab={() => setActiveTab('pdf-preview')}
              />
            </Can>
          </Flex>
        </Flex>
      </Card>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="primary"
            title="Total TTC"
            value={formatMoney(parseFloat(devis.totals.totalTtc), currency, currencySymbol)}
            icon={<DollarOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone={isValidityExpired ? 'danger' : 'warning'}
            title="Validité"
            value={dayjs(devis.validityDate).format('DD/MM/YYYY')}
            icon={<CalendarOutlined />}
            footnote={
              <Text type="secondary" style={{ fontSize: 12 }}>
                {dayjs(devis.validityDate).fromNow()}
                {isValidityExpired ? ' · échue' : ''}
              </Text>
            }
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="default"
            title="Lignes"
            value={lineCount}
            icon={<UnorderedListOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard tone="default" title="Version" value={devis.version} icon={<NumberOutlined />} />
        </Col>
      </Row>

      <Card style={shellCardStyle}>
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
                <Space direction="vertical" size={16} style={{ width: '100%' }}>
                  <Card
                    size="small"
                    styles={{ header: cardTitleStyle }}
                    title={
                      <Space>
                        <InfoCircleOutlined style={{ color: token.colorPrimary }} />
                        <span>Informations générales</span>
                      </Space>
                    }
                    style={shellCardStyle}
                  >
                    <Descriptions
                      bordered
                      size="small"
                      column={{ xs: 1, sm: 2 }}
                      styles={{
                        label: {
                          width: 128,
                          color: token.colorTextSecondary,
                          fontWeight: 500,
                          paddingBlock: token.paddingXS,
                        },
                        content: { paddingBlock: token.paddingXS },
                      }}
                    >
                      <Descriptions.Item label="Devis" span={2}>
                        <Space align="center" wrap size={8}>
                          <Text
                            strong
                            style={{
                              fontSize: 17,
                              color: token.colorPrimary,
                              fontVariantNumeric: 'tabular-nums',
                              wordBreak: 'break-word',
                            }}
                          >
                            {devis.number}
                          </Text>
                          <Tag bordered={false} style={{ marginInlineEnd: 0 }}>
                            v{devis.version}
                          </Tag>
                        </Space>
                      </Descriptions.Item>
                      <Descriptions.Item label="Client" span={2}>
                        <Link to={`/clients/${devis.clientId}`}>
                          <Text strong>{devis.clientName ?? '—'}</Text>
                        </Link>
                      </Descriptions.Item>
                      <Descriptions.Item label="Projet" span={2}>
                        {devis.projectId ? (
                          <Text>{devis.projectName ?? `Projet #${devis.projectId}`}</Text>
                        ) : (
                          <Text type="secondary" italic>
                            Aucun projet lié
                          </Text>
                        )}
                      </Descriptions.Item>
                      <Descriptions.Item label="Création">
                        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {devis.createdAt ? dayjs(devis.createdAt).format('DD/MM/YYYY') : '—'}
                        </Text>
                      </Descriptions.Item>
                      <Descriptions.Item label="Fin de validité">
                        <Text style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {dayjs(devis.validityDate).format('DD/MM/YYYY')}
                        </Text>
                      </Descriptions.Item>
                      {devis.acceptedDate && (
                        <Descriptions.Item label="Acceptation">
                          <Text
                            style={{
                              color: token.colorSuccess,
                              fontVariantNumeric: 'tabular-nums',
                              fontWeight: 500,
                            }}
                          >
                            {dayjs(devis.acceptedDate).format('DD/MM/YYYY')}
                          </Text>
                        </Descriptions.Item>
                      )}
                      {devis.rejectedDate && (
                        <Descriptions.Item label="Refus">
                          <Text
                            style={{
                              color: token.colorError,
                              fontVariantNumeric: 'tabular-nums',
                              fontWeight: 500,
                            }}
                          >
                            {dayjs(devis.rejectedDate).format('DD/MM/YYYY')}
                          </Text>
                        </Descriptions.Item>
                      )}
                      <Descriptions.Item label="Objet" span={2}>
                        <Text style={{ lineHeight: 1.5 }}>{devis.subject}</Text>
                      </Descriptions.Item>
                      {devis.description ? (
                        <Descriptions.Item label="Description" span={2}>
                          <Text
                            type="secondary"
                            style={{ whiteSpace: 'pre-wrap', lineHeight: 1.55 }}
                          >
                            {devis.description}
                          </Text>
                        </Descriptions.Item>
                      ) : null}
                    </Descriptions>
                  </Card>

                  <Card
                    size="small"
                    styles={{ header: cardTitleStyle }}
                    title={
                      <Space>
                        <UnorderedListOutlined style={{ color: token.colorPrimary }} />
                        <span>Lignes du devis</span>
                        <Tag bordered={false} style={{ marginInlineStart: 8 }}>
                          {lineCount}
                        </Tag>
                      </Space>
                    }
                    style={shellCardStyle}
                  >
                    <Table
                      className="erp-quote-detail-lines-table"
                      columns={columns}
                      dataSource={devis.lines}
                      rowKey="id"
                      pagination={false}
                      size="middle"
                      scroll={{ x: 'max-content' }}
                      onRow={(record: QuoteLine) => ({
                        style:
                          record.lineType === 'SECTION'
                            ? { background: token.colorPrimaryBg, fontWeight: 600 }
                            : undefined,
                      })}
                    />
                  </Card>

                  <Row gutter={[16, 16]} justify={hasPlanning ? undefined : 'end'} align="stretch">
                    {hasPlanning && (
                      <Col xs={24} lg={14}>
                        <Card
                          size="small"
                          styles={{ header: cardTitleStyle }}
                          title={
                            <Space>
                              <ClockCircleOutlined style={{ color: token.colorWarning }} />
                              <span>Planning & exécution</span>
                            </Space>
                          }
                          style={{ ...shellCardStyle, height: '100%' }}
                        >
                          <Descriptions
                            column={{ xs: 1, sm: 2 }}
                            bordered
                            size="small"
                            styles={{
                              label: { color: token.colorTextSecondary, fontWeight: 500 },
                            }}
                          >
                            {devis.startPlanned && (
                              <Descriptions.Item label="Début prévu">
                                {dayjs(devis.startPlanned).format('DD/MM/YYYY')}
                              </Descriptions.Item>
                            )}
                            {devis.endPlanned && (
                              <Descriptions.Item label="Fin prévue">
                                {dayjs(devis.endPlanned).format('DD/MM/YYYY')}
                              </Descriptions.Item>
                            )}
                            {devis.execution?.delayDays != null && (
                              <Descriptions.Item label="Délai (j.)">
                                {devis.execution.delayDays}
                              </Descriptions.Item>
                            )}
                            {devis.execution?.estimatedHours != null && (
                              <Descriptions.Item label="Heures est.">
                                {devis.execution.estimatedHours} h
                              </Descriptions.Item>
                            )}
                          </Descriptions>
                        </Card>
                      </Col>
                    )}
                    <Col xs={24} lg={hasPlanning ? 10 : 11} xl={hasPlanning ? 10 : 9}>
                      <Card
                        size="small"
                        style={{
                          borderRadius: token.borderRadiusLG,
                          borderColor: token.colorPrimary,
                          background: token.colorPrimaryBg,
                          boxShadow: token.boxShadowTertiary,
                          height: '100%',
                        }}
                        title={
                          <Space>
                            <DollarOutlined style={{ color: token.colorPrimary }} />
                            <Title level={5} style={{ margin: 0 }}>
                              Montants
                            </Title>
                          </Space>
                        }
                      >
                        <Descriptions
                          column={1}
                          size="small"
                          styles={{
                            label: { color: token.colorTextSecondary, fontWeight: 500 },
                            content: { fontVariantNumeric: 'tabular-nums' },
                          }}
                        >
                          <Descriptions.Item label="Total HT">
                            {formatMoney(
                              parseFloat(devis.totals.totalHt),
                              currency,
                              currencySymbol
                            )}
                          </Descriptions.Item>
                          <Descriptions.Item label={`TVA (${defaultVat}%)`}>
                            {formatMoney(
                              parseFloat(devis.totals.taxTotal),
                              currency,
                              currencySymbol
                            )}
                          </Descriptions.Item>
                          <Descriptions.Item label="Total TTC">
                            <Text
                              strong
                              style={{
                                fontSize: 18,
                                color: token.colorPrimary,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {formatMoney(
                                parseFloat(devis.totals.totalTtc),
                                currency,
                                currencySymbol
                              )}
                            </Text>
                          </Descriptions.Item>
                        </Descriptions>
                      </Card>
                    </Col>
                  </Row>

                  {devis.workLocation && (
                    <Card
                      size="small"
                      styles={{ header: cardTitleStyle }}
                      title={
                        <Space>
                          <EnvironmentOutlined style={{ color: token.colorSuccess }} />
                          <span>Lieu d’intervention</span>
                        </Space>
                      }
                      style={shellCardStyle}
                    >
                      <Descriptions bordered size="small" column={1}>
                        <Descriptions.Item label="Adresse">
                          {devis.workLocation.address}
                          {devis.workLocation.city && `, ${devis.workLocation.city}`}
                          {devis.workLocation.postalCode && ` ${devis.workLocation.postalCode}`}
                        </Descriptions.Item>
                      </Descriptions>
                    </Card>
                  )}

                  {devis.internalNotes && (
                    <Card
                      size="small"
                      style={{
                        ...shellCardStyle,
                        borderColor: token.colorWarning,
                        background: token.colorWarningBg,
                      }}
                      title={
                        <Space>
                          <InfoCircleOutlined style={{ color: token.colorWarning }} />
                          <span>Notes internes</span>
                        </Space>
                      }
                    >
                      <Typography.Paragraph style={{ marginBottom: 0, color: token.colorText }}>
                        {devis.internalNotes}
                      </Typography.Paragraph>
                    </Card>
                  )}
                </Space>
              ),
            },
            {
              key: 'pdf-preview',
              label: (
                <span>
                  <FilePdfOutlined /> Aperçu PDF
                </span>
              ),
              children: (
                <div style={{ maxWidth: 960, margin: '0 auto' }}>
                  {devis.pdfUrl ? (
                    <>
                      <Space wrap style={{ marginBottom: 12 }} className="erp-print-hide">
                        <Button
                          type="primary"
                          icon={<ExportOutlined />}
                          onClick={() => window.open(devis.pdfUrl!, '_blank')}
                        >
                          Ouvrir dans un nouvel onglet
                        </Button>
                        <Tooltip title="Recalcule le PDF côté serveur">
                          <Button icon={<ReloadOutlined />} onClick={handleRegenerateQuotePdf}>
                            Régénérer le PDF
                          </Button>
                        </Tooltip>
                      </Space>
                      <Card
                        style={{
                          borderColor: token.colorBorderSecondary,
                          overflow: 'hidden',
                          boxShadow: token.boxShadowTertiary,
                        }}
                        styles={{ body: { padding: 0 } }}
                      >
                        <div
                          style={{
                            position: 'relative',
                            minHeight: 560,
                            height: 'min(70vh, 900px)',
                            background: token.colorFillAlter,
                          }}
                        >
                          {pdfFrameLoading ? (
                            <div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 1,
                                background: token.colorFillAlter,
                              }}
                            >
                              <Spin size="large" tip="Chargement du PDF…" />
                            </div>
                          ) : null}
                          <iframe
                            key={devis.pdfUrl}
                            title={`Aperçu PDF — ${devis.number}`}
                            src={devis.pdfUrl}
                            onLoad={() => setPdfFrameLoading(false)}
                            style={{
                              width: '100%',
                              height: '100%',
                              minHeight: 560,
                              border: 'none',
                              display: 'block',
                            }}
                          />
                        </div>
                      </Card>
                      <Text
                        type="secondary"
                        style={{ display: 'block', marginTop: 12, fontSize: 12 }}
                      >
                        Aperçu intégré. Si le document ne s&apos;affiche pas, utilisez « Ouvrir dans
                        un nouvel onglet » — certains serveurs bloquent l&apos;affichage dans un
                        cadre (<Text code>X-Frame-Options</Text>).
                      </Text>
                    </>
                  ) : (
                    <Empty
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      description={
                        <>
                          Aucun PDF pour ce devis. Générez-le pour voir l&apos;aperçu ici, ou
                          utilisez « Générer PDF » dans les actions du devis.
                        </>
                      }
                    >
                      <Button
                        type="primary"
                        icon={<FilePdfOutlined />}
                        onClick={handleGenerateQuotePdf}
                      >
                        Générer le PDF
                      </Button>
                    </Empty>
                  )}
                </div>
              ),
            },
            {
              key: 'history',
              label: (
                <span>
                  <HistoryOutlined /> Historique
                  {quoteHistory.length > 0 ? (
                    <Tag style={{ marginInlineStart: 8 }} bordered={false}>
                      {quoteHistory.length}
                    </Tag>
                  ) : null}
                </span>
              ),
              children: <EntityHistoryTimeline variant="quote" entries={quoteHistory} />,
            },
          ]}
        />
      </Card>

      <style>{`
        .erp-quote-detail-lines-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-quote-detail-lines-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorFillSecondary} !important;
        }
        .erp-quote-detail-lines-table .ant-table-row {
          transition: background 0.15s ease;
        }
      `}</style>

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
