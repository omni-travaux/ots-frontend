import React from 'react'
import type { ClientFormData } from '@/components/pages/core/crm/wizard/contactTypes'
import { Card, Col, Form, Image, Row } from 'react-bootstrap'
import { Button } from 'antd'

/**
 * CompanyInfoStep
 * Displays company basic info fields plus logo uploader.
 */
const CompanyInfoStep: React.FC<{
  formData: ClientFormData
  updateField: (field: keyof ClientFormData, value: string) => void
  logoPreview: string | null
  onLogoChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveLogo: () => void
}> = ({ formData, updateField, logoPreview, onLogoChange, onRemoveLogo }) => {
  return (
    <Card className="custom-card">
      <Card.Body>
        <Row className="g-3">
          <Col md={6}>
            <Form.Group>
              <Form.Label>Commercial Name *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Acme Corporation"
                value={formData.companyName}
                onChange={e => updateField('companyName', e.target.value)}
                required
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group>
              <Form.Label>Legal Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Acme Corporation SARL"
                value={formData.companyLegalName}
                onChange={e => updateField('companyLegalName', e.target.value)}
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group>
              <Form.Label>City *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Casablanca"
                value={formData.companyCity}
                onChange={e => updateField('companyCity', e.target.value)}
                required
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group>
              <Form.Label>Complete Address *</Form.Label>
              <Form.Control
                type="text"
                placeholder="123 Bd Mohammed V"
                value={formData.companyAddress}
                onChange={e => updateField('companyAddress', e.target.value)}
                required
              />
            </Form.Group>
          </Col>

          <Col md={12}>
            <Form.Group>
              <Form.Label>Company Logo</Form.Label>
              {logoPreview ? (
                <div className="d-flex align-items-center gap-3">
                  <Image
                    src={logoPreview}
                    rounded
                    style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                  />
                  <Button type="primary" danger size="small" onClick={onRemoveLogo}>
                    <i className="ri-delete-bin-5-line me-1" />
                    Remove
                  </Button>
                </div>
              ) : (
                <div>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={onLogoChange}
                    id="companyLogoUpload"
                    style={{ display: 'none' }}
                  />
                  <Button
                    type="default"
                    onClick={() => document?.getElementById('companyLogoUpload')?.click()}
                  >
                    <i className="ri-upload-2-line me-1" />
                    Upload Logo
                  </Button>
                  <Form.Text className="d-block mt-1 text-muted">
                    PNG, JPG or JPEG (max 5MB)
                  </Form.Text>
                </div>
              )}
            </Form.Group>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  )
}

export default CompanyInfoStep
