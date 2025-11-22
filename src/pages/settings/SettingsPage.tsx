import React, { Fragment } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { SettingsForm } from './components'

const SettingsComponent: React.FC = () => {
  return (
    <Fragment>
      <Seo title="Paramètres de l'Entreprise" />
      <Pageheader
        title="Paramètres"
        subtitle="Configuration"
        currentPage="Paramètres de l'Entreprise"
        activePage="Paramètres"
      />
      <SettingsForm />
    </Fragment>
  )
}

export default SettingsComponent
