import { useMemo } from 'react'
import type { QuoteLine, QuoteTotals } from '@redux/features/quote'
import { calculateQuoteTotals } from '../utils'

export function useQuoteCalculations(lines: QuoteLine[], currency = 'MAD'): QuoteTotals {
  return useMemo(() => {
    return calculateQuoteTotals(lines, currency)
  }, [lines, currency])
}
