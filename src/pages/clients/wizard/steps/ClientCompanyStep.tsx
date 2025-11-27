import React from 'react'
import { Space, Switch, Typography, Upload, Avatar, Card, Alert, Divider, Row, Col } from 'antd'
import {
  InfoCircleOutlined,
  BankOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  ShopOutlined,
  CameraOutlined,
} from '@ant-design/icons'
import type { UploadProps } from 'antd'
import FormStep from '../FormStep'
import { companyInfoFields } from '../formStepConfigs'

const { Text, Title } = Typography

interface ClientCompanyStepProps {
  addCompany: boolean
  onToggleCompany: (checked: boolean) => void
  logoPreview?: string | null
  onLogoChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveLogo?: () => void
}

const ClientCompanyStep: React.FC<ClientCompanyStepProps> = ({
  addCompany,
  onToggleCompany,
  logoPreview,
  onLogoChange,
  onRemoveLogo,
}) => {
  const uploadProps: UploadProps = {
    name: 'file',
    accept: 'image/*',
    showUploadList: false,
    beforeUpload: file => {
      const isImage = file.type.startsWith('image/')
      const isLt5M = file.size / 1024 / 1024 < 5

      if (!isImage) {
        return false
      }
      if (!isLt5M) {
        return false
      }

      const reader = new FileReader()
      reader.onload = _e => {
        const fakeEvent = {
          target: {
            files: [file],
          },
        } as unknown as React.ChangeEvent<HTMLInputElement>
        onLogoChange?.(fakeEvent)
      }
      reader.readAsDataURL(file)
      return false
    },
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Card size="small">
        <Space direction="horizontal" style={{ width: '100%', justifyContent: 'space-between' }}>
          <Space direction="vertical" size={0}>
            <Title level={5} style={{ margin: 0 }}>
              Add Company Information
            </Title>
            <Text type="secondary">Link this contact to a company (optional)</Text>
          </Space>
          <Switch checked={addCompany} onChange={onToggleCompany} />
        </Space>
      </Card>

      {addCompany && (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {/* Company Logo Section */}
          {onLogoChange && (
            <Card size="small" style={{ background: '#fafafa' }}>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Text strong>Company Logo (Optional)</Text>
                <Space size="large" align="center">
                  <Avatar
                    size={80}
                    shape="square"
                    src={logoPreview}
                    icon={!logoPreview && <ShopOutlined />}
                    style={{ border: '2px solid #d9d9d9', borderRadius: '8px' }}
                  />
                  <Space direction="vertical">
                    <Upload {...uploadProps}>
                      <Space>
                        <CameraOutlined />
                        <Text type="secondary" style={{ cursor: 'pointer' }}>
                          {logoPreview ? 'Change Logo' : 'Upload Logo'}
                        </Text>
                      </Space>
                    </Upload>
                    {logoPreview && onRemoveLogo && (
                      <Text
                        type="danger"
                        style={{ cursor: 'pointer', fontSize: '12px' }}
                        onClick={onRemoveLogo}
                      >
                        Remove
                      </Text>
                    )}
                  </Space>
                </Space>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Maximum file size: 5MB. Supported formats: JPG, PNG, GIF
                </Text>
              </Space>
            </Card>
          )}

          {/* Basic Company Information */}
          <div>
            <Divider orientation="left">
              <Space>
                <BankOutlined />
                <Text strong>Basic Company Information</Text>
              </Space>
            </Divider>
            <Row gutter={[16, 16]}>
              {companyInfoFields.slice(0, 4).map(field => (
                <Col xs={24} sm={24} md={field.colSize ?? 12} key={field.name}>
                  <FormStep fields={[field]} />
                </Col>
              ))}
            </Row>
          </div>

          {/* Tax & Legal Information */}
          <div>
            <Divider orientation="left">
              <Space>
                <SafetyCertificateOutlined />
                <Text strong>Tax & Legal Identifiers</Text>
              </Space>
            </Divider>
            <Alert
              message="Required: ICE (15 digits)"
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            <Row gutter={[16, 16]}>
              {companyInfoFields.slice(4, 9).map(field => (
                <Col xs={24} sm={24} md={field.colSize ?? 12} key={field.name}>
                  <FormStep fields={[field]} />
                </Col>
              ))}
            </Row>
          </div>

          {/* Banking Information */}
          <div>
            <Divider orientation="left">
              <Space>
                <DollarOutlined />
                <Text strong>Banking Information (Optional)</Text>
              </Space>
            </Divider>
            <Row gutter={[16, 16]}>
              {companyInfoFields.slice(9).map(field => (
                <Col xs={24} sm={24} md={field.colSize ?? 12} key={field.name}>
                  <FormStep fields={[field]} />
                </Col>
              ))}
            </Row>
          </div>
        </Space>
      )}

      {!addCompany && (
        <Alert
          message="Company information is optional. Toggle the switch above to add company details."
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
        />
      )}
    </Space>
  )
}

export default ClientCompanyStep
