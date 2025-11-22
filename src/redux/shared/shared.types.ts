import type { ProductUnit } from '@redux/features/product'

export interface Money {
  amount: number
  currency: string
}

export interface Quantity {
  value: number
  unit: ProductUnit | string
}

export interface Discount {
  percentage: number
  amount: Money
}

export interface TaxRate {
  rate: number
  label: string
}

export interface Address {
  ligne1: string
  ligne2?: string
  ville: string
  code_postal?: string
  pays: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface BankingInfo {
  bank_name: string
  bank_agency?: string
  rib?: string
  iban: string
  swift_bic: string
}

export interface LegalIdentifiers {
  ice: string
  rc?: string
  if?: string
  tp?: string
  cnss?: string
}

export const moneyHelpers = {
  create: (amount: number, currency = 'MAD'): Money => ({ amount, currency }),

  add: (a: Money, b: Money): Money => {
    if (a.currency !== b.currency) {
      throw new Error(`Cannot add different currencies: ${a.currency} and ${b.currency}`)
    }
    return { amount: a.amount + b.amount, currency: a.currency }
  },

  subtract: (a: Money, b: Money): Money => {
    if (a.currency !== b.currency) {
      throw new Error(`Cannot subtract different currencies: ${a.currency} and ${b.currency}`)
    }
    return { amount: a.amount - b.amount, currency: a.currency }
  },

  multiply: (money: Money, factor: number): Money => ({
    amount: money.amount * factor,
    currency: money.currency,
  }),

  format: (money: Money, locale = 'fr-MA'): string => {
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: money.currency,
    })
    return formatter.format(money.amount)
  },
}

export const quantityHelpers = {
  create: (value: number, unit: ProductUnit | string): Quantity => ({ value, unit }),

  getUnitLabel: (quantity: Quantity): string => {
    return typeof quantity.unit === 'string' ? quantity.unit : quantity.unit.label
  },

  format: (quantity: Quantity): string => {
    const unitLabel = typeof quantity.unit === 'string' ? quantity.unit : quantity.unit.code
    return `${quantity.value} ${unitLabel}`
  },
}
