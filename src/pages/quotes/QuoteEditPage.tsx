import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, Button, Space, Spin } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { QuoteForm } from './components'
import { useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { message } from 'antd'
import { fetchQuotes, updateQuote } from '@redux/features/quote'
import type { Quote } from '@redux/features/quote'

const DevisEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const devisState = useSelector((state: RootState) => state.quotes)
  const devis = devisState.items.find(d => d.id === Number(id))
  const loading = devisState.loading

  useEffect(() => {
    if (!devis && id) {
      void dispatch(fetchQuotes({ filters: {}, page: 1, limit: 20 }))
    }
  }, [id, devis, dispatch])

  const handleSave = async (values: Partial<Quote>) => {
    try {
      if (!id) return
      await dispatch(updateQuote({ id: Number(id), updates: values })).unwrap()
      message.success('Devis modifié avec succès')
      await dispatch(fetchQuotes({ filters: {}, page: 1, limit: 20 }))
      void navigate('/devis')
    } catch {
      message.error('Erreur lors de la modification du devis')
    }
  }

  const handleCancel = () => {
    void navigate('/devis')
  }

  if (loading) {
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
        <QuoteForm devis={devis} onSave={handleSave} onCancel={handleCancel} />
      </Card>
    </div>
  )
}

export default DevisEditPage
