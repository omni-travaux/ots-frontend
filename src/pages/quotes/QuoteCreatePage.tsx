import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Space } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { QuoteForm } from './components'
import { useAppDispatch } from '@redux/store.tsx'
import { message } from 'antd'
import { createQuote, fetchQuotes } from '@redux/features/quote'
import type { Quote } from '@redux/features/quote'

const DevisCreatePage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const handleSave = async (values: Partial<Quote>) => {
    try {
      await dispatch(createQuote(values)).unwrap()
      message.success('Devis créé avec succès')
      await dispatch(fetchQuotes({ filters: {}, page: 1, limit: 20 }))
      void navigate('/devis')
    } catch {
      message.error('Erreur lors de la création du devis')
    }
  }

  const handleCancel = () => {
    void navigate('/devis')
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={
          <Space>
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleCancel}>
              Retour à la liste
            </Button>
            <span style={{ marginLeft: 16, fontSize: 20, fontWeight: 600 }}>Nouveau Devis</span>
          </Space>
        }
        bordered={false}
      >
        <QuoteForm onSave={handleSave} onCancel={handleCancel} />
      </Card>
    </div>
  )
}

export default DevisCreatePage
