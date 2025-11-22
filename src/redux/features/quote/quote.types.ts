import type { Company, Contact } from '../client/client.types'
import type { Product } from '../product/product.types'
import type { Money, Quantity, Discount } from '../../shared/shared.types'

export interface ClientReference {
  contact?: Contact
  company?: Company
}

export interface ProjectReference {
  id: number
  name: string
  reference: string
  status?: string
}

export type ProductReference = Pick<
  Product,
  'id' | 'reference' | 'designation' | 'type' | 'prix_unitaire_ht' | 'tva_rate' | 'unite'
>

export interface UserReference {
  id: number
  name: string
  email?: string
}

export interface WorkLocation {
  address: string
  city?: string
  postalCode?: string
  country?: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface PaymentTerms {
  conditions: string
  methods: string[]
  deposit?: {
    percentage: number
    amount: Money
    required: boolean
  }
}

export interface QuoteDates {
  created: string
  validity: string
  accepted?: string
  rejected?: string
  expired?: string
  startPlanned?: string
  endPlanned?: string
}

export interface ExecutionDetails {
  delayDays?: number
  startDate?: string
  endDate?: string
  estimatedHours?: number
  complexity?: 'simple' | 'medium' | 'complex'
}

export type LineType = 'product' | 'service' | 'text' | 'subtotal' | 'section'

export interface LineAmounts {
  unitPrice: Money
  discount: Discount
  priceAfterDiscount: Money
  subtotal: Money
  tax: Money
  total: Money
}

export interface LineMetadata {
  section?: string
  isSectionHeader?: boolean
  uniteOeuvre?: string
  tempsEstime?: number
  coefficient?: number
  [key: string]: unknown
}

export interface QuoteLine {
  id?: number
  quoteId?: number
  order: number
  lineType: LineType

  product?: ProductReference
  reference?: string
  designation: string
  description?: string

  quantity: Quantity
  amounts: LineAmounts

  taxRate: number

  metadata?: LineMetadata
}

export type HistoryAction =
  | 'creation'
  | 'modification'
  | 'emailSent'
  | 'statusChange'
  | 'acceptance'
  | 'rejection'
  | 'duplication'
  | 'cancellation'

export interface QuoteHistoryEntry {
  date: string
  action: HistoryAction
  oldStatus?: QuoteStatus
  newStatus?: QuoteStatus
  user?: UserReference
  comment?: string
}

export type QuoteStatus =
  | 'draft'
  | 'sent'
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'cancelled'

export interface QuoteTotals {
  subtotal: Money
  discount: Money
  subtotalAfterDiscount: Money
  tax: Money
  total: Money
}

export interface Quote {
  id?: number
  number: string
  version: number
  parentQuoteId?: number

  client?: ClientReference
  clientId?: number
  project?: ProjectReference
  projectId?: number

  dates: QuoteDates

  subject: string
  description?: string
  status: QuoteStatus

  workLocation?: WorkLocation
  execution?: ExecutionDetails

  totals: QuoteTotals
  paymentTerms?: PaymentTerms

  specificConditions?: string
  internalNotes?: string

  lines: QuoteLine[]

  history: QuoteHistoryEntry[]
  createdBy?: UserReference
  updatedBy?: UserReference
  createdAt?: string
  updatedAt?: string
}

export interface QuoteFilters {
  status?: QuoteStatus[]
  clientId?: number
  projectId?: number
  startDate?: string
  endDate?: string
  search?: string
  minAmount?: number
  maxAmount?: number
}

export interface QuoteState {
  items: Quote[]
  currentQuote: Quote | null
  loading: boolean
  saving: boolean
  error: string | null
  filters: QuoteFilters
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

export interface CreateQuoteLineInput {
  lineType: LineType
  productId?: string
  designation: string
  description?: string
  quantity: number
  unit: string
  unitPriceHt: number
  discountPercentage?: number
  taxRate: number
  reference?: string
  metadata?: LineMetadata
}

export interface CreateQuoteInput {
  clientId?: number
  projectId?: number
  subject: string
  description?: string
  validityDate: string
  workLocation?: string
  executionDelay?: number
  paymentConditions?: string
  paymentMethods?: string
  depositPercentage?: number
  lines?: CreateQuoteLineInput[]
}

export interface UpdateQuoteInput extends Partial<CreateQuoteInput> {
  id: number
}

export interface QuoteSummary {
  id: number
  number: string
  clientName?: string
  subject: string
  totalTtc: number
  status: QuoteStatus
  createdDate: string
  validityDate: string
}

export interface QuoteStatistics {
  totalQuotes: number
  totalAmount: Money
  byStatus: Record<QuoteStatus, number>
  acceptanceRate: number
  averageAmount: Money
}
