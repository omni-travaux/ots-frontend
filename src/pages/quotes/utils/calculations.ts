import type { QuoteLine, QuoteTotals } from '@redux/features/quote'
import type { Money } from '@redux/shared'

export function calculateLineAmounts(
  unitPrice: number,
  quantity: number,
  discountPercent: number,
  taxRate: number,
  currency = 'MAD'
) {
  const subtotal = unitPrice * quantity
  const discountAmount = (subtotal * discountPercent) / 100
  const priceAfterDiscount = subtotal - discountAmount
  const taxAmount = (priceAfterDiscount * taxRate) / 100
  const total = priceAfterDiscount + taxAmount

  return {
    unitPrice: { amount: unitPrice, currency },
    discount: {
      percentage: discountPercent,
      amount: { amount: discountAmount, currency },
    },
    priceAfterDiscount: { amount: priceAfterDiscount, currency },
    subtotal: { amount: subtotal, currency },
    tax: { amount: taxAmount, currency },
    total: { amount: total, currency },
  }
}

export function calculateQuoteTotals(lines: QuoteLine[], currency = 'MAD'): QuoteTotals {
  const subtotal = lines.reduce((sum, line) => sum + line.amounts.subtotal.amount, 0)

  const discount = lines.reduce((sum, line) => sum + (line.amounts.discount.amount?.amount || 0), 0)

  const subtotalAfterDiscount = subtotal - discount

  const tax = lines.reduce((sum, line) => sum + line.amounts.tax.amount, 0)

  const total = lines.reduce((sum, line) => sum + line.amounts.total.amount, 0)

  return {
    subtotal: { amount: subtotal, currency },
    discount: { amount: discount, currency },
    subtotalAfterDiscount: { amount: subtotalAfterDiscount, currency },
    tax: { amount: tax, currency },
    total: { amount: total, currency },
  }
}

export function calculateTax(amount: number, taxRate: number): number {
  return (amount * taxRate) / 100
}

export function calculateDiscount(amount: number, discountPercent: number): number {
  return (amount * discountPercent) / 100
}

export function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error('Cannot add money with different currencies')
  }
  return {
    amount: a.amount + b.amount,
    currency: a.currency,
  }
}

export function subtractMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) {
    throw new Error('Cannot subtract money with different currencies')
  }
  return {
    amount: a.amount - b.amount,
    currency: a.currency,
  }
}
