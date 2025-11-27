import type { Client } from '@redux/features/client'

export function isValidEmail(email: string): boolean {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return pattern.test(email)
}

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '')
  return cleaned.length === 10 || cleaned.length === 11 // 10 for local, 11 for international
}

export function isValidPostalCode(code: string): boolean {
  const pattern = /^\d{5}$/
  return pattern.test(code)
}

export function validateClientData(data: Partial<Client>): {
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

  if (data.contact?.phone && !isValidPhone(data.contact?.phone)) {
    errors.push("Le numéro de téléphone n'est pas valide")
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export function isCompleteClient(client: Client): boolean {
  return !!(
    client.name &&
    client.email &&
    client.contact?.phone &&
    (client.company?.name ?? client.contact.personalAddress)
  )
}
