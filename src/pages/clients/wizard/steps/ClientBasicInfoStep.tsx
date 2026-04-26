import React from 'react'
import { Space, Typography, Upload, Avatar, Card, theme } from 'antd'
import { UserOutlined, CameraOutlined } from '@ant-design/icons'
import type { UploadProps } from 'antd'
import FormStep from '../FormStep'
import { clientBasicFields } from '../formStepConfigs'

const { Text, Paragraph } = Typography

interface ClientBasicInfoStepProps {
  imagePreview?: string | null
  onImageChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveImage?: () => void
}

const ClientBasicInfoStep: React.FC<ClientBasicInfoStepProps> = ({
  imagePreview,
  onImageChange,
  onRemoveImage,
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
        onImageChange?.(fakeEvent)
      }
      reader.readAsDataURL(file)
      return false
    },
  }

  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Paragraph type="secondary" style={{ marginBottom: 0 }}>
        Saisissez les coordonnées enregistrées pour ce client. L’étape suivante permet d’ajouter une
        fiche entreprise (ICE, etc.) si besoin.
      </Paragraph>

      {onImageChange && (
        <Card
          size="small"
          style={{
            background: token.colorFillAlter,
            borderColor: token.colorBorderSecondary,
          }}
        >
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Text strong>Photo du contact (optionnel)</Text>
            <Space size="large" align="center">
              <Avatar
                size={80}
                src={imagePreview}
                icon={!imagePreview && <UserOutlined />}
                style={{ border: `2px solid ${token.colorBorderSecondary}` }}
              />
              <Space direction="vertical">
                <Upload {...uploadProps}>
                  <Space>
                    <CameraOutlined />
                    <Text type="secondary" style={{ cursor: 'pointer' }}>
                      {imagePreview ? 'Changer la photo' : 'Télécharger une photo'}
                    </Text>
                  </Space>
                </Upload>
                {imagePreview && onRemoveImage && (
                  <Text
                    type="danger"
                    style={{ cursor: 'pointer', fontSize: '12px' }}
                    onClick={onRemoveImage}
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

      <FormStep fields={clientBasicFields} />
    </Space>
  )
}

export default ClientBasicInfoStep
