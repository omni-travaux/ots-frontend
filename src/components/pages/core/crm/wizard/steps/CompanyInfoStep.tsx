import React from 'react'
import { Button, Card, Form, Image, theme } from 'antd'
import FormStep from '@/components/pages/core/crm/wizard/FormStep'
import { companyInfoFields } from '@/components/pages/core/crm/wizard/formStepConfigs'

/**
 * CompanyInfoStep
 * Displays company basic info fields plus logo uploader.
 */
const CompanyInfoStep: React.FC<{
  logoPreview: string | null
  onLogoChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveLogo: () => void
}> = ({ logoPreview, onLogoChange, onRemoveLogo }) => {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const { token } = theme.useToken()

  const handleTriggerUpload = () => {
    fileInputRef.current?.click()
  }

  return (
    <Card
      bordered
      style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}
      bodyStyle={{ padding: 24 }}
    >
      <FormStep fields={companyInfoFields} />

      <Form.Item label="Company Logo" extra="PNG, JPG or JPEG (max 5MB)" style={{ marginTop: 16 }}>
        {logoPreview ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Image
              src={logoPreview}
              width={80}
              height={80}
              style={{ borderRadius: token.borderRadiusLG, objectFit: 'cover' }}
              preview={false}
            />
            <Button danger type="primary" size="small" onClick={onRemoveLogo}>
              <i className="ri-delete-bin-5-line" style={{ marginRight: 4 }} />
              Remove
            </Button>
          </div>
        ) : (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={onLogoChange}
              style={{ display: 'none' }}
            />
            <Button
              type="default"
              onClick={handleTriggerUpload}
              icon={<i className="ri-upload-2-line" />}
            >
              Upload Logo
            </Button>
          </>
        )}
      </Form.Item>
    </Card>
  )
}

export default CompanyInfoStep
