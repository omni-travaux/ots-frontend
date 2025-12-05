import {
  type ComplexityLevel,
  type LineTypeValue,
  type QuoteStatusValue,
} from '@redux/features/quote/quote.enums.ts'
import type { Money } from '@redux/shared'

export interface WorkLocation {
  address?: string | null
  city?: string | null
  postalCode?: string | null
  country?: string | null
}

export interface ExecutionDetails {
  delayDays?: number | null
  startDate?: string | null
  endDate?: string | null
  estimatedHours?: number | null
  complexity?: ComplexityLevel | null
}

export interface QuoteTotals {
  totalHt: string
  taxTotal: string
  totalTtc: string
}

export interface ProductDetails {
  productReference?: string | null
  designation: string
  category?: string | null
  description?: string | null
  quantity: string
  unitLabel: string
  unitPrice: string
  discountRate?: string | null
  discountAmount?: string | null
}

export interface LineMetadata {
  section?: string | null
  uniteOeuvre?: string | null
  tempsEstime?: number | null
  coefficient?: string | null
}

export interface QuoteLineDto {
  id?: number | null
  lineOrder: number
  lineType: LineTypeValue
  product: ProductDetails
  lineTotal: string
  metadata?: LineMetadata | null
}

export interface QuoteHistoryDto {
  id: number
  eventDate: string
  oldStatus?: QuoteStatusValue | null
  newStatus?: QuoteStatusValue | null
  comment?: string | null
  createdBy?: string | null
}

export interface QuoteDto {
  id: number
  number: string
  version: number
  clientId: number
  clientName: string
  projectId?: number | null
  projectName?: string | null
  status: QuoteStatusValue
  subject: string
  description?: string | null
  validityDate: string
  acceptedDate?: string | null
  rejectedDate?: string | null
  expiredDate?: string | null
  startPlanned?: string | null
  endPlanned?: string | null
  workLocation?: WorkLocation | null
  execution?: ExecutionDetails | null
  lines: QuoteLineDto[]
  totals: QuoteTotals
  specificConditions?: string | null
  internalNotes?: string | null
  pdfUrl?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
  updatedBy?: string | null
}

export interface QuoteSummaryDto {
  id: number
  number: string
  clientName: string
  subject: string
  status: QuoteStatusValue
  totalTtc: string
  validityDate: string
  createdAt?: string | null
}

export interface CreateQuoteLineRequest {
  lineOrder: number
  lineType: LineTypeValue
  product: ProductDetails
  metadata?: LineMetadata | null
}

export interface CreateQuoteRequest {
  clientId: number
  projectId?: number | null
  subject: string
  description?: string | null
  validityDate: string
  startPlanned?: string | null
  endPlanned?: string | null
  workLocation?: WorkLocation | null
  execution?: ExecutionDetails | null
  lines: CreateQuoteLineRequest[]
  specificConditions?: string | null
  internalNotes?: string | null
}

export interface UpdateQuoteRequest {
  subject?: string | null
  description?: string | null
  validityDate?: string | null
  startPlanned?: string | null
  endPlanned?: string | null
  workLocation?: WorkLocation | null
  execution?: ExecutionDetails | null
  lines?: CreateQuoteLineRequest[] | null
  specificConditions?: string | null
  internalNotes?: string | null
}

export interface UpdateQuoteStatusRequest {
  status: QuoteStatusValue
  comment?: string | null
}

export interface DuplicateQuoteRequest {
  newSubject?: string | null
  newValidityDate?: string | null
}

export interface PdfResponse {
  url: string
}

export interface SuccessResponse {
  message: string
}

export interface QuoteStatistics {
  totalQuotes: number
  totalAmount: Money
  byStatus: Record<QuoteStatusValue, number>
  acceptanceRate: number
  averageAmount: Money
}

// ============================================
// Redux State Types
// ============================================

// Main Quote type used in Redux state (same as QuoteDto)
export type Quote = QuoteDto
export type QuoteLine = QuoteLineDto
export type QuoteSummary = QuoteSummaryDto
export type QuoteHistory = QuoteHistoryDto

// Filters for quote search/filtering
export interface QuoteFilters {
  status?: QuoteStatusValue
  clientId?: number
  projectId?: number
  search?: string
  startDate?: string
  endDate?: string
  minAmount?: number
  maxAmount?: number
  page?: number
  size?: number
}

// Pagination metadata
export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

// Redux Quote State
export interface QuoteState {
  items: QuoteSummary[]
  currentQuote: Quote | null
  quoteHistory: QuoteHistory[]
  loading: boolean
  saving: boolean
  error: string | null
  filters: QuoteFilters
  pagination: Pagination
}
