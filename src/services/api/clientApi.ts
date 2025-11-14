import type {
  Company,
  CompanyClientResult,
  CreateCompanyClientPayload,
  CreateContactInput,
  Contact,
  UpdateContactInput,
} from '@/redux/slices/clientTypes'

const wait = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms))

let contactIdCounter = Date.now()

const generateId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `temp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

const stampContact = (contact: Omit<Contact, 'created_at' | 'updated_at'>): Contact => {
  const nowIso = new Date().toISOString()
  return {
    ...contact,
    created_at: nowIso,
    updated_at: nowIso,
  }
}

export const clientApi = {
  async createContact(input: CreateContactInput): Promise<Contact> {
    await wait()
    contactIdCounter += 1
    return stampContact({
      id: contactIdCounter,
      name: input.name,
      email: input.email,
      phone: input.phone,
      source: input.source,
      role: input.role,
      personal_address: input.personal_address,
      image_url: input.image_url,
      company: undefined,
    })
  },

  async updateContact(existing: Contact, updates: UpdateContactInput): Promise<Contact> {
    await wait()
    const hasCompanyUpdate = Object.prototype.hasOwnProperty.call(updates, 'company')
    const nextCompany = hasCompanyUpdate ? (updates.company ?? undefined) : existing.company

    return {
      ...existing,
      ...updates,
      company: nextCompany,
      updated_at: new Date().toISOString(),
    }
  },

  async createCompanyClient(payload: CreateCompanyClientPayload): Promise<CompanyClientResult> {
    await wait(450)
    const nowIso = new Date().toISOString()
    const company: Company = {
      id: generateId(),
      ...payload.company,
      created_at: nowIso,
      updated_at: nowIso,
    }

    let createdContact: Contact | undefined

    if (payload.newContact) {
      contactIdCounter += 1
      createdContact = stampContact({
        id: contactIdCounter,
        name: payload.newContact.name,
        email: payload.newContact.email,
        phone: payload.newContact.phone,
        source: payload.newContact.source,
        role: payload.newContact.role,
        personal_address: payload.newContact.personal_address,
        image_url: payload.newContact.image_url,
        company,
      })
    }

    return {
      company,
      createdContact,
      linkedContactIds: payload.existingContactIds,
    }
  },
}

export type ClientApi = typeof clientApi
