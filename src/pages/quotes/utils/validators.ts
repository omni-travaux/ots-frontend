import type { Quote, QuoteLine } from '@redux/features/quote'

export function validateQuote(quote: Partial<Quote>): string[] {
  const errors: string[] = []

  if (!quote.clientId) {
    errors.push('Client is required')
  }

  if (!quote.subject || quote.subject.trim() === '') {
    errors.push('Subject is required')
  }

  if (!quote.lines || quote.lines.length === 0) {
    errors.push('At least one line item is required')
  }

  if (quote.dates?.validity) {
    const validityDate = new Date(quote.dates.validity)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (validityDate < today) {
      errors.push('Validity date must be in the future')
    }
  }

  return errors
}

export function validateQuoteLine(line: Partial<QuoteLine>): string[] {
  const errors: string[] = []

  if (!line.designation || line.designation.trim() === '') {
    errors.push('Designation is required')
  }

  if (!line.lineType) {
    errors.push('Line type is required')
  }

  if (line.lineType !== 'text') {
    if (!line.quantity || line.quantity.value <= 0) {
      errors.push('Quantity must be greater than 0')
    }

    if (!line.amounts?.unitPrice || line.amounts.unitPrice.amount < 0) {
      errors.push('Unit price cannot be negative')
    }
  }

  if (
    line.amounts?.discount?.percentage &&
    (line.amounts.discount.percentage < 0 || line.amounts.discount.percentage > 100)
  ) {
    errors.push('Discount must be between 0 and 100')
  }

  if (line.taxRate !== undefined && (line.taxRate < 0 || line.taxRate > 100)) {
    errors.push('Tax rate must be between 0 and 100')
  }

  return errors
}

export function canEditQuote(status: string): boolean {
  return ['draft', 'rejected'].includes(status)
}

export function canDeleteQuote(status: string): boolean {
  return ['draft', 'rejected', 'cancelled', 'expired'].includes(status)
}

export function canDuplicateQuote(status: string): boolean {
  return status !== 'cancelled'
}

export function canSendQuote(status: string): boolean {
  return status === 'draft'
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, '')
  // Check if it's between 8 and 15 digits
  return /^\d{8,15}$/.test(cleaned)
}
