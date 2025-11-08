import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Row } from 'react-bootstrap'
import React, { Fragment } from 'react'

const OfferingComponents: React.FC = () => {
  return (
    <Fragment>
      <Seo title="Offering-List" />

      <Pageheader
        title="Offering"
        subtitle="Offering"
        currentPage="Offering List"
        activePage="Offering List"
      />
      <Row>
        <div data-client-id={1}>John Doe</div>
      </Row>
    </Fragment>
  )
}

export default OfferingComponents
