/**
 * Distinct chart colors so series (facturé / encaissé / dépenses / marge) stay readable
 * even when the app primary color is teal or similar to "success".
 */
export const CHART = {
  invoiced: '#2563eb',
  collected: '#059669',
  expenses: '#ea580c',
  margin: '#16a34a',
  /** Secondary accent if a 4th series is needed */
  accentViolet: '#7c3aed',
} as const

export const CHART_SERIES_THREE = [CHART.invoiced, CHART.expenses, CHART.margin] as const

export const CHART_SERIES_TWO = [CHART.invoiced, CHART.collected] as const
