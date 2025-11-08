import React, { Fragment } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Col, Row } from 'react-bootstrap'

const SettingsComponent: React.FC = () => {
  return (
    <Fragment>
      <Seo title="Settings List" />

      <Pageheader
        title="Dashboards"
        subtitle="Projects"
        currentPage="Projects List"
        activePage="Projects List"
      />

      {/* <!-- Page Header Close --> */}

      {/* <!-- Start::row-1 --> */}

      <Row>
        <Col xl={12}></Col>
      </Row>
    </Fragment>
  )
}

export default SettingsComponent
