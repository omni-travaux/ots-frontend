import type { InvoiceStatusValue, InvoiceTypeValue, PaymentMethodValue } from './invoice.enums'
import type { LineTypeValue } from '@redux/features/quote/quote.enums'
import type { LineMetadata, ProductDetails } from '@redux/features/quote/quote.types'

// ─── Response types ───────────────────────────────────────────────────────────

export interface InvoiceTotals {
  totalHt: string
  taxTotal: string
  totalTtc: string
}

export interface InvoiceLineDto {
  id?: number | null
  quoteLineId?: number | null
  lineOrder: number
  lineType: LineTypeValue
  product: ProductDetails
  lineTotal: string
  metadata?: LineMetadata | null
}

export interface InvoicePaymentDto {
  id: number
  amount: string
  paymentDate: string
  paymentMethod: PaymentMethodValue
  reference?: string | null
  notes?: string | null
  receiptUrl?: string | null
  createdAt?: string | null
  createdBy?: string | null
}

export interface InvoiceHistoryDto {
  id: number
  eventDate: string
  eventType: string
  oldStatus?: InvoiceStatusValue | null
  newStatus?: InvoiceStatusValue | null
  comment?: string | null
  createdBy?: string | null
}

export interface PartialInvoiceSummaryDto {
  id: number
  number: string
  status: InvoiceStatusValue
  totalTtc: string
  paidAmount: string
  issueDate: string
}

export interface InvoiceDto {
  id: number
  number: string
  version: number
  quoteId: number
  quoteNumber: string
  parentInvoiceId?: number | null
  parentInvoiceNumber?: string | null
  clientId: number
  clientName: string
  projectId?: number | null
  projectName?: string | null
  invoiceType: InvoiceTypeValue
  status: InvoiceStatusValue
  subject: string
  issueDate: string
  dueDate?: string | null
  paymentTermsDays?: number | null
  paidAmount: string
  remainingAmount: string
  notes?: string | null
  internalNotes?: string | null
  totals: InvoiceTotals
  lines: InvoiceLineDto[]
  payments: InvoicePaymentDto[]
  partialInvoicesSummary: PartialInvoiceSummaryDto[]
  pdfUrl?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
  updatedBy?: string | null
}

export interface InvoiceSummaryDto {
  id: number
  number: string
  clientName: string
  subject: string
  invoiceType: InvoiceTypeValue
  status: InvoiceStatusValue
  totalTtc: string
  paidAmount: string
  remainingAmount: string
  issueDate: string
  dueDate?: string | null
  quoteId: number
  quoteNumber: string
  parentInvoiceId?: number | null
  createdAt?: string | null
}

export interface InvoiceMetricsDto {
  totalInvoiced: string
  totalPaid: string
  totalOutstanding: string
  overdueCount: number
  overdueAmount: string
  draftCount: number
  sentCount: number
  paidCount: number
}

// ─── Request types ────────────────────────────────────────────────────────────

export interface ConvertQuoteToInvoiceRequest {
  invoiceType: InvoiceTypeValue
  paymentTermsDays?: number | null
  dueDate?: string | null
  notes?: string | null
  internalNotes?: string | null
  selectedLineIds?: number[] | null
}

export interface CreatePartialInvoiceRequest {
  paymentTermsDays?: number | null
  dueDate?: string | null
  notes?: string | null
  internalNotes?: string | null
  selectedLineIds: number[]
}

export interface UpdateInvoiceRequest {
  subject?: string | null
  dueDate?: string | null
  paymentTermsDays?: number | null
  notes?: string | null
  internalNotes?: string | null
}

export interface UpdateInvoiceStatusRequest {
  status: InvoiceStatusValue
  comment?: string | null
}

export interface AddPaymentRequest {
  amount: string
  paymentDate: string
  paymentMethod: PaymentMethodValue
  reference?: string | null
  notes?: string | null
}

export interface UpdatePaymentRequest {
  amount: string
  paymentDate: string
  paymentMethod: PaymentMethodValue
  reference?: string | null
  notes?: string | null
}

// ─── State types ──────────────────────────────────────────────────────────────

export interface InvoiceFilters {
  status?: InvoiceStatusValue
  invoiceType?: InvoiceTypeValue
  clientId?: number
  projectId?: number
  search?: string
  overdueOnly?: boolean
  quoteId?: number
  startDate?: string
  endDate?: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface InvoiceState {
  items: InvoiceSummaryDto[]
  currentInvoice: InvoiceDto | null
  invoiceHistory: InvoiceHistoryDto[]
  metrics: InvoiceMetricsDto | null
  loading: boolean
  saving: boolean
  error: string | null
  filters: InvoiceFilters
  pagination: Pagination
}

export type Invoice = InvoiceDto
export type InvoiceSummary = InvoiceSummaryDto
export type InvoiceHistory = InvoiceHistoryDto
export type InvoicePayment = InvoicePaymentDto
