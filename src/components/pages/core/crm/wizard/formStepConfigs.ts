import type { FormFieldConfig } from './FormStep'

/**
 * Field configurations for Company Information step
 */
export const companyInfoFields: FormFieldConfig[] = [
  {
    name: 'companyName',
    label: 'Commercial Name',
    type: 'text',
    placeholder: 'Acme Corporation',
    required: true,
    colSize: 6,
  },
  {
    name: 'companyLegalName',
    label: 'Legal Name',
    type: 'text',
    placeholder: 'Acme Corporation SARL',
    colSize: 6,
  },
  {
    name: 'companyCity',
    label: 'City',
    type: 'text',
    placeholder: 'Casablanca',
    required: true,
    colSize: 6,
  },
  {
    name: 'companyAddress',
    label: 'Complete Address',
    type: 'text',
    placeholder: '123 Bd Mohammed V',
    required: true,
    colSize: 6,
  },
]

/**
 * Field configurations for Tax & Legal step
 */
export const companyTaxFields: FormFieldConfig[] = [
  {
    name: 'ice',
    label: 'ICE',
    type: 'text',
    placeholder: '000000000000000',
    required: true,
    maxLength: 15,
    helpText: '15 digits',
    colSize: 6,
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
    colSize: 6,
  },
  {
    name: 'patente',
    label: 'Patente (Tax License)',
    type: 'text',
    placeholder: '12345678',
    colSize: 6,
  },
  {
    name: 'cnss',
    label: 'CNSS',
    type: 'text',
    placeholder: '1234567',
    colSize: 6,
  },
  {
    name: 'taxId',
    label: 'IF (Identifiant Fiscal)',
    type: 'text',
    placeholder: '12345678',
    colSize: 6,
  },
]

/**
 * Field configurations for Banking step
 */
export const companyBankingFields: FormFieldConfig[] = [
  {
    name: 'bankName',
    label: 'Bank Name',
    type: 'text',
    placeholder: 'Attijariwafa Bank',
    colSize: 6,
  },
  {
    name: 'bankAccount',
    label: 'RIB / IBAN',
    type: 'text',
    placeholder: 'MA64011519000001205000534921',
    colSize: 6,
  },
  {
    name: 'bankSwift',
    label: 'SWIFT/BIC Code',
    type: 'text',
    placeholder: 'BCMAMAMC',
    colSize: 6,
  },
]

/**
 * Field configurations for Individual Contact step
 */
export const individualContactFields: FormFieldConfig[] = [
  {
    name: 'contactName',
    label: 'Full Name',
    type: 'text',
    placeholder: 'John Doe',
    required: true,
    colSize: 12,
  },
  {
    name: 'contactEmail',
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
    name: 'contactPhone',
    label: 'Phone',
    type: 'tel',
    placeholder: '+212 600 000 000',
    required: true,
    colSize: 6,
  },
  {
    name: 'contactRole',
    label: 'Role / Position',
    type: 'text',
    placeholder: 'Developer, Designer',
    colSize: 12,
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

/**
 * Field configurations for Company Contact step (without search/select functionality)
 */
export const companyContactFields: FormFieldConfig[] = [
  {
    name: 'contactName',
    label: 'Full Name',
    type: 'text',
    placeholder: 'John Doe',
    required: true,
    colSize: 12,
  },
  {
    name: 'contactEmail',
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
    name: 'contactPhone',
    label: 'Phone',
    type: 'tel',
    placeholder: '+212 600 000 000',
    required: true,
    colSize: 6,
  },
  {
    name: 'contactRole',
    label: 'Role / Position',
    type: 'text',
    placeholder: 'CEO, Project Manager',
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
