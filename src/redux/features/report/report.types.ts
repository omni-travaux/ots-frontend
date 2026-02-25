// ─── Response types ───────────────────────────────────────────────────────────

export interface MonthDataDto {
  month: number
  monthLabel: string
  invoiced: string
  collected: string
  expenses: string
  margin: string
}

export interface MonthlySummaryTotalsDto {
  invoiced: string
  collected: string
  expenses: string
  margin: string
  collectionRate: string
}

export interface MonthlySummaryDto {
  year: number
  months: MonthDataDto[]
  totals: MonthlySummaryTotalsDto
  invoiceStatusBreakdown: Record<string, string>
}

export interface ProjectProfitabilityDto {
  projectId: number
  projectName: string
  clientName: string | null
  invoiced: string
  collected: string
  expenses: string
  margin: string
  marginPercent: string
}

export interface AgingClientDto {
  clientId: number
  clientName: string
  current: string
  days31to60: string
  days61to90: string
  over90: string
  total: string
  invoiceCount: number
}

export interface AgingTotalsDto {
  current: string
  days31to60: string
  days61to90: string
  over90: string
  total: string
}

export interface AgingReportDto {
  asOf: string
  clients: AgingClientDto[]
  totals: AgingTotalsDto
  dso: string
}

// ─── State ────────────────────────────────────────────────────────────────────

export interface ReportState {
  monthlySummary: MonthlySummaryDto | null
  projectProfitability: ProjectProfitabilityDto[]
  agingReport: AgingReportDto | null
  loadingMonthly: boolean
  loadingProfitability: boolean
  loadingAging: boolean
  error: string | null
}
