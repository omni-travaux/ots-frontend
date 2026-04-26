import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, message } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { QuoteForm } from './components'
import { useAppDispatch } from '@redux/store.tsx'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { createQuote } from '@redux/features/quote'
import type { Quote } from '@redux/features/quote'
import Seo from '@/shared/layouts-components/seo/seo'
import { PageHero } from '@/components/ui'

const DevisCreatePage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const loading = useSelector((state: RootState) => state.quotes.loading)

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
    <div className="erp-page-shell">
      <Seo title="Nouveau devis" />
      <PageHero
        eyebrow="COMMERCIAL"
        title="Nouveau devis"
        subtitle="Choisissez un client ou un projet, renseignez l’objet et les lignes — le total se calcule automatiquement."
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={handleCancel}>
            Retour à la liste
          </Button>
        }
      />
      <QuoteForm onSave={handleSave} onCancel={handleCancel} loading={loading} />
    </div>
  )
}

export default DevisCreatePage
