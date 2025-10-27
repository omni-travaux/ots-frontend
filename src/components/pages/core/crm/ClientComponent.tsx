import React, { Fragment } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Row } from 'react-bootstrap'


const ClientComponent: React.FC = () => {

  return (
    <Fragment>
      <Seo title="Client-List" />

      <Pageheader title="Client" subtitle="Client" currentPage="Client List" activePage="Client List" />
      <Row>
        <div data-client-id={1}>John Doe</div>
      </Row>
    </Fragment>
  )
}

export default ClientComponent
