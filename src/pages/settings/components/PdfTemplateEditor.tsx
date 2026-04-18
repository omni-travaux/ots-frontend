import React, { useState, useEffect, useRef } from 'react'
import type { FormInstance } from 'antd'
import QuillEditor from './QuillEditor'
import {
  Card,
  Tabs,
  Input,
  InputNumber,
  Switch,
  Button,
  Space,
  Typography,
  Divider,
  Row,
  Col,
  message,
  Tag,
  Alert,
} from 'antd'
import {
  DownloadOutlined,
  EyeOutlined,
  FileTextOutlined,
  UserOutlined,
  SettingOutlined,
  TableOutlined,
  PlusOutlined,
  DeleteOutlined,
  FileWordOutlined,
  FilePdfOutlined,
} from '@ant-design/icons'

const { Text, Paragraph } = Typography

/**
 * Flat structure from backend - matches PdfTemplateSettings in Kotlin
 */
interface PdfTemplateSettings {
  // Header settings
  headerEnabled?: boolean
  showLogo?: boolean
  showTagline?: boolean
  showAddress?: boolean
  showDivider?: boolean
  titleFormat?: string
  // Footer settings
  footerEnabled?: boolean
  showPageNumbers?: boolean
  pageNumberFormat?: string
  legalNotice?: string | null
  // Section settings
  showMetaSection?: boolean
  clientSectionTitle?: string
  detailsSectionTitle?: string
  showClientAddress?: boolean
  showClientPhone?: boolean
  detailsFields?: DetailField[]
  showItemsTable?: boolean
  showSummarySection?: boolean
  summaryLabel?: string
  showVat?: boolean
  showPaymentInfo?: boolean
  showSignature?: boolean
  signatureText?: string
  // Table settings
  tableHeaders?: string[]
  tableColumnWidths?: number[]
  // Document numbering settings
  quotePrefix?: string
  nextQuoteNumber?: number
  invoicePrefix?: string
  nextInvoiceNumber?: number
  deliveryPrefix?: string
  nextDeliveryNumber?: number
  showDiscount?: boolean
  dateFormat?: string
}

/**
 * Converts flat PdfTemplateSettings from backend to nested PdfTemplateConfig for UI
 */
const settingsToConfig = (settings: PdfTemplateSettings): PdfTemplateConfig => {
  return {
    header: {
      enabled: settings.headerEnabled ?? true,
      showLogo: settings.showLogo ?? true,
      showTagline: settings.showTagline ?? true,
      showAddress: settings.showAddress ?? false,
      showDivider: settings.showDivider ?? true,
      titleFormat: settings.titleFormat ?? 'DEVIS N° {number}',
    },
    footer: {
      enabled: settings.footerEnabled ?? true,
      showPageNumbers: settings.showPageNumbers ?? true,
      pageNumberFormat: settings.pageNumberFormat ?? 'Page {current} / {total}',
      legalNotice: settings.legalNotice ?? 'Mention légale de votre entreprise',
    },
    sections: {
      showMetaSection: settings.showMetaSection ?? true,
      clientSectionTitle: settings.clientSectionTitle ?? 'CLIENT',
      detailsSectionTitle: settings.detailsSectionTitle ?? 'DÉTAILS',
      showClientAddress: settings.showClientAddress ?? true,
      showClientPhone: settings.showClientPhone ?? true,
      detailsFields: settings.detailsFields ?? [
        { key: 'documentDate', label: 'Date' },
        { key: 'clientAddress', label: 'Adresse' },
        { key: 'clientEmail', label: 'Email' },
        { key: 'clientName', label: 'Client' },
      ],
      showItemsTable: settings.showItemsTable ?? true,
      showSummarySection: settings.showSummarySection ?? true,
      summaryLabel: settings.summaryLabel ?? 'Arrêté le présent devis à la somme de :',
      showVat: settings.showVat ?? true,
      showPaymentInfo: settings.showPaymentInfo ?? false,
      showSignature: settings.showSignature ?? true,
      signatureText: settings.signatureText ?? 'Cachet et Signature du client',
    },
    table: {
      columnWidths: settings.tableColumnWidths ?? [0.5, 3, 0.8, 0.8, 1.2, 1.2],
      headers: settings.tableHeaders ?? [
        'N°',
        'Désignation',
        'Unité',
        'Quantité',
        'Prix unitaire HT',
        'Montant HT',
      ],
    },
    numbering: {
      quotePrefix: settings.quotePrefix ?? 'DEVIS',
      nextQuoteNumber: settings.nextQuoteNumber ?? 1,
      invoicePrefix: settings.invoicePrefix ?? 'FACTURE',
      nextInvoiceNumber: settings.nextInvoiceNumber ?? 1,
      deliveryPrefix: settings.deliveryPrefix ?? 'BL',
      nextDeliveryNumber: settings.nextDeliveryNumber ?? 1,
      showDiscount: settings.showDiscount ?? false,
      dateFormat: settings.dateFormat ?? 'dd/MM/yyyy',
    },
  }
}

/**
 * Converts nested PdfTemplateConfig to flat PdfTemplateSettings for backend
 */
const configToSettings = (config: PdfTemplateConfig) => {
  return {
    // Header settings
    headerEnabled: config.header.enabled,
    showLogo: config.header.showLogo,
    showTagline: config.header.showTagline,
    showAddress: config.header.showAddress,
    showDivider: config.header.showDivider,
    titleFormat: config.header.titleFormat,

    // Footer settings
    footerEnabled: config.footer.enabled,
    showPageNumbers: config.footer.showPageNumbers,
    pageNumberFormat: config.footer.pageNumberFormat,
    legalNotice: config.footer.legalNotice,

    // Section settings
    showMetaSection: config.sections.showMetaSection,
    clientSectionTitle: config.sections.clientSectionTitle,
    detailsSectionTitle: config.sections.detailsSectionTitle,
    showClientAddress: config.sections.showClientAddress,
    showClientPhone: config.sections.showClientPhone,
    detailsFields: config.sections.detailsFields,
    showItemsTable: config.sections.showItemsTable,
    showSummarySection: config.sections.showSummarySection,
    summaryLabel: config.sections.summaryLabel,
    showVat: config.sections.showVat,
    showPaymentInfo: config.sections.showPaymentInfo,
    showSignature: config.sections.showSignature,
    signatureText: config.sections.signatureText,

    // Table settings
    tableHeaders: config.table.headers,
    tableColumnWidths: config.table.columnWidths,

    // Document numbering settings
    quotePrefix: config.numbering.quotePrefix,
    nextQuoteNumber: config.numbering.nextQuoteNumber,
    invoicePrefix: config.numbering.invoicePrefix,
    nextInvoiceNumber: config.numbering.nextInvoiceNumber,
    deliveryPrefix: config.numbering.deliveryPrefix,
    nextDeliveryNumber: config.numbering.nextDeliveryNumber,
    showDiscount: config.numbering.showDiscount,
    dateFormat: config.numbering.dateFormat,
  }
}

interface DetailField {
  key: string
  label: string
}

interface TableConfig {
  columnWidths: number[]
  headers: string[]
}

interface SectionsConfig {
  showMetaSection: boolean
  clientSectionTitle: string
  detailsSectionTitle: string
  showClientAddress: boolean
  showClientPhone: boolean
  detailsFields: DetailField[]
  showItemsTable: boolean
  showSummarySection: boolean
  summaryLabel: string
  showVat: boolean
  showPaymentInfo: boolean
  showSignature: boolean
  signatureText: string
}

interface HeaderConfig {
  enabled: boolean
  showLogo: boolean
  showTagline: boolean
  showAddress: boolean
  showDivider: boolean
  titleFormat: string
}

interface FooterConfig {
  enabled: boolean
  showPageNumbers: boolean
  pageNumberFormat: string
  legalNotice: string
}

interface DocumentNumberingConfig {
  quotePrefix: string
  nextQuoteNumber: number
  invoicePrefix: string
  nextInvoiceNumber: number
  deliveryPrefix: string
  nextDeliveryNumber: number
  showDiscount: boolean
  dateFormat: string
}

interface PdfTemplateConfig {
  header: HeaderConfig
  footer: FooterConfig
  sections: SectionsConfig
  table: TableConfig
  numbering: DocumentNumberingConfig
}

interface PdfTemplateEditorProps {
  form?: FormInstance
  initialValues?: PdfTemplateSettings | PdfTemplateConfig
  value?: PdfTemplateSettings | PdfTemplateConfig
  onChange?: (value: PdfTemplateSettings) => void
}

/**
 * Type guard to check if data is a flat PdfTemplateSettings structure
 */
const isFlatSettings = (data: unknown): data is PdfTemplateSettings => {
  if (!data || typeof data !== 'object') return false
  const obj = data as Record<string, unknown>
  return 'headerEnabled' in obj || 'showLogo' in obj
}

/**
 * Type guard to check if data is a nested PdfTemplateConfig structure
 */
const isNestedConfig = (data: unknown): data is PdfTemplateConfig => {
  if (!data || typeof data !== 'object') return false
  const obj = data as Record<string, unknown>
  return 'header' in obj && typeof obj.header === 'object'
}

const PdfTemplateEditor: React.FC<PdfTemplateEditorProps> = ({
  form,
  initialValues,
  value,
  onChange,
}) => {
  const [documentType, setDocumentType] = useState<'quote' | 'invoice'>('quote')

  // Initialize config from backend or use defaults
  const getDefaultConfig = (): PdfTemplateConfig => {
    // Handle both nested and flat structures
    const data = value ?? initialValues
    if (data && Object.keys(data).length > 0) {
      // Check if it's a flat structure (has properties like headerEnabled) or nested (has header object)
      if (isFlatSettings(data)) {
        // Flat structure from backend
        return settingsToConfig(data)
      } else if (isNestedConfig(data)) {
        // Nested structure
        return {
          header: {
            enabled: data.header?.enabled ?? true,
            showLogo: data.header?.showLogo ?? true,
            showTagline: data.header?.showTagline ?? true,
            showAddress: data.header?.showAddress ?? false,
            showDivider: data.header?.showDivider ?? true,
            titleFormat: data.header?.titleFormat ?? 'DEVIS N° {number}',
          },
          footer: {
            enabled: data.footer?.enabled ?? true,
            showPageNumbers: data.footer?.showPageNumbers ?? true,
            pageNumberFormat: data.footer?.pageNumberFormat ?? 'Page {current} / {total}',
            legalNotice: data.footer?.legalNotice ?? 'Mention légale de votre entreprise',
          },
          sections: {
            showMetaSection: data.sections?.showMetaSection ?? true,
            clientSectionTitle: data.sections?.clientSectionTitle ?? 'CLIENT',
            detailsSectionTitle: data.sections?.detailsSectionTitle ?? 'DÉTAILS',
            showClientAddress: data.sections?.showClientAddress ?? true,
            showClientPhone: data.sections?.showClientPhone ?? true,
            detailsFields: data.sections?.detailsFields ?? [
              { key: 'documentDate', label: 'Date' },
              { key: 'clientAddress', label: 'Adresse' },
              { key: 'clientEmail', label: 'Email' },
              { key: 'clientName', label: 'Client' },
            ],
            showItemsTable: data.sections?.showItemsTable ?? true,
            showSummarySection: data.sections?.showSummarySection ?? true,
            summaryLabel: data.sections?.summaryLabel ?? 'Arrêté le présent devis à la somme de :',
            showVat: data.sections?.showVat ?? true,
            showPaymentInfo: data.sections?.showPaymentInfo ?? false,
            showSignature: data.sections?.showSignature ?? true,
            signatureText: data.sections?.signatureText ?? 'Cachet et Signature du client',
          },
          table: {
            columnWidths: data.table?.columnWidths ?? [0.5, 3, 0.8, 0.8, 1.2, 1.2],
            headers: data.table?.headers ?? [
              'N°',
              'Désignation',
              'Unité',
              'Quantité',
              'Prix unitaire HT',
              'Montant HT',
            ],
          },
          numbering: {
            quotePrefix: data.numbering?.quotePrefix ?? 'DEVIS',
            nextQuoteNumber: data.numbering?.nextQuoteNumber ?? 1,
            invoicePrefix: data.numbering?.invoicePrefix ?? 'FACTURE',
            nextInvoiceNumber: data.numbering?.nextInvoiceNumber ?? 1,
            deliveryPrefix: data.numbering?.deliveryPrefix ?? 'BL',
            nextDeliveryNumber: data.numbering?.nextDeliveryNumber ?? 1,
            showDiscount: data.numbering?.showDiscount ?? false,
            dateFormat: data.numbering?.dateFormat ?? 'dd/MM/yyyy',
          },
        }
      }
    }

    return {
      header: {
        enabled: true,
        showLogo: true,
        showTagline: true,
        showAddress: false,
        showDivider: true,
        titleFormat: 'DEVIS N° {number}',
      },
      footer: {
        enabled: true,
        showPageNumbers: true,
        pageNumberFormat: 'Page {current} / {total}',
        legalNotice: 'Mention légale de votre entreprise',
      },
      sections: {
        showMetaSection: true,
        clientSectionTitle: 'CLIENT',
        detailsSectionTitle: 'DÉTAILS',
        showClientAddress: true,
        showClientPhone: true,
        detailsFields: [
          { key: 'documentDate', label: 'Date' },
          { key: 'clientAddress', label: 'Adresse' },
          { key: 'clientEmail', label: 'Email' },
          { key: 'clientName', label: 'Client' },
        ],
        showItemsTable: true,
        showSummarySection: true,
        summaryLabel: 'Arrêté le présent devis à la somme de :',
        showVat: true,
        showPaymentInfo: false,
        showSignature: true,
        signatureText: 'Cachet et Signature du client',
      },
      table: {
        columnWidths: [0.5, 3, 0.8, 0.8, 1.2, 1.2],
        headers: ['N°', 'Désignation', 'Unité', 'Quantité', 'Prix unitaire HT', 'Montant HT'],
      },
      numbering: {
        quotePrefix: 'DEVIS',
        nextQuoteNumber: 1,
        invoicePrefix: 'FACTURE',
        nextInvoiceNumber: 1,
        deliveryPrefix: 'BL',
        nextDeliveryNumber: 1,
        showDiscount: false,
        dateFormat: 'dd/MM/yyyy',
      },
    }
  }

  const [config, setConfig] = useState<PdfTemplateConfig>(getDefaultConfig())
  const [detailFields, setDetailFields] = useState<DetailField[]>(config.sections.detailsFields)

  // Track whether we have synced from a real server value yet
  const initializedFromServer = useRef(false)

  // Sync internal config when the parent form passes a real (loaded) value
  useEffect(() => {
    if (initializedFromServer.current) return
    const data = value ?? initialValues
    if (!data || Object.keys(data).length === 0) return

    initializedFromServer.current = true
    const newConfig = isFlatSettings(data)
      ? settingsToConfig(data)
      : isNestedConfig(data)
        ? data
        : null
    if (!newConfig) return

    setConfig(newConfig)
    setDetailFields(newConfig.sections.detailsFields)
  }, [value, initialValues])

  const updateConfig = (section: keyof PdfTemplateConfig, key: string, value: unknown) => {
    const updated = {
      ...config,
      [section]: {
        ...config[section],
        [key]: value,
      },
    }
    setConfig(updated)
    const flatSettings = configToSettings(updated)
    if (onChange) {
      onChange(flatSettings)
    }
  }

  const addDetailField = () => {
    const newFields = [...detailFields, { key: '', label: '' }]
    setDetailFields(newFields)
    updateConfig('sections', 'detailsFields', newFields)
  }

  const removeDetailField = (index: number) => {
    const newFields = detailFields.filter((_, i) => i !== index)
    setDetailFields(newFields)
    updateConfig('sections', 'detailsFields', newFields)
  }

  const updateDetailField = (index: number, field: 'key' | 'label', value: string) => {
    const newFields = detailFields.map((item, i) =>
      i === index ? { ...item, [field]: value } : item
    )
    setDetailFields(newFields)
    updateConfig('sections', 'detailsFields', newFields)
  }

  const updateTableHeader = (index: number, value: string) => {
    const newHeaders = [...config.table.headers]
    newHeaders[index] = value
    const updated = {
      ...config,
      table: { ...config.table, headers: newHeaders },
    }
    setConfig(updated)
    const flatSettings = configToSettings(updated)
    if (form) {
      form.setFieldValue(['pdfTemplate'], flatSettings)
    }
    if (onChange) {
      onChange(flatSettings)
    }
  }

  const addTableColumn = () => {
    const newHeaders = [...config.table.headers, '']
    const newWidths = [...config.table.columnWidths, 1.0]
    const updated = {
      ...config,
      table: { ...config.table, headers: newHeaders, columnWidths: newWidths },
    }
    setConfig(updated)
    const flatSettings = configToSettings(updated)
    if (form) {
      form.setFieldValue(['pdfTemplate'], flatSettings)
    }
    if (onChange) {
      onChange(flatSettings)
    }
  }

  const removeTableColumn = (index: number) => {
    const newHeaders = config.table.headers.filter((_, i) => i !== index)
    const newWidths = config.table.columnWidths.filter((_, i) => i !== index)
    const updated = {
      ...config,
      table: { ...config.table, headers: newHeaders, columnWidths: newWidths },
    }
    setConfig(updated)
    const flatSettings = configToSettings(updated)
    if (form) {
      form.setFieldValue(['pdfTemplate'], flatSettings)
    }
    if (onChange) {
      onChange(flatSettings)
    }
  }

  const updateTableColumnWidth = (index: number, value: number) => {
    const newWidths = [...config.table.columnWidths]
    newWidths[index] = value
    const updated = {
      ...config,
      table: { ...config.table, columnWidths: newWidths },
    }
    setConfig(updated)
    const flatSettings = configToSettings(updated)
    if (form) {
      form.setFieldValue(['pdfTemplate'], flatSettings)
    }
    if (onChange) {
      onChange(flatSettings)
    }
  }

  const switchToInvoiceTemplate = () => {
    setDocumentType('invoice')
    const newFields = [
      { key: 'documentDate', label: 'Date de facturation' },
      { key: 'dueDate', label: "Date d'échéance" },
      { key: 'subject', label: 'Objet' },
      { key: 'reference', label: 'Référence' },
    ]
    setDetailFields(newFields)
    setConfig({
      ...config,
      header: {
        ...config.header,
        titleFormat: 'FACTURE N° {number}',
        showAddress: true,
      },
      sections: {
        ...config.sections,
        detailsFields: newFields,
        summaryLabel: 'Arrêté la présente facture à la somme de :',
        showPaymentInfo: true,
        signatureText: 'Cachet et Signature',
      },
    })
    message.success('Template facture chargé')
  }

  const switchToQuoteTemplate = () => {
    setDocumentType('quote')
    const newFields = [
      { key: 'documentDate', label: 'Date' },
      { key: 'subject', label: 'Objet' },
    ]
    setDetailFields(newFields)
    setConfig({
      ...config,
      header: {
        ...config.header,
        titleFormat: 'DEVIS N° {number}',
        showAddress: false,
      },
      sections: {
        ...config.sections,
        detailsFields: newFields,
        summaryLabel: 'Arrêté le présent devis à la somme de :',
        showPaymentInfo: false,
        signatureText: 'Cachet et Signature du client',
      },
    })
    message.success('Template devis chargé')
  }

  const exportConfig = () => {
    const configJson = JSON.stringify(config, null, 2)
    const blob = new Blob([configJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pdf-template-${documentType}-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    message.success('Configuration exportée avec succès')
  }

  const generatePdf = async () => {
    try {
      message.loading('Génération du PDF en cours...', 0)

      const sampleData = {
        company: {
          name: 'Omni Travaux & Solutions',
          tagline: 'Entreprise des travaux divers',
          address: 'Douar Elhatra III Askajour - Marrakech',
          phone: '+212 7-08-26-29-66',
          email: 'contact@omnitravaux.ma',
          currency: 'DH',
          legalInfo:
            'Douar Elhatra III Askajour - Marrakech - Tél/fax : 212 7-08-26-29-66\nEmail : contact@omnitravaux.ma - RC : 154493 - IP : 64603140 - IF : 66072335 - I.C.E : 003580167000065 - CNSS : 6040744\nCOMPTE BANCAIRE : 36645001504691003926153',
        },
        client: {
          name: 'SMC AFRIQUIA',
          address: 'Zone Industrielle',
          city: 'CASABLANCA-MAROC',
          phone: '+212 6 00 00 00 00',
          email: 'contact@smcafriqua.ma',
        },
        document: {
          number: '00010114',
          date: '28/10/2025',
          subject: 'Travaux de rénovation des baies techniques de la station de service',
        },
        items: [
          {
            description:
              "Décapage complet du sol dégradé et application d'une résine époxy RAL 7005",
            unit: 'm²',
            quantity: 60,
            unitPrice: 100.0,
            discount: 0,
          },
          {
            description: 'Remplacement du carrelage mural blanc 16×16 cm (zones dégradées)',
            unit: 'm²',
            quantity: 120,
            unitPrice: 250.0,
            discount: 0,
          },
          {
            description:
              'Réfection complète de la douche et du placard du local BT (sanitaire complet)',
            unit: 'Forfait',
            quantity: 1,
            unitPrice: 12000.0,
            discount: 0,
          },
          {
            description:
              'Application de peinture acrylique blanche satinée RAL 9016 sur murs et plafonds',
            unit: 'm²',
            quantity: 80,
            unitPrice: 60.0,
            discount: 0,
          },
        ],
        totals: {
          totalHt: 91400.0,
          taxRate: 20,
          taxTotal: 18280.0,
          totalTtc: 109680.0,
          totalInWords: 'Cent neuf mille six cent quatre-vingts DH TTC',
        },
      }

      const response = await fetch('/api/v1/pdf/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: sampleData,
          config: config,
        }),
      })

      message.destroy()

      if (response.ok) {
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `preview-${documentType}.pdf`
        a.click()
        URL.revokeObjectURL(url)
        message.success('PDF généré avec succès')
      } else {
        message.error('Erreur lors de la génération du PDF')
      }
    } catch (error) {
      message.destroy()
      console.error('Error generating PDF:', error)
      message.error('Erreur de connexion au serveur')
    }
  }

  const headerTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Alert
        message="Configuration de l'en-tête"
        description="Personnalisez l'apparence de l'en-tête de votre document PDF"
        type="info"
        showIcon
      />

      <div>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <Text>Activer l'en-tête</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.header.enabled}
                onChange={checked => updateConfig('header', 'enabled', checked)}
              />
            </div>
          </div>

          <div>
            <Text>Afficher le logo</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.header.showLogo}
                onChange={checked => updateConfig('header', 'showLogo', checked)}
              />
            </div>
          </div>

          <div>
            <Text>Afficher le slogan</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.header.showTagline}
                onChange={checked => updateConfig('header', 'showTagline', checked)}
              />
            </div>
          </div>

          <div>
            <Text>Afficher l'adresse</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.header.showAddress}
                onChange={checked => updateConfig('header', 'showAddress', checked)}
              />
            </div>
          </div>

          <div>
            <Text>Afficher la ligne de séparation</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.header.showDivider}
                onChange={checked => updateConfig('header', 'showDivider', checked)}
              />
            </div>
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Format du titre</Text>
              <div style={{ fontSize: 12, color: '#666' }}>
                Utilisez {'{number}'} pour insérer le numéro du document
              </div>
            </div>
            <Input
              value={config.header.titleFormat}
              onChange={e => updateConfig('header', 'titleFormat', e.target.value)}
              placeholder="DEVIS N° {number}"
            />
          </div>
        </Space>
      </div>
    </Space>
  )

  const sectionsTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Alert
        message="Configuration des sections"
        description="Gérez les sections et champs affichés dans votre document"
        type="info"
        showIcon
      />

      <div>
        <Row gutter={16}>
          <Col span={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Titre section client</Text>
            </div>
            <Input
              value={config.sections.clientSectionTitle}
              onChange={e => updateConfig('sections', 'clientSectionTitle', e.target.value)}
            />
          </Col>
          <Col span={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Titre section détails</Text>
            </div>
            <Input
              value={config.sections.detailsSectionTitle}
              onChange={e => updateConfig('sections', 'detailsSectionTitle', e.target.value)}
            />
          </Col>
        </Row>

        <Divider orientation="left">Champs de détails</Divider>

        {detailFields.map((field, index) => (
          <Row gutter={8} key={index} style={{ marginBottom: 8 }}>
            <Col span={10}>
              <Input
                value={field.key}
                onChange={e => updateDetailField(index, 'key', e.target.value)}
                placeholder="Clé (ex: documentDate)"
              />
            </Col>
            <Col span={10}>
              <Input
                value={field.label}
                onChange={e => updateDetailField(index, 'label', e.target.value)}
                placeholder="Label (ex: Date)"
              />
            </Col>
            <Col span={4}>
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={() => removeDetailField(index)}
                block
              />
            </Col>
          </Row>
        ))}

        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={addDetailField}
          block
          style={{ marginTop: 8 }}
        >
          Ajouter un champ
        </Button>

        <Divider orientation="left">Options d'affichage</Divider>

        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Space direction="vertical">
              <Text>Afficher l'adresse client</Text>
              <Switch
                checked={config.sections.showClientAddress}
                onChange={checked => updateConfig('sections', 'showClientAddress', checked)}
              />
            </Space>
          </Col>
          <Col span={12}>
            <Space direction="vertical">
              <Text>Afficher le téléphone client</Text>
              <Switch
                checked={config.sections.showClientPhone}
                onChange={checked => updateConfig('sections', 'showClientPhone', checked)}
              />
            </Space>
          </Col>
          <Col span={12}>
            <Space direction="vertical">
              <Text>Afficher la TVA</Text>
              <Switch
                checked={config.sections.showVat}
                onChange={checked => updateConfig('sections', 'showVat', checked)}
              />
            </Space>
          </Col>
          <Col span={12}>
            <Space direction="vertical">
              <Text>Afficher modalités de paiement</Text>
              <Switch
                checked={config.sections.showPaymentInfo}
                onChange={checked => updateConfig('sections', 'showPaymentInfo', checked)}
              />
            </Space>
          </Col>
          <Col span={12}>
            <Space direction="vertical">
              <Text>Afficher la signature</Text>
              <Switch
                checked={config.sections.showSignature}
                onChange={checked => updateConfig('sections', 'showSignature', checked)}
              />
            </Space>
          </Col>
        </Row>

        <Divider orientation="left">Textes personnalisés</Divider>

        <div style={{ marginBottom: 16 }}>
          <div style={{ marginBottom: 8 }}>
            <Text strong>Texte récapitulatif</Text>
          </div>
          <Input
            value={config.sections.summaryLabel}
            onChange={e => updateConfig('sections', 'summaryLabel', e.target.value)}
          />
        </div>

        <div>
          <div style={{ marginBottom: 8 }}>
            <Text strong>Texte signature</Text>
          </div>
          <Input
            value={config.sections.signatureText}
            onChange={e => updateConfig('sections', 'signatureText', e.target.value)}
          />
        </div>
      </div>
    </Space>
  )

  const footerTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Alert
        message="Configuration du pied de page"
        description="Personnalisez le pied de page de votre document"
        type="info"
        showIcon
      />

      <div>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <Text>Activer le pied de page</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.footer.enabled}
                onChange={checked => updateConfig('footer', 'enabled', checked)}
              />
            </div>
          </div>

          <div>
            <Text>Afficher les numéros de page</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.footer.showPageNumbers}
                onChange={checked => updateConfig('footer', 'showPageNumbers', checked)}
              />
            </div>
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Format numéro de page</Text>
              <div style={{ fontSize: 12, color: '#666' }}>
                Utilisez {'{current}'} pour la page actuelle et {'{total}'} pour le total
              </div>
            </div>
            <Input
              value={config.footer.pageNumberFormat}
              onChange={e => updateConfig('footer', 'pageNumberFormat', e.target.value)}
              placeholder="Page {current} / {total}"
            />
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Mention légale</Text>
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>
                Affiché dans le pied de page. Si vide, les informations légales de la société seront
                utilisées automatiquement.
              </div>
            </div>
            <QuillEditor
              value={config.footer.legalNotice || ''}
              onChange={val => updateConfig('footer', 'legalNotice', val)}
              placeholder="Votre mention légale personnalisée (optionnel)..."
              minHeight={120}
            />
          </div>
        </Space>
      </div>
    </Space>
  )

  const tableTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Alert
        message="Configuration du tableau"
        description="Personnalisez les en-têtes de colonnes et leurs largeurs"
        type="info"
        showIcon
      />

      <div>
        <Paragraph>
          <Text strong>Colonnes du tableau</Text>
        </Paragraph>

        {config.table.headers.map((header, index) => (
          <Card
            key={index}
            size="small"
            style={{ marginBottom: 12 }}
            title={`Colonne ${index + 1}`}
            extra={
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
                onClick={() => removeTableColumn(index)}
              >
                Supprimer
              </Button>
            }
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <div style={{ marginBottom: 8 }}>
                  <Text>Titre de la colonne</Text>
                </div>
                <Input
                  value={header}
                  onChange={e => updateTableHeader(index, e.target.value)}
                  placeholder="Ex: Désignation"
                />
              </Col>
              <Col xs={24} sm={12}>
                <div style={{ marginBottom: 8 }}>
                  <Text>Largeur relative</Text>
                </div>
                <InputNumber
                  min={0.1}
                  max={10}
                  step={0.1}
                  value={config.table.columnWidths[index]}
                  onChange={value => updateTableColumnWidth(index, value ?? 1)}
                  style={{ width: '100%' }}
                />
              </Col>
            </Row>
          </Card>
        ))}

        <Button
          type="dashed"
          icon={<PlusOutlined />}
          onClick={addTableColumn}
          block
          style={{ marginTop: 16 }}
        >
          Ajouter une colonne
        </Button>

        <Divider />

        <Alert
          message="Aperçu des largeurs"
          description={`Largeurs totales: ${config.table.columnWidths
            .reduce((a, b) => a + b, 0)
            .toFixed(1)} unités`}
          type="info"
          showIcon
        />
      </div>
    </Space>
  )

  const numberingTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Alert
        message="Configuration de la numérotation"
        description="Gérez les préfixes et numérotations des documents"
        type="info"
        showIcon
      />

      <Card title="Numérotation Devis" size="small">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Préfixe Devis</Text>
            </div>
            <Input
              value={config.numbering.quotePrefix}
              onChange={e => updateConfig('numbering', 'quotePrefix', e.target.value)}
              placeholder="DEVIS"
            />
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Prochain numéro Devis</Text>
            </div>
            <InputNumber
              min={1}
              value={config.numbering.nextQuoteNumber}
              onChange={value => updateConfig('numbering', 'nextQuoteNumber', value ?? 1)}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
      </Card>

      <Card title="Numérotation Factures" size="small">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Préfixe Facture</Text>
            </div>
            <Input
              value={config.numbering.invoicePrefix}
              onChange={e => updateConfig('numbering', 'invoicePrefix', e.target.value)}
              placeholder="FACTURE"
            />
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Prochain numéro Facture</Text>
            </div>
            <InputNumber
              min={1}
              value={config.numbering.nextInvoiceNumber}
              onChange={value => updateConfig('numbering', 'nextInvoiceNumber', value ?? 1)}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
      </Card>

      <Card title="Numérotation Bons de Livraison" size="small">
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Préfixe BL</Text>
            </div>
            <Input
              value={config.numbering.deliveryPrefix}
              onChange={e => updateConfig('numbering', 'deliveryPrefix', e.target.value)}
              placeholder="BL"
            />
          </Col>
          <Col xs={24} sm={12}>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Prochain numéro BL</Text>
            </div>
            <InputNumber
              min={1}
              value={config.numbering.nextDeliveryNumber}
              onChange={value => updateConfig('numbering', 'nextDeliveryNumber', value ?? 1)}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
      </Card>

      <Card title="Options d'affichage" size="small">
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <div>
            <Text>Afficher les remises</Text>
            <div style={{ marginTop: 8 }}>
              <Switch
                checked={config.numbering.showDiscount}
                onChange={checked => updateConfig('numbering', 'showDiscount', checked)}
              />
            </div>
          </div>

          <div>
            <div style={{ marginBottom: 8 }}>
              <Text strong>Format de date</Text>
            </div>
            <Input
              value={config.numbering.dateFormat}
              onChange={e => updateConfig('numbering', 'dateFormat', e.target.value)}
              placeholder="dd/MM/yyyy"
            />
          </div>
        </Space>
      </Card>
    </Space>
  )

  const items = [
    {
      key: 'header',
      label: (
        <span>
          <FileTextOutlined /> En-tête
        </span>
      ),
      children: headerTab,
    },
    {
      key: 'sections',
      label: (
        <span>
          <UserOutlined /> Sections
        </span>
      ),
      children: sectionsTab,
    },
    {
      key: 'footer',
      label: (
        <span>
          <SettingOutlined /> Pied de page
        </span>
      ),
      children: footerTab,
    },
    {
      key: 'table',
      label: (
        <span>
          <TableOutlined /> Tableau
        </span>
      ),
      children: tableTab,
    },
    {
      key: 'numbering',
      label: (
        <span>
          <SettingOutlined /> Numérotation
        </span>
      ),
      children: numberingTab,
    },
  ]

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {/* Document Type Selector */}
      <Card>
        <Space>
          <Text strong>Type de document :</Text>
          <Button
            type={documentType === 'quote' ? 'primary' : 'default'}
            icon={<FileWordOutlined />}
            onClick={switchToQuoteTemplate}
          >
            Devis
          </Button>
          <Button
            type={documentType === 'invoice' ? 'primary' : 'default'}
            icon={<FilePdfOutlined />}
            onClick={switchToInvoiceTemplate}
          >
            Facture
          </Button>
          <Tag color={documentType === 'quote' ? 'blue' : 'green'}>
            {documentType === 'quote' ? 'Template Devis' : 'Template Facture'}
          </Tag>
        </Space>
      </Card>

      <Row gutter={24}>
        {/* Configuration Panel */}
        <Col xs={24} lg={16}>
          <Card>
            <Tabs items={items} />
          </Card>
        </Col>

        {/* Preview Panel */}
        <Col xs={24} lg={8}>
          <Card title="Aperçu Configuration" extra={<SettingOutlined />}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <Alert
                message="Configuration JSON"
                description="Voici la configuration actuelle de votre template"
                type="success"
                showIcon
              />

              <div
                style={{
                  background: '#f5f5f5',
                  padding: 12,
                  borderRadius: 4,
                  maxHeight: 500,
                  overflow: 'auto',
                }}
              >
                <pre
                  style={{
                    margin: 0,
                    fontSize: 11,
                    lineHeight: 1.5,
                    fontFamily: 'Monaco, monospace',
                  }}
                >
                  {JSON.stringify(config, null, 2)}
                </pre>
              </div>

              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <Button type="primary" icon={<DownloadOutlined />} onClick={exportConfig} block>
                  Exporter Config
                </Button>
                <Button
                  type="primary"
                  icon={<EyeOutlined />}
                  onClick={generatePdf}
                  style={{ background: '#52c41a', borderColor: '#52c41a' }}
                  block
                >
                  Aperçu PDF
                </Button>
              </Space>

              <Alert
                message="💡 Astuce"
                description="Cliquez sur 'Aperçu PDF' pour générer un exemple avec votre configuration actuelle."
                type="info"
                showIcon
              />
            </Space>
          </Card>
        </Col>
      </Row>
    </Space>
  )
}

export default PdfTemplateEditor
