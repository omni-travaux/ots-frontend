import React, { Fragment } from 'react'

interface FooterProps {
  id?: number
}

const Footer: React.FC<FooterProps> = () => {
  const currentYear = new Date().getFullYear()

  return (
    <Fragment>
      <footer className="footer mt-auto py-4 border-top bg-light">
        <div className="container-fluid">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start">
              <p className="text-muted mb-0">
                <strong>OTS ERP</strong> - Enterprise Resource Planning Solution
              </p>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <p className="text-muted mb-0">
                Copyright © {currentYear} OTS ERP. All rights reserved.
              </p>
            </div>
          </div>
          <div className="row mt-3">
            <div className="col-12 text-center">
              <small className="text-muted">
                Built with{' '}
                <span
                  className="bi bi-heart-fill text-danger"
                  style={{ fontSize: '0.8rem' }}
                ></span>{' '}
                for better business management
              </small>
            </div>
          </div>
        </div>
      </footer>
    </Fragment>
  )
}

export default Footer
