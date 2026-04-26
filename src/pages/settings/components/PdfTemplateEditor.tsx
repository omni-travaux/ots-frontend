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
  List,
  Flex,
  Segmented,
  theme,
  Spin,
  Collapse,
  Empty,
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
  InfoCircleOutlined,
  ExportOutlined,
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

/** Intro commune aux onglets (un seul style d’annonce) */
const SectionIntro: React.FC<{ title: string; description: string }> = ({ title, description }) => (
  <Alert type="info" showIcon message={title} description={description} style={{ width: '100%' }} />
)

/** Ligne paramètre booléen — utilisée pour en-tête, options sections, pied de page */
const SwitchRow: React.FC<{
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}> = ({ label, checked, onChange }) => (
  <Flex
    justify="space-between"
    align="center"
    style={{ width: '100%', minHeight: 40 }}
    gap={16}
    wrap="wrap"
  >
    <Text>{label}</Text>
    <Switch checked={checked} onChange={onChange} />
  </Flex>
)

const PdfTemplateEditor: React.FC<PdfTemplateEditorProps> = ({
  form,
  initialValues,
  value,
  onChange,
}) => {
  const { token } = theme.useToken()
  const [documentType, setDocumentType] = useState<'quote' | 'invoice'>('quote')
  const [previewPdfUrl, setPreviewPdfUrl] = useState<string | null>(null)
  const [pdfFrameLoading, setPdfFrameLoading] = useState(false)
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const previewObjectUrlRef = useRef<string | null>(null)

  const clearPdfPreview = () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current)
      previewObjectUrlRef.current = null
    }
    setPreviewPdfUrl(null)
    setPdfFrameLoading(false)
  }

  useEffect(
    () => () => {
      if (previewObjectUrlRef.current) {
        URL.revokeObjectURL(previewObjectUrlRef.current)
        previewObjectUrlRef.current = null
      }
    },
    []
  )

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
    clearPdfPreview()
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
    clearPdfPreview()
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

  const downloadPreviewPdf = () => {
    if (!previewPdfUrl) return
    const a = document.createElement('a')
    a.href = previewPdfUrl
    a.download = `apercu-template-${documentType}-${Date.now()}.pdf`
    a.click()
  }

  const generatePdf = async () => {
    setGeneratingPdf(true)
    const hide = message.loading('Génération du PDF en cours…', 0)
    try {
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

      if (response.ok) {
        const blob = await response.blob()
        if (previewObjectUrlRef.current) {
          URL.revokeObjectURL(previewObjectUrlRef.current)
        }
        const url = URL.createObjectURL(blob)
        previewObjectUrlRef.current = url
        setPreviewPdfUrl(url)
        setPdfFrameLoading(true)
        message.success('Aperçu PDF prêt (comme sur la fiche facture)')
      } else {
        message.error('Erreur lors de la génération du PDF')
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      message.error('Erreur de connexion au serveur')
    } finally {
      hide()
      setGeneratingPdf(false)
    }
  }

  const headerTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <SectionIntro
        title="En-tête du PDF"
        description="Filtres d’affichage et format du titre. Un seul jeu de paramètres s’applique aux devis et factures en sortie."
      />

      <List
        size="small"
        split
        dataSource={[
          {
            k: 'enabled' as const,
            label: "Activer l'en-tête",
            checked: config.header.enabled,
          },
          { k: 'showLogo' as const, label: 'Afficher le logo', checked: config.header.showLogo },
          {
            k: 'showTagline' as const,
            label: 'Afficher le slogan',
            checked: config.header.showTagline,
          },
          {
            k: 'showAddress' as const,
            label: "Afficher l'adresse",
            checked: config.header.showAddress,
          },
          {
            k: 'showDivider' as const,
            label: 'Afficher la ligne de séparation',
            checked: config.header.showDivider,
          },
        ]}
        renderItem={row => (
          <List.Item
            style={{ paddingLeft: 0, paddingRight: 0, borderColor: token.colorBorderSecondary }}
          >
            <SwitchRow
              label={row.label}
              checked={row.checked}
              onChange={c => updateConfig('header', row.k, c)}
            />
          </List.Item>
        )}
      />

      <div>
        <div style={{ marginBottom: 8 }}>
          <Text strong>Format du titre</Text>
          <div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 4 }}>
            Utilisez {'{number}'} pour insérer le numéro du document
          </div>
        </div>
        <Input
          value={config.header.titleFormat}
          onChange={e => updateConfig('header', 'titleFormat', e.target.value)}
          placeholder="DEVIS N° {number}"
          size="large"
        />
      </div>
    </Space>
  )

  const sectionsTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <SectionIntro
        title="Sections & champs"
        description="Titres, lignes de détail et options d’affichage communs au PDF. Le type Devis / Facture charge des préréglages (titres, champs) — vous gardez une seule configuration enregistrée."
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

        <Divider orientation="left">Options d&apos;affichage</Divider>

        <List
          size="small"
          split
          dataSource={[
            {
              k: 'showClientAddress' as const,
              label: "Afficher l'adresse client",
              checked: config.sections.showClientAddress,
            },
            {
              k: 'showClientPhone' as const,
              label: 'Afficher le téléphone client',
              checked: config.sections.showClientPhone,
            },
            { k: 'showVat' as const, label: 'Afficher la TVA', checked: config.sections.showVat },
            {
              k: 'showPaymentInfo' as const,
              label: 'Afficher modalités de paiement',
              checked: config.sections.showPaymentInfo,
            },
            {
              k: 'showSignature' as const,
              label: 'Afficher la signature',
              checked: config.sections.showSignature,
            },
          ]}
          renderItem={row => (
            <List.Item
              style={{ paddingLeft: 0, paddingRight: 0, borderColor: token.colorBorderSecondary }}
            >
              <SwitchRow
                label={row.label}
                checked={row.checked}
                onChange={c => updateConfig('sections', row.k, c)}
              />
            </List.Item>
          )}
        />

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
      <SectionIntro
        title="Pied de page"
        description="Numérotation, mention légale (sinon repli sur les infos société enregistrées)."
      />

      <List
        size="small"
        split
        dataSource={[
          {
            k: 'enabled' as const,
            label: 'Activer le pied de page',
            checked: config.footer.enabled,
          },
          {
            k: 'showPageNumbers' as const,
            label: 'Afficher les numéros de page',
            checked: config.footer.showPageNumbers,
          },
        ]}
        renderItem={row => (
          <List.Item
            style={{ paddingLeft: 0, paddingRight: 0, borderColor: token.colorBorderSecondary }}
          >
            <SwitchRow
              label={row.label}
              checked={row.checked}
              onChange={c => updateConfig('footer', row.k, c)}
            />
          </List.Item>
        )}
      />

      <div>
        <div style={{ marginBottom: 8 }}>
          <Text strong>Format numéro de page</Text>
          <div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 4 }}>
            Utilisez {'{current}'} pour la page actuelle et {'{total}'} pour le total
          </div>
        </div>
        <Input
          value={config.footer.pageNumberFormat}
          onChange={e => updateConfig('footer', 'pageNumberFormat', e.target.value)}
          placeholder="Page {current} / {total}"
          size="large"
        />
      </div>

      <div>
        <div style={{ marginBottom: 8 }}>
          <Text strong>Mention légale</Text>
          <div style={{ fontSize: 12, color: token.colorTextSecondary, marginTop: 4 }}>
            Si vide, les informations légales de la société seront utilisées automatiquement.
          </div>
        </div>
        <QuillEditor
          value={config.footer.legalNotice || ''}
          onChange={val => updateConfig('footer', 'legalNotice', val)}
          placeholder="Mention légale personnalisée (optionnel)…"
          minHeight={120}
        />
      </div>
    </Space>
  )

  const tableTab = (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <SectionIntro
        title="Tableau des lignes"
        description="En-têtes de colonnes et poids de largeur relatifs (somme = répartition sur la ligne)."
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
      <SectionIntro
        title="Numérotation & formats"
        description="Préfixes et prochains numéros côté PDF / documents (alignés sur votre back-office). Options communes de date et de remises."
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card
            size="small"
            title="Devis"
            style={{ height: '100%', borderColor: token.colorBorderSecondary }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <Text type="secondary">Préfixe</Text>
                <Input
                  value={config.numbering.quotePrefix}
                  onChange={e => updateConfig('numbering', 'quotePrefix', e.target.value)}
                  placeholder="DEVIS"
                />
              </div>
              <div>
                <Text type="secondary">Prochain n°</Text>
                <InputNumber
                  min={1}
                  value={config.numbering.nextQuoteNumber}
                  onChange={value => updateConfig('numbering', 'nextQuoteNumber', value ?? 1)}
                  style={{ width: '100%' }}
                />
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            size="small"
            title="Factures"
            style={{ height: '100%', borderColor: token.colorBorderSecondary }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <Text type="secondary">Préfixe</Text>
                <Input
                  value={config.numbering.invoicePrefix}
                  onChange={e => updateConfig('numbering', 'invoicePrefix', e.target.value)}
                  placeholder="FACTURE"
                />
              </div>
              <div>
                <Text type="secondary">Prochain n°</Text>
                <InputNumber
                  min={1}
                  value={config.numbering.nextInvoiceNumber}
                  onChange={value => updateConfig('numbering', 'nextInvoiceNumber', value ?? 1)}
                  style={{ width: '100%' }}
                />
              </div>
            </Space>
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card
            size="small"
            title="Bons de livraison"
            style={{ height: '100%', borderColor: token.colorBorderSecondary }}
          >
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              <div>
                <Text type="secondary">Préfixe</Text>
                <Input
                  value={config.numbering.deliveryPrefix}
                  onChange={e => updateConfig('numbering', 'deliveryPrefix', e.target.value)}
                  placeholder="BL"
                />
              </div>
              <div>
                <Text type="secondary">Prochain n°</Text>
                <InputNumber
                  min={1}
                  value={config.numbering.nextDeliveryNumber}
                  onChange={value => updateConfig('numbering', 'nextDeliveryNumber', value ?? 1)}
                  style={{ width: '100%' }}
                />
              </div>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card
        size="small"
        title="Options d'affichage (document)"
        style={{ borderColor: token.colorBorderSecondary }}
      >
        <List
          size="small"
          split
          dataSource={[
            {
              k: 'showDiscount' as const,
              label: 'Afficher les remises sur les lignes',
              checked: config.numbering.showDiscount,
            },
          ]}
          renderItem={row => (
            <List.Item style={{ paddingLeft: 0, paddingRight: 0, border: 'none' }}>
              <SwitchRow
                label={row.label}
                checked={row.checked}
                onChange={c => updateConfig('numbering', row.k, c)}
              />
            </List.Item>
          )}
        />
        <Divider style={{ margin: '12px 0' }} />
        <div>
          <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
            Format de date
          </Text>
          <Input
            value={config.numbering.dateFormat}
            onChange={e => updateConfig('numbering', 'dateFormat', e.target.value)}
            placeholder="dd/MM/yyyy"
            size="large"
          />
        </div>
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
    <div className="erp-pdf-template-editor" style={{ width: '100%' }}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card
          styles={{ body: { paddingBlock: 16 } }}
          style={{
            borderColor: token.colorBorderSecondary,
            borderRadius: token.borderRadiusLG,
            background: token.colorFillAlter,
          }}
        >
          <Flex wrap="wrap" gap={16} align="center" justify="space-between">
            <div style={{ minWidth: 200 }}>
              <Text strong style={{ display: 'block', marginBottom: 8 }}>
                Préréglage d’aperçu
              </Text>
              <Segmented
                value={documentType}
                onChange={v =>
                  v === 'quote' ? switchToQuoteTemplate() : switchToInvoiceTemplate()
                }
                options={[
                  { label: 'Devis', value: 'quote', icon: <FileWordOutlined /> },
                  { label: 'Facture', value: 'invoice', icon: <FilePdfOutlined /> },
                ]}
                block
                size="large"
              />
            </div>
            <Flex vertical style={{ flex: '1 1 280px', maxWidth: 520 }} gap={4}>
              <Text type="secondary" style={{ fontSize: 13 }}>
                <InfoCircleOutlined style={{ marginRight: 6 }} />
                Un seul jeu de paramètres est enregistré. Le préréglage charge titre, champs de
                détail et textes typiques (devis vs facture) ; vous les affinez dans les onglets à
                gauche.
              </Text>
            </Flex>
            <Tag color={documentType === 'quote' ? 'blue' : 'green'} style={{ margin: 0 }}>
              Aperçu : {documentType === 'quote' ? 'devis' : 'facture'}
            </Tag>
          </Flex>
        </Card>

        <Row gutter={[20, 20]}>
          <Col xs={24} lg={16}>
            <Card
              styles={{ body: { paddingTop: 8 } }}
              style={{
                borderColor: token.colorBorderSecondary,
                borderRadius: token.borderRadiusLG,
              }}
            >
              <Tabs
                size="middle"
                items={items}
                tabBarGutter={12}
                className="erp-pdf-template-tabs"
              />
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card
              title={
                <Space>
                  <FilePdfOutlined />
                  Aperçu & export
                </Space>
              }
              style={{
                borderColor: token.colorBorderSecondary,
                borderRadius: token.borderRadiusLG,
              }}
            >
              <Space direction="vertical" style={{ width: '100%' }} size="middle">
                <Text type="secondary" style={{ fontSize: 13 }}>
                  Aperçu intégré du PDF d’exemple (même principe que l’onglet « Aperçu PDF » d’une
                  facture). Régénérez après chaque changement de paramètres.
                </Text>
                <Button
                  type="primary"
                  icon={<EyeOutlined />}
                  onClick={generatePdf}
                  size="large"
                  block
                  loading={generatingPdf}
                  style={{ background: token.colorSuccess, borderColor: token.colorSuccess }}
                >
                  Générer l’aperçu PDF
                </Button>
                {previewPdfUrl ? (
                  <Space wrap style={{ width: '100%' }}>
                    <Button
                      type="primary"
                      icon={<ExportOutlined />}
                      onClick={() => window.open(previewPdfUrl, '_blank', 'noopener,noreferrer')}
                    >
                      Ouvrir dans un nouvel onglet
                    </Button>
                    <Button icon={<DownloadOutlined />} onClick={downloadPreviewPdf}>
                      Télécharger le PDF
                    </Button>
                  </Space>
                ) : null}
                {previewPdfUrl ? (
                  <Card
                    size="small"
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
                        minHeight: 280,
                        height: 'min(52vh, 640px)',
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
                        key={previewPdfUrl}
                        title="Aperçu PDF — template"
                        src={previewPdfUrl}
                        onLoad={() => setPdfFrameLoading(false)}
                        style={{
                          width: '100%',
                          height: '100%',
                          minHeight: 280,
                          border: 'none',
                          display: 'block',
                        }}
                      />
                    </div>
                  </Card>
                ) : (
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    imageStyle={{ height: 48 }}
                    description="Aucun aperçu. Utilisez le bouton ci-dessus pour générer le PDF d’exemple."
                  />
                )}
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Si l’iframe reste vide, ouvrez le PDF dans un nouvel onglet (politiques
                  d’affichage du navigateur / PDF).
                </Text>
                <Button icon={<DownloadOutlined />} onClick={exportConfig} size="large" block>
                  Exporter la configuration (JSON)
                </Button>
                <Collapse
                  size="small"
                  items={[
                    {
                      key: 'json',
                      label: 'Configuration (JSON) — débogage',
                      children: (
                        <div
                          style={{
                            maxHeight: 200,
                            overflow: 'auto',
                            fontSize: 11,
                            lineHeight: 1.5,
                            fontFamily: 'var(--ant-font-family-code, Monaco, Consolas, monospace)',
                          }}
                        >
                          <pre
                            style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}
                          >
                            {JSON.stringify(config, null, 2)}
                          </pre>
                        </div>
                      ),
                    },
                  ]}
                />
              </Space>
            </Card>
          </Col>
        </Row>
      </Space>
    </div>
  )
}

export default PdfTemplateEditor
