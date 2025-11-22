import type { Address, BankingInfo, LegalIdentifiers } from '@redux/shared'

export interface CompanyInfo {
  nom_entreprise: string
  forme_juridique: string
  capital_social: string
  logo_url: string
}

export interface CompanyContact {
  telephone: string
  telephone_mobile: string
  fax: string
  email: string
  site_web: string
}

export interface DocumentSettings {
  // Prefixes
  prefixe_devis: string
  prefixe_facture: string
  prefixe_avoir: string

  // Next numbers
  numero_devis_suivant: string
  numero_facture_suivant: string

  // Validity & Terms
  validite_devis_jours: string
  delai_execution_defaut: string

  // Legal text
  mention_legale: string
  conditions_generales: string
  notes_pied_page: string
}

export interface PaymentSettings {
  conditions_paiement: string
  modalites_paiement: string
}

export interface TaxSettings {
  tva_par_defaut: string
  devise: string // 'MAD', 'EUR', 'USD'
  devise_symbole: string // 'DH', '€', '$'
}

export interface DisplaySettings {
  afficher_logo: boolean
  afficher_tva: boolean
  afficher_remise: boolean
  format_date: string // 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'
  langue_defaut: string // 'fr', 'ar', 'en'
}

// Main type - structured with nested objects for better organization and scalability
export interface CompanySettings {
  // Company Information
  info: CompanyInfo

  // Contact Information
  contact: CompanyContact

  // Address (using shared Address type)
  address: Address

  // Legal Identifiers (using shared LegalIdentifiers type)
  legal: LegalIdentifiers

  // Banking Information (using shared BankingInfo type)
  banking: BankingInfo

  // Tax & Currency Settings
  tax: TaxSettings

  // Payment Settings
  payment: PaymentSettings

  // Document Configuration
  documents: DocumentSettings

  // Display Options
  display: DisplaySettings
}

// Flat structure for backward compatibility if needed
export interface CompanySettingsFlat {
  // Company Information
  nom_entreprise: string
  forme_juridique: string
  capital_social: string
  adresse_ligne1: string
  adresse_ligne2: string
  code_postal: string
  ville: string
  pays: string

  // Contact
  telephone: string
  telephone_mobile: string
  fax: string
  email: string
  site_web: string

  // Legal Identifiers (Morocco)
  ice: string
  rc: string
  if_taxe: string
  tp: string
  cnss: string

  // Banking
  banque_nom: string
  banque_agence: string
  rib: string
  iban: string
  swift_bic: string

  // Quote/Invoice Settings
  tva_par_defaut: string
  devise: string
  devise_symbole: string

  // Quote Configuration
  validite_devis_jours: string
  conditions_paiement: string
  modalites_paiement: string
  delai_execution_defaut: string

  // Terms & Conditions
  mention_legale: string
  conditions_generales: string
  notes_pied_page: string

  // Document Numbering
  prefixe_devis: string
  prefixe_facture: string
  prefixe_avoir: string
  numero_devis_suivant: string
  numero_facture_suivant: string

  // Display Options
  afficher_logo: boolean
  afficher_tva: boolean
  afficher_remise: boolean
  format_date: string
  langue_defaut: string

  // Logo
  logo_url: string
}

export type UpdateSettingsInput = Partial<CompanySettings>
