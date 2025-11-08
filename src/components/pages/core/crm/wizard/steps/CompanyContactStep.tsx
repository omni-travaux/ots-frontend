import React from 'react'
import type { ClientFormData, SimpleContact } from '@/components/pages/core/crm/wizard/contactTypes'
import { Button, Col as AntCol, Row as AntRow, theme } from 'antd'
import { Badge, Card, Form, InputGroup, ListGroup } from 'react-bootstrap'
import SelectedContactChip from '@components/pages/core/crm/wizard/parts/SelectedContactChip.tsx'
import FormStep from '@/components/pages/core/crm/wizard/FormStep'
import { individualContactFields } from '@/components/pages/core/crm/wizard/formStepConfigs'

export const CompanyContactStep: React.FC<{
  contactMode: string
  setContactMode: (mode: string) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  searchInputRef: React.RefObject<HTMLInputElement | null>
  filteredContacts: SimpleContact[]
  selectedContacts: SimpleContact[]
  setSelectedContacts: React.Dispatch<React.SetStateAction<SimpleContact[]>>
  selectContact: (contact: SimpleContact) => void
  removeSelectedContact: (id: string | number) => void
  formData: ClientFormData
  updateField: (field: keyof ClientFormData, value: string) => void
  // contact image props reserved for future inline create-with-photo feature
  contactImagePreview?: string | null
  onImageChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveImage?: () => void
}> = ({
  contactMode,
  setContactMode,
  searchQuery,
  setSearchQuery,
  searchInputRef,
  filteredContacts,
  selectedContacts,
  setSelectedContacts,
  selectContact,
  removeSelectedContact,
  formData,
  updateField,
  // unused image props currently (kept for future enhancement)
}) => {
  const { token } = theme.useToken()
  return (
    <div>
      <div
        style={{ background: token.colorFillTertiary, padding: 12, borderRadius: 6 }}
        className="d-flex justify-content-between align-items-center mb-3"
      >
        <h5 className="d-flex align-items-center gap-2 mb-0">
          <i className="ri-user-line" />
          Contact Person
        </h5>
        <div className="d-flex gap-2">
          <Button
            type={contactMode === 'search' ? 'primary' : 'default'}
            size="small"
            onClick={() => setContactMode('search')}
          >
            <i className="ri-search-line me-1" />
            Search
          </Button>
          <Button
            type={contactMode === 'new' ? 'primary' : 'default'}
            size="small"
            onClick={() => setContactMode('new')}
          >
            Create New
          </Button>
        </div>
      </div>

      {/* Search Existing Contact */}
      {contactMode === 'search' && (
        <div className="position-relative mb-3">
          <InputGroup>
            <InputGroup.Text>
              <i className="ri-search-line fs-16" />
            </InputGroup.Text>
            <Form.Control
              ref={searchInputRef}
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </InputGroup>

          {searchQuery && (
            <ListGroup
              className="position-absolute w-100 mt-1"
              style={{ zIndex: 1000, maxHeight: '240px', overflowY: 'auto' }}
            >
              {filteredContacts.length > 0 ? (
                filteredContacts.map(contact => (
                  <ListGroup.Item
                    key={contact.id}
                    className="d-flex align-items-center justify-content-between"
                  >
                    <div>
                      <div className="fw-medium">{contact.name}</div>
                      <div className="small text-muted">{contact.email}</div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      <div className="small text-muted">{contact.phone}</div>
                      <Button size="small" type="default" onClick={() => selectContact(contact)}>
                        Add
                      </Button>
                    </div>
                  </ListGroup.Item>
                ))
              ) : (
                <ListGroup.Item className="text-muted">
                  No contacts found. Try creating a new one instead.
                </ListGroup.Item>
              )}
            </ListGroup>
          )}
        </div>
      )}

      {/* Selected Contact Display */}
      {selectedContacts.length > 0 && (
        <Card
          className="mb-3"
          style={{ background: token.colorFillTertiary, border: `1px solid ${token.colorSuccess}` }}
        >
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div className="d-flex align-items-center gap-2">
                <i className="ri-user-line text-success fs-16" />
                <Badge bg="success">Selected Contacts</Badge>
              </div>
              <div>
                <Button type="link" size="small" onClick={() => setSelectedContacts([])}>
                  Clear All
                </Button>
              </div>
            </div>

            <AntRow gutter={[8, 8]} justify={'center'}>
              {selectedContacts.map(contact => (
                <AntCol key={String(contact.id)} span={18} flex="auto">
                  <SelectedContactChip contact={contact} onRemove={removeSelectedContact} />
                </AntCol>
              ))}
            </AntRow>
          </Card.Body>
        </Card>
      )}

      {/* Contact Form Fields */}
      {contactMode === 'new' && selectedContacts.length === 0 && (
        <Card className="custom-card">
          <Card.Body>
            <FormStep
              fields={individualContactFields}
              formData={formData}
              onFieldChange={updateField}
            />
          </Card.Body>
        </Card>
        // <Card>
        //   <Card.Body>
        //     <Row className="g-3">
        //       <Col xs={12}>
        //         <Form.Group>
        //           <Form.Label>Full Name *</Form.Label>
        //           <Form.Control
        //             type="text"
        //             placeholder="John Doe"
        //             value={formData.contactName}
        //             onChange={(e) => updateField('contactName', e.target.value)}
        //             required
        //           />
        //         </Form.Group>
        //       </Col>
        //
        //       <Col md={6}>
        //         <Form.Group>
        //           <Form.Label>Email *</Form.Label>
        //           <Form.Control
        //             type="email"
        //             placeholder="john@example.com"
        //             value={formData.contactEmail}
        //             onChange={(e) => updateField('contactEmail', e.target.value)}
        //             required
        //           />
        //         </Form.Group>
        //       </Col>
        //
        //       <Col md={6}>
        //         <Form.Group>
        //           <Form.Label>Phone *</Form.Label>
        //           <Form.Control
        //             type="tel"
        //             placeholder="+212 600 000 000"
        //             value={formData.contactPhone}
        //             onChange={(e) => updateField('contactPhone', e.target.value)}
        //             required
        //           />
        //         </Form.Group>
        //       </Col>
        //
        //       <Col xs={12}>
        //         <Form.Group>
        //           <Form.Label>Role / Position</Form.Label>
        //           <Form.Control
        //             type="text"
        //             placeholder="CEO, Project Manager"
        //             value={formData.contactRole}
        //             onChange={(e) => updateField('contactRole', e.target.value)}
        //           />
        //         </Form.Group>
        //       </Col>
        //
        //       <Col xs={12}>
        //         <Form.Group>
        //           <Form.Label>How did you find them? *</Form.Label>
        //           <Form.Select
        //             value={formData.source}
        //             onChange={(e) => updateField('source', e.target.value)}
        //             required
        //           >
        //             <option value="website">Website</option>
        //             <option value="linkedin">LinkedIn</option>
        //             <option value="referral">Referral</option>
        //             <option value="event">Event</option>
        //             <option value="other">Other</option>
        //           </Form.Select>
        //         </Form.Group>
        //       </Col>
        //
        //       <Col xs={12}>
        //         <Form.Group>
        //           <Form.Label>Profile Photo</Form.Label>
        //           {contactImagePreview ? (
        //             <div className="d-flex align-items-center gap-3">
        //               <Image
        //                 src={contactImagePreview}
        //                 roundedCircle
        //                 style={{ width: '80px', height: '80px', objectFit: 'cover' }}
        //               />
        //               <Button
        //                 type="primary"
        //                 danger
        //                 size="small"
        //                 onClick={onRemoveImage}
        //               >
        //                 <i className="ri-delete-bin-5-line me-1" />
        //                 Remove
        //               </Button>
        //             </div>
        //           ) : (
        //             <div>
        //               <Form.Control
        //                 type="file"
        //                 accept="image/*"
        //                 onChange={onImageChange}
        //                 id="contactImageUpload"
        //                 style={{ display: 'none' }}
        //               />
        //               <Button
        //                 type="default"
        //                 onClick={() => document.getElementById('contactImageUpload')?.click()}
        //               >
        //                 <i className="ri-upload-2-line me-2" />
        //                 Upload Photo
        //               </Button>
        //               <Form.Text className="d-block mt-1 text-muted">
        //                 PNG, JPG or JPEG (max 5MB)
        //               </Form.Text>
        //             </div>
        //           )}
        //         </Form.Group>
        //       </Col>
        //     </Row>
        //   </Card.Body>
        // </Card>
      )}
    </div>
  )
}
