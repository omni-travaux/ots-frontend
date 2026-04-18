export const InvoiceStatus = {
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
  OVERDUE: 'OVERDUE',
  CANCELLED: 'CANCELLED',
} as const

export type InvoiceStatusValue = (typeof InvoiceStatus)[keyof typeof InvoiceStatus]

export const InvoiceType = {
  STANDARD: 'STANDARD',
  PARENT: 'PARENT',
  PARTIAL: 'PARTIAL',
} as const

export type InvoiceTypeValue = (typeof InvoiceType)[keyof typeof InvoiceType]

export const PaymentMethod = {
  CASH: 'CASH',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CHECK: 'CHECK',
  OTHER: 'OTHER',
} as const

export type PaymentMethodValue = (typeof PaymentMethod)[keyof typeof PaymentMethod]

export interface StatusConfig {
  label: string
  color: string
  description?: string
}

export const INVOICE_STATUS_CONFIG: Record<InvoiceStatusValue, StatusConfig> = {
  [InvoiceStatus.DRAFT]: {
    label: 'Brouillon',
    color: 'default',
    description: 'Facture en cours de rédaction',
  },
  [InvoiceStatus.SENT]: {
    label: 'Envoyée',
    color: 'processing',
    description: 'Facture envoyée au client',
  },
  [InvoiceStatus.PARTIALLY_PAID]: {
    label: 'Partiellement payée',
    color: 'warning',
    description: 'Paiement partiel reçu',
  },
  [InvoiceStatus.PAID]: {
    label: 'Payée',
    color: 'success',
    description: 'Facture entièrement payée',
  },
  [InvoiceStatus.OVERDUE]: {
    label: 'En retard',
    color: 'error',
    description: "Date d'échéance dépassée",
  },
  [InvoiceStatus.CANCELLED]: {
    label: 'Annulée',
    color: 'default',
    description: 'Facture annulée',
  },
}

export const INVOICE_TYPE_CONFIG: Record<InvoiceTypeValue, { label: string; color: string }> = {
  [InvoiceType.STANDARD]: { label: 'Facture', color: 'blue' },
  [InvoiceType.PARENT]: { label: 'Facture globale', color: 'purple' },
  [InvoiceType.PARTIAL]: { label: 'Acompte', color: 'cyan' },
}

export const PAYMENT_METHOD_CONFIG: Record<PaymentMethodValue, { label: string }> = {
  [PaymentMethod.CASH]: { label: 'Espèces' },
  [PaymentMethod.BANK_TRANSFER]: { label: 'Virement bancaire' },
  [PaymentMethod.CHECK]: { label: 'Chèque' },
  [PaymentMethod.OTHER]: { label: 'Autre' },
}

export function getInvoiceStatusLabel(status: InvoiceStatusValue): string {
  return INVOICE_STATUS_CONFIG[status]?.label ?? status
}

export function getInvoiceStatusColor(status: InvoiceStatusValue): string {
  return INVOICE_STATUS_CONFIG[status]?.color ?? 'default'
}

export function getInvoiceTypeLabel(type: InvoiceTypeValue): string {
  return INVOICE_TYPE_CONFIG[type]?.label ?? type
}

export function getInvoiceTypeColor(type: InvoiceTypeValue): string {
  return INVOICE_TYPE_CONFIG[type]?.color ?? 'blue'
}

export function getPaymentMethodLabel(method: PaymentMethodValue): string {
  return PAYMENT_METHOD_CONFIG[method]?.label ?? method
}

export const ALLOWED_INVOICE_TRANSITIONS: Record<InvoiceStatusValue, InvoiceStatusValue[]> = {
  [InvoiceStatus.DRAFT]: [InvoiceStatus.SENT, InvoiceStatus.CANCELLED],
  [InvoiceStatus.SENT]: [
    InvoiceStatus.PARTIALLY_PAID,
    InvoiceStatus.PAID,
    InvoiceStatus.OVERDUE,
    InvoiceStatus.CANCELLED,
  ],
  [InvoiceStatus.PARTIALLY_PAID]: [
    InvoiceStatus.PAID,
    InvoiceStatus.OVERDUE,
    InvoiceStatus.CANCELLED,
  ],
  [InvoiceStatus.OVERDUE]: [
    InvoiceStatus.PARTIALLY_PAID,
    InvoiceStatus.PAID,
    InvoiceStatus.CANCELLED,
  ],
  [InvoiceStatus.PAID]: [],
  [InvoiceStatus.CANCELLED]: [],
}

export function getAvailableInvoiceTransitions(status: InvoiceStatusValue): InvoiceStatusValue[] {
  return ALLOWED_INVOICE_TRANSITIONS[status] ?? []
}
