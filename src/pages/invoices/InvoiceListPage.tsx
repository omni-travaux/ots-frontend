import React, { Fragment } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Row } from 'react-bootstrap'

const InvoicesComponent: React.FC<React.HTMLAttributes<HTMLElement>> = () => {
  return (
    <Fragment>
      {}

      <Seo title="Factures-List" />

      <Pageheader
        title="Pages"
        subtitle="Factures"
        currentPage="Factures List"
        activePage="Factures List"
      />

      {}

      {}

      <Row></Row>

      {}
    </Fragment>
  )
}

export default InvoicesComponent
