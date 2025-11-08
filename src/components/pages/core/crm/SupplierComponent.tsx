import React, { Fragment } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Row } from 'react-bootstrap'

const SupplierComponent: React.FC = () => {
  return (
    <Fragment>
      <Seo title="Supplier-List" />

      <Pageheader
        title="Supplier"
        subtitle="Supplier"
        currentPage="Supplier List"
        activePage="Supplier List"
      />
      <Row>
        <div data-client-id={1}>John Doe</div>
      </Row>
    </Fragment>
  )
}

export default SupplierComponent
