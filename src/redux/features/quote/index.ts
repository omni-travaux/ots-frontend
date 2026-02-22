export {
  fetchQuotes,
  fetchQuoteById,
  fetchQuoteHistory,
  createQuote,
  updateQuote,
  updateQuoteStatus,
  deleteQuote,
  duplicateQuote,
  generatePdf,
  regeneratePdf,
  setFilters,
  clearFilters,
  setCurrentQuote,
  initNewQuote,
  updateCurrentQuoteField,
  reorderLines,
  clearError,
} from './quote.slice'
export { quoteReducer } from './quote.slice'

export type {
  Quote,
  QuoteTotals,
  WorkLocation,
  ExecutionDetails,
  QuoteFilters,
  QuoteLine,
  QuoteState,
  QuoteHistory,
  QuoteSummary,
} from './quote.types'

export {
  QuoteStatus as QuoteStatusEnum,
  LineType as LineTypeEnum,
  HistoryAction as HistoryActionEnum,
  getQuoteStatusLabel,
  getQuoteStatusColor,
  getQuoteStatusDescription,
  getLineTypeLabel,
  getLineTypeColor,
  isValidQuoteStatus,
  isValidLineType,
  canTransitionTo,
  getAvailableTransitions,
  QUOTE_STATUS_CONFIG,
  LINE_TYPE_CONFIG,
  ALLOWED_STATUS_TRANSITIONS,
} from './quote.enums'
export type { StatusConfig, LineTypeConfig } from './quote.enums'
