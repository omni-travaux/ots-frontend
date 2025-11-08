import React from 'react'
import { Col, Form, Row } from 'react-bootstrap'

// Field configuration types
export type FieldType = 'text' | 'email' | 'tel' | 'select' | 'file'

export interface SelectOption {
  value: string
  label: string
}

export interface FormFieldConfig {
  name: string
  label: string
  type: FieldType
  placeholder?: string
  required?: boolean
  colSize?: number // 12 = full width, 6 = half width, etc.
  maxLength?: number
  helpText?: string
  options?: SelectOption[] // For select fields
  accept?: string // For file inputs
  // Custom render for complex fields (file upload, etc.)
  customRender?: (props: {
    value: string
    onChange: (value: string) => void
    onRemove?: () => void
  }) => React.ReactNode
}

interface FormStepProps<T extends Record<string, string>> {
  title?: string
  description?: string
  fields: FormFieldConfig[]
  formData: T
  onFieldChange: (fieldName: keyof T, value: string) => void
  backgroundColor?: string
  borderColor?: string
}

/**
 * Reusable form step component that renders fields based on configuration
 *
 * @example
 * ```tsx
 * <FormStep
 *   title="Company Information"
 *   fields={[
 *     { name: 'companyName', label: 'Company Name', type: 'text', required: true, colSize: 6 },
 *     { name: 'city', label: 'City', type: 'text', required: true, colSize: 6 }
 *   ]}
 *   formData={formData}
 *   onFieldChange={updateField}
 *   backgroundColor="#f0f7ff"
 * />
 * ```
 */
function FormStep<T extends Record<string, string>>({
  title,
  description,
  fields,
  formData,
  onFieldChange,
}: FormStepProps<T>) {
  const renderField = (field: FormFieldConfig) => {
    const colSize = field.colSize ?? 12
    const fieldValue = (formData[field.name as keyof T] as string) ?? ''

    // Use custom render if provided
    if (field.customRender) {
      return (
        <Col key={field.name} xs={12} md={colSize}>
          <Form.Group>
            <Form.Label>
              {field.label} {field.required && '*'}
            </Form.Label>
            {field.customRender({
              value: fieldValue,
              onChange: value => onFieldChange(field.name as keyof T, value),
            })}
            {field.helpText && <Form.Text className="text-muted">{field.helpText}</Form.Text>}
          </Form.Group>
        </Col>
      )
    }

    // Standard field rendering
    return (
      <Col key={field.name} xs={12} md={colSize}>
        <Form.Group>
          <Form.Label>
            {field.label} {field.required && '*'}
          </Form.Label>

          {field.type === 'select' ? (
            <Form.Select
              value={fieldValue}
              onChange={e => onFieldChange(field.name as keyof T, e.target.value)}
              required={field.required}
            >
              {field.options?.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Form.Select>
          ) : (
            <Form.Control
              type={field.type}
              placeholder={field.placeholder}
              value={fieldValue}
              onChange={e => onFieldChange(field.name as keyof T, e.target.value)}
              required={field.required}
              maxLength={field.maxLength}
              accept={field.accept}
            />
          )}

          {field.helpText && <Form.Text className="text-muted">{field.helpText}</Form.Text>}
        </Form.Group>
      </Col>
    )
  }

  return (
    <>
      {title && <h5 className="mb-3">{title}</h5>}
      {description && <p className="text-muted mb-3">{description}</p>}
      <Row className="g-3">{fields.map(renderField)}</Row>
    </>
  )
}

export default FormStep
