import React from 'react'
import face4 from '@assets/images/faces/4.jpg'
import face2 from '@assets/images/faces/2.jpg'
import face8 from '@assets/images/faces/8.jpg'
import face10 from '@assets/images/faces/10.jpg'
import SpkButton from '@/shared/@spk-reusable-components/general-reusable/reusable-uielements/spk-buttons'
import { Image, Offcanvas } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Contact } from '@/redux/slices/ClientSlice'

interface ClientsDetailsProps {
  show: boolean
  handleClose: () => void
  contact?: Contact
}

const ClientDetails: React.FC<ClientsDetailsProps> = (props: ClientsDetailsProps) => {
  const { show, handleClose, contact } = { ...props }
  if (!contact) return null
  return (
    <Offcanvas
      placement="end"
      show={show}
      onHide={() => handleClose()}
      className="offcanvas-end"
      tabIndex={-1}
      id="offcanvasExample"
      aria-labelledby="offcanvasExample"
    >
      <Offcanvas.Body className="p-0">
        <div className="d-sm-flex align-items-top p-4 border-bottom border-block-end-dashed main-profile-cover">
          <div>
            <span className="avatar avatar-xxl avatar-rounded online me-3">
              <Image src={face4} alt="" />
            </span>
          </div>
          <div className="flex-fill main-profile-info">
            <div className="d-flex align-items-center justify-content-between">
              <h6 className="fw-medium mb-1">{contact.name}</h6>
              <SpkButton
                Buttonvariant=""
                Buttontype="button"
                onClickfunc={() => handleClose()}
                Customclass="btn-close crm-contact-close-btn p-4"
                data-bs-dismiss="offcanvas"
                aria-label="Close"
              ></SpkButton>
            </div>
            <p className="mb-1 text-muted op-7">{contact.role}</p>
            <p className="fs-12 mb-4 op-5">
              <span className="me-3">
                <i className="ri-building-line me-1 align-middle"></i>
                {contact.personal_address}
              </span>
              <span className="d-inline-flex align-items-center">
                <i className="ri-map-pin-line me-1 align-middle"></i>
                {contact?.company?.city}
              </span>
            </p>
            <div className="d-flex mb-0">
              <div className="me-4">
                <p className="fw-bold fs-20 text-shadow mb-0">10</p>
                <p className="mb-0 fs-11 op-5">Projects</p>
              </div>
              <div className="me-4">
                <p className="fw-bold fs-20 text-shadow mb-0">$12.2k</p>
                <p className="mb-0 fs-11 op-5">Contributions</p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 border-bottom border-block-end-dashed">
          <p className="fs-14 mb-2 me-4 fw-medium">Contact Information :</p>
          <div className="">
            <div className="d-flex align-items-center mb-2">
              <div className="me-2">
                <span className="avatar avatar-sm avatar-rounded bg-light text-muted">
                  <i className="ri-mail-line align-middle fs-14"></i>
                </span>
              </div>
              <div>{contact.email}</div>
            </div>
            <div className="d-flex align-items-center mb-2">
              <div className="me-2">
                <span className="avatar avatar-sm avatar-rounded bg-light text-muted">
                  <i className="ri-phone-line align-middle fs-14"></i>
                </span>
              </div>
              <div>{contact.phone}</div>
            </div>
            <div className="d-flex align-items-center mb-0">
              <div className="me-2">
                <span className="avatar avatar-sm avatar-rounded bg-light text-muted">
                  <i className="ri-map-pin-line align-middle fs-14"></i>
                </span>
              </div>
              <div>{contact.company?.address}</div>
            </div>
          </div>
        </div>
        <div className="p-4">
          <p className="fs-14 mb-2 fw-medium">
            Relationship Manager :
            <Link className="fs-14 text-primary mb-0 float-end" to="#!">
              <i className="ri-add-line me-1 align-middle"></i>Add Manager
            </Link>
          </p>
          <div className="avatar-list-stacked">
            <span className="avatar avatar-rounded">
              <Image src={face2} alt="img" />
            </span>
            <span className="avatar avatar-rounded">
              <Image src={face8} alt="img" />
            </span>
            <span className="avatar avatar-rounded">
              <Image src={face2} alt="img" />
            </span>
            <span className="avatar avatar-rounded">
              <Image src={face10} alt="img" />
            </span>
          </div>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  )
}

export default ClientDetails
