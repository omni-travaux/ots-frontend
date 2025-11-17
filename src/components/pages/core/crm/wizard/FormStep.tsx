import { Col, Form, Input, Row, Select } from 'antd'
import type { FormItemProps, Rule } from 'antd/es/form'

// Field configuration types
export type FieldType = 'text' | 'email' | 'tel' | 'select' | 'file' | 'number' | 'textarea'

export interface SelectOption {
  value: string
  label: string
}

export interface FormFieldConfig {
  name: FormItemProps['name']
  label: string
  type: FieldType
  placeholder?: string
  required?: boolean
  colSize?: number // 12 = full width, 6 = half width, etc.
  maxLength?: number
  helpText?: string
  options?: SelectOption[] // For select fields
  accept?: string // For file inputs
  rules?: Rule[]
  componentProps?: Record<string, unknown>
}

interface FormStepProps {
  title?: string
  description?: string
  fields: FormFieldConfig[]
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
 *   backgroundColor="#f0f7ff"
 * />
 * ```
 */
function FormStep({ title, description, fields }: FormStepProps) {
  const sharedItemProps = {
    labelCol: { span: 24 },
    wrapperCol: { span: 24 },
    labelAlign: 'left' as const,
    colon: false,
  }

  const renderField = (field: FormFieldConfig) => {
    const colSize = field.colSize ?? 12
    const span = Math.max(1, Math.min(24, Math.round((colSize / 12) * 24)))
    const baseMessage = field.type === 'select' ? 'Please select' : 'Please enter'
    const rules: Rule[] | undefined =
      field.rules ??
      (field.required
        ? [{ required: true, message: `${baseMessage} ${field.label.toLowerCase()}` }]
        : undefined)
    const key = Array.isArray(field.name) ? field.name.join('.') : String(field.name)

    return (
      <Col key={key} xs={24} sm={span}>
        <Form.Item
          name={field.name}
          label={field.label}
          extra={field.helpText}
          style={{ marginBottom: 16 }}
          required={field.required}
          rules={rules}
          {...sharedItemProps}
        >
          {field.type === 'select' ? (
            <Select
              placeholder={field.placeholder}
              allowClear={!field.required}
              options={field.options?.map(opt => ({ label: opt.label, value: opt.value }))}
              {...field.componentProps}
            />
          ) : field.type === 'textarea' ? (
            <Input.TextArea
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              {...field.componentProps}
            />
          ) : (
            <Input
              type={field.type === 'file' ? 'text' : field.type}
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              {...field.componentProps}
            />
          )}
        </Form.Item>
      </Col>
    )
  }

  return (
    <>
      {title && <h5 className="mb-3">{title}</h5>}
      {description && <p className="text-muted mb-3">{description}</p>}
      <Row gutter={[16, 16]}>{fields.map(renderField)}</Row>
    </>
  )
}

export default FormStep
