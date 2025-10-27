import React, { Fragment } from 'react'
import { Row } from 'react-bootstrap'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'

const EstimatesComponent: React.FC<React.HTMLAttributes<HTMLElement>> = () => {
  return (

    <Fragment>

      {/* <!-- Page Header --> */}

      <Seo title="Devis-List" />

      <Pageheader title="Pages" subtitle="Devis" currentPage="Devis List" activePage="Devis List" />

      {/* <!-- Page Header Close --> */}

      {/* <!-- Start::row-1 --> */}

      <Row>

      </Row>

      {/* <!--End::row-1 --> */}

    </Fragment>
  )
}

export default EstimatesComponent