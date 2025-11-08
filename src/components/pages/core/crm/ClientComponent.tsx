import React, { Fragment, useState } from 'react'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Card, Col, Dropdown, Form, Image, Pagination, Row } from 'react-bootstrap'
import ClientModal from '@components/pages/core/crm/ClientModal.tsx'
import { type Contact, Contactstable } from '@redux/slices/ClientSlice.ts'
import SpkButton from '@/shared/@spk-reusable-components/general-reusable/reusable-uielements/spk-buttons'
import SpkDropdown from '@/shared/@spk-reusable-components/general-reusable/reusable-uielements/spk-dropdown'
import SpkTables from '@/shared/@spk-reusable-components/reusable-tables/spk-tables'
import { Link } from 'react-router-dom'
import ClientDetails from '@components/pages/core/crm/ClientDetails.tsx'
import SpkBadge from '@shared/@spk-reusable-components/general-reusable/reusable-uielements/spk-badge.tsx'

const header = [
  { title: 'Contact Name' },
  { title: 'Email' },
  { title: 'Company' },
  { title: 'Phone' },
  { title: 'Lead Source' },
  { title: 'Actions' },
]
const ClientComponent: React.FC = () => {
  const [show, setShow] = useState<Record<string, boolean>>({
    modal: false,
    offcanvas: false,
  })

  const [selectedContact, setSelectedContact] = useState<Contact>()

  const handleShow = (offcanvasName: string) => {
    setShow(prevShow => ({ ...prevShow, [offcanvasName]: true }))
  }
  const handleClose = (offcanvasName: string) => {
    setShow(prevShow => ({ ...prevShow, [offcanvasName]: false }))
  }

  const [manageContactsData, setmanageContactsData] = useState([...Contactstable])
  const handleDelete = (idToRemove: number) => {
    const updatedInvoiceData = manageContactsData.filter(item => item.id !== idToRemove)
    setmanageContactsData(updatedInvoiceData)
  }

  const [selectedItems, setSelectedItems] = useState<Contact[]>([])

  const handleCheckboxClick = (id: number) => {
    setSelectedItems((prevSelected: Contact[]) =>
      prevSelected.some((item: Contact) => item.id === id)
        ? prevSelected.filter((item: Contact) => item.id !== id)
        : [...prevSelected, manageContactsData.find(contact => contact.id === id)!]
    )
  }
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedItems(manageContactsData.filter(contact => contact.id))
    } else {
      setSelectedItems([])
    }
  }

  return (
    <Fragment>
      <Seo title="Dashboards-Contacts" />
      <Pageheader title="Dashboards" subtitle="CRM" currentPage="Contacts" activePage="Contacts" />
      <Row>
        <Col xl={12}>
          <Card className="custom-card">
            <Card.Header className="d-flex align-items-center justify-content-between flex-wrap gap-3">
              <div className="card-title">Contacts</div>
              <div className="d-flex flex-wrap gap-2">
                <SpkButton
                  Buttonvariant="primary"
                  Customclass="btn"
                  onClickfunc={() => handleShow('modal')}
                  data-bs-toggle="modal"
                  data-bs-target="#create-contact"
                >
                  <i className="ri-add-line me-1 fw-medium align-middle"></i>Create Contact
                </SpkButton>
                <SpkButton Buttonvariant="success" Customclass="btn">
                  Export As CSV
                </SpkButton>
                <SpkDropdown
                  toggleas="a"
                  Navigate="#!"
                  Customtoggleclass="btn btn-light btn-wave waves-effect waves-light no-caret"
                  Toggletext="Sort By"
                  Arrowicon={true}
                >
                  <Dropdown.Item>Newest</Dropdown.Item>
                  <Dropdown.Item>Date Added</Dropdown.Item>
                  <Dropdown.Item>A - Z</Dropdown.Item>
                </SpkDropdown>
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              <div className="table-responsive">
                <SpkTables
                  tableClass="text-nowrap contacts-table"
                  onChange={handleSelectAll}
                  checked={selectedItems.length === manageContactsData.length}
                  showCheckbox={true}
                  customCheckClass="check-all"
                  header={header}
                >
                  {manageContactsData.map(contact => (
                    <tr className="crm-contact" key={contact.id}>
                      <td>
                        <Form.Check
                          type="checkbox"
                          id="checkboxNoLabel1"
                          value=""
                          aria-label="..."
                          onChange={() => handleCheckboxClick(contact.id)}
                          checked={selectedItems.includes(contact)}
                        />
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="lh-1">
                            <span className="avatar avatar-rounded avatar-sm">
                              <Image src={contact.image_url} alt={contact.name} />
                            </span>
                          </div>
                          <div>
                            <Link
                              data-bs-toggle="offcanvas"
                              onClick={() => handleShow('offcanvas')}
                              to="#!"
                              role="button"
                              aria-controls="offcanvasExample"
                            >
                              <span className="d-block fw-medium">{contact.name}</span>
                            </Link>
                            {/*<SpkTooltips tooltipClass="tooltip-primary" title="Last Contacted" placement="top">*/}
                            {/*  <span className="d-block text-muted fs-11"*/}
                            {/*        title="Last Contacted">*/}
                            {/*    <i*/}
                            {/*      className="ri-account-circle-line me-1 fs-13 align-middle"></i>*/}
                            {/*    {contact.lastContacted}*/}
                            {/*  </span>*/}
                            {/*</SpkTooltips>*/}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="d-block mb-1">
                          <i className="ri-mail-line me-2 align-middle fs-14 text-muted"></i>
                          {contact.email}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="lh-1">
                            <span className="avatar avatar-sm avatar-rounded">
                              <Image src={contact?.company?.logo} alt={contact.company?.name} />
                            </span>
                          </div>
                          <div>{contact.company?.name}</div>
                        </div>
                      </td>
                      <td>
                        <span className="d-block">
                          <i className="ri-phone-line me-2 align-middle fs-14 text-muted"></i>
                          {contact.phone}
                        </span>
                      </td>
                      <td>
                        <SpkBadge variant="" Customclass="bg-primary">
                          {contact.source}
                        </SpkBadge>
                      </td>
                      <td>
                        <div className="btn-list">
                          <Link
                            onClick={() => {
                              handleShow('offcanvas')
                              setSelectedContact(contact)
                            }}
                            to="#!"
                            className="btn btn-sm btn-warning-light btn-icon"
                          >
                            <i className="ri-eye-line"></i>
                          </Link>
                          <SpkButton
                            Buttonvariant=""
                            Customclass="btn btn-sm btn-info-light btn-icon"
                          >
                            <i className="ri-pencil-line"></i>
                          </SpkButton>
                          <SpkButton
                            Buttonvariant=""
                            onClickfunc={() => handleDelete(contact.id)}
                            Customclass="btn btn-sm btn-danger-light btn-icon contact-delete"
                          >
                            <i className="ri-delete-bin-line"></i>
                          </SpkButton>
                        </div>
                      </td>
                    </tr>
                  ))}
                </SpkTables>
              </div>
            </Card.Body>
            <Card.Footer className="border-top-0">
              <div className="d-flex align-items-center flex-wrap gap-1">
                <div>
                  Showing 10 Entries <i className="bi bi-arrow-right ms-2 fw-medium"></i>
                </div>
                <div className="ms-auto">
                  <nav aria-label="Page navigation" className="pagination-style-4">
                    <Pagination className="mb-0">
                      <Pagination.Prev disabled>Prev</Pagination.Prev>
                      <Pagination.Item active>{1}</Pagination.Item>
                      <Pagination.Item>{2}</Pagination.Item>
                      <Pagination.Next className="text-primary">Next</Pagination.Next>
                    </Pagination>
                  </nav>
                </div>
              </div>
            </Card.Footer>
          </Card>
        </Col>
      </Row>
      <ClientModal show={show.modal} handleClose={() => handleClose('modal')} />
      <ClientDetails
        show={show.offcanvas}
        handleClose={() => handleClose('offcanvas')}
        contact={selectedContact}
      />
    </Fragment>
  )
}

export default ClientComponent
