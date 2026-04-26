import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Spin, message, theme, Typography } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { QuoteForm } from './components'
import { useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { fetchQuoteById, updateQuote } from '@redux/features/quote'
import type { Quote } from '@redux/features/quote'
import Seo from '@/shared/layouts-components/seo/seo'
import { PageHero } from '@/components/ui'

const { Text } = Typography

const DevisEditPage: React.FC = () => {
  const { token } = theme.useToken()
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
      <div className="erp-page-shell" style={{ paddingTop: 48, textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!devis) {
    return (
      <div className="erp-page-shell">
        <Card
          style={{
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
            boxShadow: token.boxShadowTertiary,
          }}
        >
          <Text type="secondary">Devis non trouvé</Text>
          <div style={{ marginTop: 16 }}>
            <Button type="primary" onClick={handleCancel}>
              Retour à la liste
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="erp-page-shell">
      <Seo title={`Modifier devis ${devis.number}`} />
      <PageHero
        eyebrow="DEVIS"
        title={`Modifier · ${devis.number}`}
        subtitle={devis.subject}
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={handleCancel}>
            Retour à la liste
          </Button>
        }
      />
      <QuoteForm devis={devis} onSave={handleSave} onCancel={handleCancel} loading={loading} />
    </div>
  )
}

export default DevisEditPage
