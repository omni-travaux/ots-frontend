import type { CompanySettings, UpdateSettingsInput } from '@/redux/features/settings'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const defaultSettings: CompanySettings = {
  info: {
    nom_entreprise: 'BTP Construction Pro',
    forme_juridique: 'SARL',
    capital_social: '50000',
    logo_url: '',
  },

  contact: {
    telephone: '+212 5 22 XX XX XX',
    telephone_mobile: '+212 6 XX XX XX XX',
    fax: '',
    email: 'contact@btppro.ma',
    site_web: 'www.btppro.ma',
  },

  address: {
    ligne1: '123 Avenue du Bâtiment',
    ligne2: 'Zone Industrielle Nord',
    ville: 'Casablanca',
    code_postal: '20000',
    pays: 'Maroc',
  },

  legal: {
    ice: '000000000000000',
    rc: 'RC 12345',
    if: 'IF 12345678',
    tp: '12345678',
    cnss: 'CNSS 1234567',
  },

  banking: {
    bank_name: 'Attijariwafa Bank',
    bank_agency: 'Agence Maarif',
    rib: '230 000 0000000000000 00 00',
    iban: 'MA00 0000 0000 0000 0000 0000',
    swift_bic: 'BCMAMAMC',
  },

  tax: {
    tva_par_defaut: '20.00',
    devise: 'MAD',
    devise_symbole: 'DH',
  },

  payment: {
    conditions_paiement: 'Paiement à 30 jours',
    modalites_paiement: 'Virement bancaire, Chèque, Espèces',
  },

  documents: {
    prefixe_devis: 'DEV',
    prefixe_facture: 'FACT',
    prefixe_avoir: 'AV',
    numero_devis_suivant: '1001',
    numero_facture_suivant: '2001',
    validite_devis_jours: '30',
    delai_execution_defaut: '15',
    mention_legale: 'Entreprise agréée pour travaux BTP - Assurance décennale',
    conditions_generales: `1. Devis valable 30 jours
2. Acompte de 30% à la commande
3. Solde à la livraison
4. Retard de paiement : pénalités de 10%`,
    notes_pied_page: 'Merci de votre confiance',
  },

  display: {
    afficher_logo: true,
    afficher_tva: true,
    afficher_remise: true,
    format_date: 'DD/MM/YYYY',
    langue_defaut: 'fr',
  },
}

let settingsStore: CompanySettings = { ...defaultSettings }

export const settingsApi = {
  async fetchSettings(): Promise<CompanySettings> {
    await wait(300)
    return JSON.parse(JSON.stringify(settingsStore)) as CompanySettings
  },

  async updateSettings(input: UpdateSettingsInput): Promise<CompanySettings> {
    await wait(500)
    settingsStore = { ...settingsStore, ...input }
    return JSON.parse(JSON.stringify(settingsStore)) as CompanySettings
  },
}
