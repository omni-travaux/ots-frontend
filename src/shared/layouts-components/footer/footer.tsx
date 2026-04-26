import React, { Fragment } from 'react'

interface FooterProps {
  id?: number
}

const Footer: React.FC<FooterProps> = () => {
  const currentYear = new Date().getFullYear()

  return (
    <Fragment>
      <footer className="footer mt-auto py-3 border-top bg-light">
        <div className="container-fluid px-3">
          <div className="row align-items-center g-2">
            <div className="col-md-7 col-12 text-center text-md-start">
              <p className="text-muted mb-0 small" style={{ lineHeight: 1.45 }}>
                <strong className="text-body">OTS ERP</strong>
                <span className="d-none d-sm-inline"> — </span>
                <span className="d-block d-sm-inline mt-1 mt-sm-0">
                  Clients, projets, devis, factures et support — un seul outil.
                </span>
              </p>
            </div>
            <div className="col-md-5 col-12 text-center text-md-end">
              <p className="text-muted mb-0 small" style={{ lineHeight: 1.45 }}>
                © {currentYear} OTS — Tous droits réservés
              </p>
            </div>
          </div>
        </div>
      </footer>
    </Fragment>
  )
}

export default Footer
