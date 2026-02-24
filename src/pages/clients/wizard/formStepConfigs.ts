import type { FormFieldConfig } from './FormStep'
import { isValidPhone } from '../utils/validators'

export const clientBasicFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: 'Nom complet',
    type: 'text',
    placeholder: 'Jean Dupont',
    required: true,
    colSize: 12,
    rules: [{ required: true, message: 'Le nom complet est obligatoire' }],
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'jean@exemple.com',
    required: false,
    colSize: 6,
    rules: [{ type: 'email', message: 'Veuillez saisir une adresse email valide' }],
  },
  {
    name: 'phone',
    label: 'Téléphone',
    type: 'tel',
    placeholder: '+212 600 000 000',
    required: false,
    colSize: 6,
    rules: [
      {
        validator: (_rule, value: string) => {
          if (!value || isValidPhone(value)) {
            return Promise.resolve()
          }
          return Promise.reject(new Error('Numéro de téléphone invalide (10-11 chiffres)'))
        },
      },
    ],
  },
  {
    name: 'personalAddress',
    label: 'Adresse personnelle',
    type: 'text',
    placeholder: 'Adresse personnelle (optionnel)',
    colSize: 12,
  },
  {
    name: 'source',
    label: 'Comment avez-vous connu ce client ?',
    type: 'select',
    required: true,
    colSize: 12,
    options: [
      { value: 'website', label: 'Site web' },
      { value: 'linkedin', label: 'LinkedIn' },
      { value: 'referral', label: 'Recommandation' },
      { value: 'event', label: 'Événement' },
      { value: 'other', label: 'Autre' },
    ],
  },
]

export const companyInfoFields: FormFieldConfig[] = [
  {
    name: 'companyName',
    label: 'Nom commercial',
    type: 'text',
    placeholder: 'Acme Corporation',
    required: true,
    colSize: 12,
  },
  {
    name: 'companyLegalName',
    label: 'Raison sociale',
    type: 'text',
    placeholder: 'Acme Corporation SARL',
    colSize: 12,
  },
  {
    name: 'companyCity',
    label: 'Ville',
    type: 'text',
    placeholder: 'Casablanca',
    required: true,
    colSize: 12,
  },
  {
    name: 'companyAddress',
    label: 'Adresse complète',
    type: 'text',
    placeholder: '123 Bd Mohammed V',
    required: true,
    colSize: 12,
  },
  {
    name: 'ice',
    label: 'ICE',
    type: 'text',
    placeholder: '000000000000000',
    required: true,
    maxLength: 15,
    helpText: '15 chiffres',
    colSize: 12,
    rules: [
      { required: true, message: 'Veuillez saisir l\'ICE' },
      { pattern: /^\d{15}$/, message: 'L\'ICE doit comporter exactement 15 chiffres' },
    ],
  },
  {
    name: 'rc',
    label: 'RC',
    type: 'text',
    placeholder: '12345',
    colSize: 12,
  },
  {
    name: 'patente',
    label: 'Patente',
    type: 'text',
    placeholder: '12345678',
    colSize: 12,
  },
  {
    name: 'cnss',
    label: 'CNSS',
    type: 'text',
    placeholder: '1234567',
    colSize: 12,
  },
  {
    name: 'taxId',
    label: 'IF (Identifiant Fiscal)',
    type: 'text',
    placeholder: '12345678',
    colSize: 12,
  },
  {
    name: 'bankName',
    label: 'Banque',
    type: 'text',
    placeholder: 'Attijariwafa Bank',
    colSize: 12,
  },
  {
    name: 'bankAccount',
    label: 'RIB / IBAN',
    type: 'text',
    placeholder: 'MA64011519000001205000534921',
    colSize: 12,
  },
  {
    name: 'bankSwift',
    label: 'Code SWIFT/BIC',
    type: 'text',
    placeholder: 'BCMAMAMC',
    colSize: 12,
  },
]
