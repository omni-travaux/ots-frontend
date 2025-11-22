/**
 * Validation utilities for Client module
 */

import type { Contact } from '@redux/features/client'

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email)
}

/**
 * Validate phone format (French)
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length === 10 || cleaned.length === 11 // 10 for local, 11 for international
}

/**
 * Validate postal code (French)
 */
export function isValidPostalCode(code: string): boolean {
  const pattern = /^\d{5}$/
  return pattern.test(code)
}

/**
 * Check if contact can be deleted
 */
export function canDeleteContact(_contact: Contact): boolean {
  // Add business logic: check if contact is used in quotes, invoices, etc.
  // For now, any contact can be deleted
  return true
}

/**
 * Check if contact can be edited
 */
export function canEditContact(_contact: Contact): boolean {
  // Add business logic if needed
  return true
}

/**
 * Validate contact form data
 */
export function validateContactData(data: Partial<Contact>): {
  valid: boolean
  errors: string[]
} {
  const errors: string[] = []

  if (!data.name || data.name.trim() === '') {
    errors.push('Le nom est requis')
  }

  if (data.email && !isValidEmail(data.email)) {
    errors.push("L'email n'est pas valide")
  }

  if (data.phone && !isValidPhone(data.phone)) {
    errors.push("Le numéro de téléphone n'est pas valide")
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

/**
 * Check if contact has complete information
 */
export function isCompleteContact(contact: Contact): boolean {
  return !!(
    contact.name &&
    contact.email &&
    contact.phone &&
    (contact.company?.name ?? contact.personal_address)
  )
}
