import type { FormFieldConfig } from './FormStep'
import { isValidPhone } from '../utils/validators'

export const clientBasicFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: 'Nom complet',
    type: 'text',
    placeholder: 'Ex. : Fatima Alaoui',
    required: true,
    colSize: 12,
    rules: [{ required: true, message: 'Le nom complet est obligatoire' }],
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'contact@entreprise.ma',
    required: false,
    colSize: 6,
    rules: [{ type: 'email', message: 'Veuillez saisir une adresse email valide' }],
  },
  {
    name: 'phone',
    label: 'Téléphone',
    type: 'tel',
    placeholder: 'Ex. : +212 6 12 34 56 78',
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
    placeholder: 'Rue, quartier, ville… (facultatif)',
    colSize: 12,
  },
]

export const companyInfoFields: FormFieldConfig[] = [
  {
    name: 'companyName',
    label: 'Nom commercial',
    type: 'text',
    placeholder: 'Ex. : Atlas Bâtiment — nom affiché sur les devis',
    required: true,
    colSize: 12,
  },
  {
    name: 'companyLegalName',
    label: 'Raison sociale',
    type: 'text',
    placeholder: 'Ex. : ATLAS TRAVAUX SARL AU (comme sur le RC)',
    colSize: 12,
  },
  {
    name: 'companyCity',
    label: 'Ville',
    type: 'text',
    placeholder: 'Ex. : Casablanca',
    required: true,
    colSize: 12,
  },
  {
    name: 'companyAddress',
    label: 'Adresse complète',
    type: 'text',
    placeholder: 'N°, rue, quartier, code postal — siège social',
    required: true,
    colSize: 12,
  },
  {
    name: 'ice',
    label: 'ICE',
    type: 'text',
    placeholder: '15 chiffres (sans espaces)',
    required: true,
    maxLength: 15,
    helpText: '15 chiffres',
    colSize: 12,
    rules: [
      { required: true, message: "Veuillez saisir l'ICE" },
      { pattern: /^\d{15}$/, message: "L'ICE doit comporter exactement 15 chiffres" },
    ],
  },
  {
    name: 'rc',
    label: 'RC',
    type: 'text',
    placeholder: 'N° d’immatriculation au registre de commerce',
    colSize: 12,
  },
  {
    name: 'patente',
    label: 'Patente',
    type: 'text',
    placeholder: 'N° de patente (facultatif)',
    colSize: 12,
  },
  {
    name: 'cnss',
    label: 'CNSS',
    type: 'text',
    placeholder: 'Affiliation CNSS employeur (facultatif)',
    colSize: 12,
  },
  {
    name: 'taxId',
    label: 'IF (Identifiant Fiscal)',
    type: 'text',
    placeholder: 'Identifiant fiscal (IF)',
    colSize: 12,
  },
  {
    name: 'bankName',
    label: 'Banque',
    type: 'text',
    placeholder: 'Ex. : Attijariwafa Bank, BMCE Bank…',
    colSize: 12,
  },
  {
    name: 'bankAccount',
    label: 'RIB / IBAN',
    type: 'text',
    placeholder: 'Ex. : MA64 011 … (RIB complet sur le RIB papier)',
    colSize: 12,
  },
  {
    name: 'bankSwift',
    label: 'Code SWIFT/BIC',
    type: 'text',
    placeholder: 'Ex. : BCMAMAMC (8 ou 11 caractères)',
    colSize: 12,
  },
]
