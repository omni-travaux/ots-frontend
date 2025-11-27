import type { FormFieldConfig } from './FormStep'
import { isValidPhone } from '../utils/validators'

export const clientBasicFields: FormFieldConfig[] = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text',
    placeholder: 'John Doe',
    required: true,
    colSize: 12,
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    placeholder: 'john@example.com',
    required: true,
    colSize: 6,
    rules: [
      { required: true, message: 'Please enter an email address' },
      { type: 'email', message: 'Please enter a valid email address' },
    ],
  },
  {
    name: 'phone',
    label: 'Phone',
    type: 'tel',
    placeholder: '+212 600 000 000',
    required: true,
    colSize: 6,
    rules: [
      { required: true, message: 'Please enter a phone number' },
      {
        validator: (_rule, value: string) => {
          if (!value || isValidPhone(value)) {
            return Promise.resolve()
          }
          return Promise.reject(new Error('Please enter a valid phone number (10-11 digits)'))
        },
      },
    ],
  },
  {
    name: 'personalAddress',
    label: 'Address',
    type: 'text',
    placeholder: 'Optional personal address',
    colSize: 12,
  },
  {
    name: 'source',
    label: 'How did you find them?',
    type: 'select',
    required: true,
    colSize: 12,
    options: [
      { value: 'website', label: 'Website' },
      { value: 'linkedin', label: 'LinkedIn' },
      { value: 'referral', label: 'Referral' },
      { value: 'event', label: 'Event' },
      { value: 'other', label: 'Other' },
    ],
  },
]

// Step 2: Company Information (Optional - required fields when enabled)
export const companyInfoFields: FormFieldConfig[] = [
  {
    name: 'companyName',
    label: 'Commercial Name',
    type: 'text',
    placeholder: 'Acme Corporation',
    required: true,
    colSize: 12,
  },
  {
    name: 'companyLegalName',
    label: 'Legal Name',
    type: 'text',
    placeholder: 'Acme Corporation SARL',
    colSize: 12,
  },
  {
    name: 'companyCity',
    label: 'City',
    type: 'text',
    placeholder: 'Casablanca',
    required: true,
    colSize: 12,
  },
  {
    name: 'companyAddress',
    label: 'Complete Address',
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
    helpText: '15 digits',
    colSize: 12,
    rules: [
      { required: true, message: 'Please enter ICE' },
      { pattern: /^\d{15}$/, message: 'ICE must be exactly 15 digits' },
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
    label: 'Patente (Tax License)',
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
    label: 'Bank Name',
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
    label: 'SWIFT/BIC Code',
    type: 'text',
    placeholder: 'BCMAMAMC',
    colSize: 12,
  },
]
