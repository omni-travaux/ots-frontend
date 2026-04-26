import React, { Fragment } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import { PageHero } from '@/components/ui'
import { SettingsForm } from './components'

const SettingsComponent: React.FC = () => {
  return (
    <Fragment>
      <Seo title="Paramètres de l'Entreprise" />
      <div
        className="erp-page-shell"
        style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 40 }}
      >
        <PageHero
          eyebrow="CONFIGURATION"
          title="Paramètres"
          subtitle="Identité, fiscalité et préférences d'entreprise"
        />
        <SettingsForm />
      </div>
    </Fragment>
  )
}

export default SettingsComponent
