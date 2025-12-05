import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, Button, Space, Spin, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { QuoteForm } from './components'
import { useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { fetchQuoteById, updateQuote } from '@redux/features/quote'
import { fetchClients } from '@redux/features/client'
import { fetchProjects } from '@redux/features/project'
import type { Quote } from '@redux/features/quote'

const DevisEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const quotesState = useSelector((state: RootState) => state.quotes)
  const devis = quotesState.currentQuote
  const loading = quotesState.loading

  useEffect(() => {
    if (id) {
      void dispatch(fetchQuoteById(Number(id))).catch(() => {
        message.error('Erreur lors du chargement du devis')
        void navigate('/devis')
      })
      void dispatch(fetchClients({}))
      void dispatch(fetchProjects({}))
    }
  }, [id, dispatch, navigate])

  const handleSave = async (values: Partial<Quote>) => {
    try {
      if (!id) return

      
      await dispatch(updateQuote({ id: Number(id), updates: values })).unwrap()
      message.success('Devis modifié avec succès')
      void navigate('/devis')
    } catch (error) {
      message.error('Erreur lors de la modification du devis')
      console.error('Update quote error:', error)
    }
  }

  const handleCancel = () => {
    void navigate('/devis')
  }

  if (loading && !devis) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!devis) {
    return (
      <div style={{ padding: '24px' }}>
        <Card>
          <p>Devis non trouvé</p>
          <Button onClick={handleCancel}>Retour à la liste</Button>
        </Card>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px' }}>
      <Card
        title={
          <Space>
            <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleCancel}>
              Retour à la liste
            </Button>
            <span style={{ marginLeft: 16, fontSize: 20, fontWeight: 600 }}>
              Modifier le Devis {devis.number}
            </span>
          </Space>
        }
        bordered={false}
      >
        <QuoteForm devis={devis} onSave={handleSave} onCancel={handleCancel} loading={loading} />
      </Card>
    </div>
  )
}

export default DevisEditPage
