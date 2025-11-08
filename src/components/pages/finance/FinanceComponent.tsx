import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Row } from 'react-bootstrap'
import React, { Fragment } from 'react'

const FinanceComponents: React.FC = () => {
  return (
    <Fragment>
      <Seo title="Finance-List" />

      <Pageheader
        title="Finance"
        subtitle="Finance"
        currentPage="Finance List"
        activePage="Finance List"
      />
      <Row>
        <div data-client-id={1}>John Doe</div>
      </Row>
    </Fragment>
  )
}

export default FinanceComponents
