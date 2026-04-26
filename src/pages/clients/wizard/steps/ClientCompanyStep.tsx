import React from 'react'
import {
  Space,
  Typography,
  Upload,
  Avatar,
  Card,
  Alert,
  Divider,
  Row,
  Col,
  theme,
  Segmented,
} from 'antd'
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
  const { token } = theme.useToken()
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
      <Card
        size="small"
        style={{
          borderColor: token.colorBorderSecondary,
          background: token.colorFillAlter,
        }}
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <div>
            <Title level={5} style={{ margin: 0 }}>
              Fiche entreprise
            </Title>
            <Text type="secondary" style={{ display: 'block', marginTop: 4 }}>
              Choisissez si ce contact représente une société à facturer (ICE, siège, etc.) ou un
              particulier / contact sans structure.
            </Text>
          </div>
          <Segmented
            block
            size="large"
            value={addCompany ? 'company' : 'individual'}
            onChange={v => onToggleCompany(v === 'company')}
            options={[
              {
                label: 'Particulier — pas de fiche société',
                value: 'individual',
              },
              {
                label: 'Entreprise — ICE, siège, banque…',
                value: 'company',
              },
            ]}
          />
        </Space>
      </Card>

      {addCompany && (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          {onLogoChange && (
            <Card
              size="small"
              style={{
                background: token.colorFillAlter,
                borderColor: token.colorBorderSecondary,
              }}
            >
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Text strong>Logo de l'entreprise (optionnel)</Text>
                <Space size="large" align="center">
                  <Avatar
                    size={80}
                    shape="square"
                    src={logoPreview}
                    icon={!logoPreview && <ShopOutlined />}
                    style={{
                      border: `2px solid ${token.colorBorderSecondary}`,
                      borderRadius: token.borderRadiusLG,
                    }}
                  />
                  <Space direction="vertical">
                    <Upload {...uploadProps}>
                      <Space>
                        <CameraOutlined />
                        <Text type="secondary" style={{ cursor: 'pointer' }}>
                          {logoPreview ? 'Changer le logo' : 'Télécharger un logo'}
                        </Text>
                      </Space>
                    </Upload>
                    {logoPreview && onRemoveLogo && (
                      <Text
                        type="danger"
                        style={{ cursor: 'pointer', fontSize: '12px' }}
                        onClick={onRemoveLogo}
                      >
                        Supprimer
                      </Text>
                    )}
                  </Space>
                </Space>
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  Taille maximale : 5 Mo. Formats acceptés : JPG, PNG, GIF
                </Text>
              </Space>
            </Card>
          )}

          <div>
            <Divider orientation="left">
              <Space>
                <BankOutlined />
                <Text strong>Informations générales</Text>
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

          <div>
            <Divider orientation="left">
              <Space>
                <SafetyCertificateOutlined />
                <Text strong>Identifiants fiscaux & légaux</Text>
              </Space>
            </Divider>
            <Alert
              message="Obligatoire : ICE (15 chiffres)"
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

          <div>
            <Divider orientation="left">
              <Space>
                <DollarOutlined />
                <Text strong>Informations bancaires (optionnel)</Text>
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
          message="Vous pourrez ajouter une fiche entreprise plus tard depuis la fiche client."
          type="info"
          showIcon
          icon={<InfoCircleOutlined />}
        />
      )}
    </Space>
  )
}

export default ClientCompanyStep
