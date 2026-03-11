// ─── Enums ────────────────────────────────────────────────────────────────────

export type NotificationTypeValue =
  | 'INVOICE_OVERDUE'
  | 'INVOICE_PAYMENT_RECEIVED'
  | 'INVOICE_CREATED'
  | 'QUOTE_EXPIRING_SOON'
  | 'QUOTE_ACCEPTED'
  | 'QUOTE_STATUS_CHANGED'

// ─── DTOs ─────────────────────────────────────────────────────────────────────

export interface NotificationDto {
  id: number
  type: NotificationTypeValue
  title: string
  message: string
  entityType: string | null
  entityId: number | null
  isRead: boolean
  createdAt: string
}

export interface NotificationCountDto {
  unreadCount: number
}

export interface PaginatedNotifications {
  content: NotificationDto[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

// ─── State ────────────────────────────────────────────────────────────────────

export interface NotificationState {
  items: NotificationDto[]
  unreadCount: number
  loading: boolean
  error: string | null
  pagination: {
    page: number
    total: number
    pages: number
  }
}

// ─── Config ───────────────────────────────────────────────────────────────────

export const NOTIFICATION_TYPE_CONFIG: Record<
  NotificationTypeValue,
  { label: string; icon: string; color: string }
> = {
  INVOICE_OVERDUE: { label: 'Facture en retard', icon: '⚠️', color: '#ff4d4f' },
  INVOICE_PAYMENT_RECEIVED: { label: 'Paiement reçu', icon: '💰', color: '#52c41a' },
  INVOICE_CREATED: { label: 'Facture créée', icon: '📄', color: '#1677ff' },
  QUOTE_EXPIRING_SOON: { label: 'Devis expirant', icon: '⏰', color: '#fa8c16' },
  QUOTE_ACCEPTED: { label: 'Devis accepté', icon: '✅', color: '#52c41a' },
  QUOTE_STATUS_CHANGED: { label: 'Statut devis', icon: '🔄', color: '#722ed1' },
}
