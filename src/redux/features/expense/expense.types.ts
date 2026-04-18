// ─── Enums ────────────────────────────────────────────────────────────────────

export const ExpenseCategory = {
  MATERIAUX: 'MATERIAUX',
  MAIN_OEUVRE: 'MAIN_OEUVRE',
  MATERIEL: 'MATERIEL',
  TRANSPORT: 'TRANSPORT',
  SOUS_TRAITANCE: 'SOUS_TRAITANCE',
  AUTRE: 'AUTRE',
} as const

export type ExpenseCategoryValue = (typeof ExpenseCategory)[keyof typeof ExpenseCategory]

export const EXPENSE_CATEGORY_CONFIG: Record<
  ExpenseCategoryValue,
  { label: string; color: string }
> = {
  [ExpenseCategory.MATERIAUX]: { label: 'Matériaux', color: 'blue' },
  [ExpenseCategory.MAIN_OEUVRE]: { label: "Main d'œuvre", color: 'green' },
  [ExpenseCategory.MATERIEL]: { label: 'Matériel', color: 'purple' },
  [ExpenseCategory.TRANSPORT]: { label: 'Transport', color: 'orange' },
  [ExpenseCategory.SOUS_TRAITANCE]: { label: 'Sous-traitance', color: 'volcano' },
  [ExpenseCategory.AUTRE]: { label: 'Autre', color: 'default' },
}

export function getExpenseCategoryLabel(cat: ExpenseCategoryValue): string {
  return EXPENSE_CATEGORY_CONFIG[cat]?.label ?? cat
}

export function getExpenseCategoryColor(cat: ExpenseCategoryValue): string {
  return EXPENSE_CATEGORY_CONFIG[cat]?.color ?? 'default'
}

export const PaymentMethodExpense = {
  CASH: 'CASH',
  BANK_TRANSFER: 'BANK_TRANSFER',
  CHECK: 'CHECK',
  OTHER: 'OTHER',
} as const

export type PaymentMethodExpenseValue =
  (typeof PaymentMethodExpense)[keyof typeof PaymentMethodExpense]

export const PAYMENT_METHOD_EXPENSE_CONFIG: Record<PaymentMethodExpenseValue, { label: string }> = {
  CASH: { label: 'Espèces' },
  BANK_TRANSFER: { label: 'Virement bancaire' },
  CHECK: { label: 'Chèque' },
  OTHER: { label: 'Autre' },
}

export function getPaymentMethodExpenseLabel(method: PaymentMethodExpenseValue): string {
  return PAYMENT_METHOD_EXPENSE_CONFIG[method]?.label ?? method
}

// ─── Response types ───────────────────────────────────────────────────────────

export interface ExpenseSummaryDto {
  id: number
  number: string
  date: string
  amount: string
  taxAmount: string
  isTaxRecoverable: boolean
  category: ExpenseCategoryValue
  description: string
  vendorName?: string | null
  paymentMethod: PaymentMethodExpenseValue
  projectId?: number | null
  projectName?: string | null
  invoiceId?: number | null
  invoiceNumber?: string | null
  clientId?: number | null
  clientName?: string | null
  createdAt?: string | null
}

export interface ExpenseDto {
  id: number
  number: string
  date: string
  amount: string
  taxAmount: string
  isTaxRecoverable: boolean
  category: ExpenseCategoryValue
  description: string
  vendorName?: string | null
  reference?: string | null
  paymentMethod: PaymentMethodExpenseValue
  receiptUrl?: string | null
  projectId?: number | null
  projectName?: string | null
  invoiceId?: number | null
  invoiceNumber?: string | null
  clientId?: number | null
  clientName?: string | null
  notes?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  createdBy?: string | null
  updatedBy?: string | null
}

export interface ExpenseMetricsDto {
  totalAmount: string
  totalTaxAmount: string
  totalRecoverableTax: string
  expenseCount: number
  byCategory: Record<string, string>
}

// ─── Request types ────────────────────────────────────────────────────────────

export interface CreateExpenseRequest {
  date: string
  amount: string
  taxAmount?: string
  isTaxRecoverable?: boolean
  category: ExpenseCategoryValue
  description: string
  vendorName?: string | null
  reference?: string | null
  paymentMethod?: PaymentMethodExpenseValue
  projectId?: number | null
  invoiceId?: number | null
  clientId?: number | null
  notes?: string | null
}

export interface UpdateExpenseRequest {
  date?: string
  amount?: string
  taxAmount?: string
  isTaxRecoverable?: boolean
  category?: ExpenseCategoryValue
  description?: string
  vendorName?: string | null
  reference?: string | null
  paymentMethod?: PaymentMethodExpenseValue
  projectId?: number | null
  invoiceId?: number | null
  clientId?: number | null
  notes?: string | null
}

// ─── State types ──────────────────────────────────────────────────────────────

export interface ExpenseFilters {
  projectId?: number
  clientId?: number
  invoiceId?: number
  category?: ExpenseCategoryValue
  search?: string
  dateFrom?: string
  dateTo?: string
  sort?: string // e.g. 'date,desc' | 'amount,asc'
}

export interface Pagination {
  page: number
  limit: number
  total: number
  pages: number
}

export interface ExpenseState {
  items: ExpenseSummaryDto[]
  currentExpense: ExpenseDto | null
  metrics: ExpenseMetricsDto | null
  loading: boolean
  saving: boolean
  error: string | null
  filters: ExpenseFilters
  pagination: Pagination
}

export type Expense = ExpenseDto
export type ExpenseSummary = ExpenseSummaryDto
export type ExpenseMetrics = ExpenseMetricsDto
