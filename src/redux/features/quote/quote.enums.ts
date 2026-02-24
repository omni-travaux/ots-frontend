export const QuoteStatus = {
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
  PARTIALLY_INVOICED: 'PARTIALLY_INVOICED',
  INVOICED: 'INVOICED',
  ARCHIVED: 'ARCHIVED',
} as const

export type QuoteStatusValue = (typeof QuoteStatus)[keyof typeof QuoteStatus]

export const LineType = {
  PRODUCT: 'PRODUCT',
  SERVICE: 'SERVICE',
  TEXT: 'TEXT',
  SUBTOTAL: 'SUBTOTAL',
  SECTION: 'SECTION',
} as const

export type LineTypeValue = (typeof LineType)[keyof typeof LineType]

export type ComplexityLevel = 'SIMPLE' | 'MEDIUM' | 'COMPLEX'

export const HistoryAction = {
  CREATION: 'creation',
  MODIFICATION: 'modification',
  EMAIL_SENT: 'emailSent',
  STATUS_CHANGE: 'statusChange',
  ACCEPTANCE: 'acceptance',
  REJECTION: 'rejection',
  DUPLICATION: 'duplication',
  CANCELLATION: 'cancellation',
} as const

export type HistoryActionValue = (typeof HistoryAction)[keyof typeof HistoryAction]

export interface StatusConfig {
  label: string
  color: string
  description?: string
}

export const QUOTE_STATUS_CONFIG: Record<QuoteStatusValue, StatusConfig> = {
  [QuoteStatus.DRAFT]: {
    label: 'Brouillon',
    color: 'default',
    description: 'Devis en cours de rédaction',
  },
  [QuoteStatus.SENT]: {
    label: 'Envoyé',
    color: 'processing',
    description: 'Devis envoyé au client',
  },
  [QuoteStatus.PENDING]: {
    label: 'En Attente',
    color: 'warning',
    description: 'En attente de réponse du client',
  },
  [QuoteStatus.ACCEPTED]: {
    label: 'Accepté',
    color: 'success',
    description: 'Devis accepté par le client',
  },
  [QuoteStatus.REJECTED]: {
    label: 'Refusé',
    color: 'error',
    description: 'Devis refusé par le client',
  },
  [QuoteStatus.EXPIRED]: {
    label: 'Expiré',
    color: 'default',
    description: 'Devis expiré (date de validité dépassée)',
  },
  [QuoteStatus.CANCELLED]: {
    label: 'Annulé',
    color: 'default',
    description: 'Devis annulé',
  },
  [QuoteStatus.PARTIALLY_INVOICED]: {
    label: 'Partiellement facturé',
    color: 'processing',
    description: 'Devis partiellement facturé',
  },
  [QuoteStatus.INVOICED]: {
    label: 'Facturé',
    color: 'success',
    description: 'Devis facturé',
  },
  [QuoteStatus.ARCHIVED]: {
    label: 'Archivé',
    color: 'default',
    description: 'Devis archivé',
  },
}

export function getQuoteStatusLabel(status: QuoteStatusValue): string {
  return QUOTE_STATUS_CONFIG[status]?.label ?? 'Unknown Status'
}

export function getQuoteStatusColor(status: QuoteStatusValue): string {
  return QUOTE_STATUS_CONFIG[status]?.color ?? 'default'
}

export function getQuoteStatusDescription(status: QuoteStatusValue): string {
  return QUOTE_STATUS_CONFIG[status]?.description ?? ''
}

export interface LineTypeConfig {
  label: string
  color: string
  icon?: string
}

export const LINE_TYPE_CONFIG: Record<LineTypeValue, LineTypeConfig> = {
  [LineType.PRODUCT]: {
    label: 'Produit',
    color: 'blue',
    icon: 'ShoppingOutlined',
  },
  [LineType.SERVICE]: {
    label: 'Service',
    color: 'green',
    icon: 'ToolOutlined',
  },
  [LineType.TEXT]: {
    label: 'Texte',
    color: 'default',
    icon: 'FileTextOutlined',
  },
  [LineType.SUBTOTAL]: {
    label: 'Sous-total',
    color: 'purple',
    icon: 'CalculatorOutlined',
  },
  [LineType.SECTION]: {
    label: 'Section',
    color: 'orange',
    icon: 'FolderOutlined',
  },
}

export function getLineTypeLabel(type: LineTypeValue): string {
  return LINE_TYPE_CONFIG[type]?.label ?? type
}

export function getLineTypeColor(type: LineTypeValue): string {
  return LINE_TYPE_CONFIG[type]?.color ?? 'default'
}

export interface ActionConfig {
  label: string
  icon: string
  color: string
}

export const HISTORY_ACTION_CONFIG: Record<HistoryActionValue, ActionConfig> = {
  [HistoryAction.CREATION]: {
    label: 'Création',
    icon: 'FileTextOutlined',
    color: '#1890ff',
  },
  [HistoryAction.MODIFICATION]: {
    label: 'Modification',
    icon: 'EditOutlined',
    color: '#faad14',
  },
  [HistoryAction.EMAIL_SENT]: {
    label: 'Email Envoyé',
    icon: 'MailOutlined',
    color: '#722ed1',
  },
  [HistoryAction.STATUS_CHANGE]: {
    label: 'Changement de Statut',
    icon: 'SwapOutlined',
    color: '#13c2c2',
  },
  [HistoryAction.ACCEPTANCE]: {
    label: 'Acceptation',
    icon: 'CheckCircleOutlined',
    color: '#52c41a',
  },
  [HistoryAction.REJECTION]: {
    label: 'Refus',
    icon: 'CloseCircleOutlined',
    color: '#f5222d',
  },
  [HistoryAction.DUPLICATION]: {
    label: 'Duplication',
    icon: 'CopyOutlined',
    color: '#1890ff',
  },
  [HistoryAction.CANCELLATION]: {
    label: 'Annulation',
    icon: 'StopOutlined',
    color: '#8c8c8c',
  },
}

export function getHistoryActionLabel(action: HistoryActionValue): string {
  return HISTORY_ACTION_CONFIG[action]?.label ?? action
}

export function getHistoryActionIcon(action: HistoryActionValue): string {
  return HISTORY_ACTION_CONFIG[action]?.icon ?? 'InfoCircleOutlined'
}

export function getHistoryActionColor(action: HistoryActionValue): string {
  return HISTORY_ACTION_CONFIG[action]?.color ?? '#000000'
}

export function isValidQuoteStatus(status: string): status is QuoteStatusValue {
  return Object.values(QuoteStatus).includes(status as QuoteStatusValue)
}

export function isValidLineType(type: string): type is LineTypeValue {
  return Object.values(LineType).includes(type as LineTypeValue)
}

export function isValidHistoryAction(action: string): action is HistoryActionValue {
  return Object.values(HistoryAction).includes(action as HistoryActionValue)
}

export const ALLOWED_STATUS_TRANSITIONS: Record<QuoteStatusValue, QuoteStatusValue[]> = {
  [QuoteStatus.DRAFT]: [QuoteStatus.SENT, QuoteStatus.CANCELLED],
  [QuoteStatus.SENT]: [
    QuoteStatus.PENDING,
    QuoteStatus.ACCEPTED,
    QuoteStatus.REJECTED,
    QuoteStatus.EXPIRED,
    QuoteStatus.CANCELLED,
  ],
  [QuoteStatus.PENDING]: [
    QuoteStatus.ACCEPTED,
    QuoteStatus.REJECTED,
    QuoteStatus.EXPIRED,
    QuoteStatus.CANCELLED,
  ],
  [QuoteStatus.ACCEPTED]: [QuoteStatus.CANCELLED],
  [QuoteStatus.PARTIALLY_INVOICED]: [QuoteStatus.CANCELLED],
  [QuoteStatus.REJECTED]: [QuoteStatus.DRAFT, QuoteStatus.ARCHIVED],
  [QuoteStatus.EXPIRED]: [QuoteStatus.DRAFT, QuoteStatus.ARCHIVED],
  [QuoteStatus.CANCELLED]: [QuoteStatus.DRAFT, QuoteStatus.ARCHIVED],
  [QuoteStatus.INVOICED]: [QuoteStatus.ARCHIVED],
  [QuoteStatus.ARCHIVED]: [],
}

export function canTransitionTo(
  currentStatus: QuoteStatusValue,
  newStatus: QuoteStatusValue
): boolean {
  return ALLOWED_STATUS_TRANSITIONS[currentStatus]?.includes(newStatus) ?? false
}

export function getAvailableTransitions(currentStatus: QuoteStatusValue): QuoteStatusValue[] {
  return ALLOWED_STATUS_TRANSITIONS[currentStatus] ?? []
}
