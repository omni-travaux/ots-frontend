import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, Space, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { QuoteForm } from './components'
import { useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { createQuote } from '@redux/features/quote'
import { fetchClients } from '@redux/features/client'
import { fetchProjects } from '@redux/features/project'
import type { Quote } from '@redux/features/quote'

const DevisCreatePage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const loading = useSelector((state: RootState) => state.quotes.loading)

  
  useEffect(() => {
    void dispatch(fetchClients({}))
    void dispatch(fetchProjects({}))
  }, [dispatch])

  const handleSave = async (values: Partial<Quote>) => {
    try {
      
      await dispatch(createQuote(values as Quote)).unwrap()
      message.success('Devis créé avec succès')
      void navigate('/devis')
    } catch (error) {
      message.error('Erreur lors de la création du devis')
      console.error('Create quote error:', error)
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
        <QuoteForm onSave={handleSave} onCancel={handleCancel} loading={loading} />
      </Card>
    </div>
  )
}

export default DevisCreatePage
