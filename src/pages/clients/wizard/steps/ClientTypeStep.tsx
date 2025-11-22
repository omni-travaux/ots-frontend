import React from 'react'
import { Card, Col, Form, Row } from 'react-bootstrap'

const ClientTypeStep: React.FC<{
  clientType: 'individual' | 'company' | ''
  onSelectType: (type: 'individual' | 'company') => void
}> = ({ clientType, onSelectType }) => (
  <div>
    <Form.Group className="mb-4">
      <Form.Label className="fw-medium">Select Client Type</Form.Label>
      <Row className="g-3">
        <Col md={6}>
          <Card
            className={`text-center cursor-pointer ${clientType === 'individual' ? 'border-primary border-2 bg-primary bg-opacity-10' : ''}`}
            onClick={() => onSelectType('individual')}
            style={{ cursor: 'pointer' }}
          >
            <Card.Body>
              <i
                className={`ri-user-line fs-1 mb-2 ${clientType === 'individual' ? 'text-primary' : 'text-secondary'}`}
              />
              <Card.Title className="h6 mb-1">Individual</Card.Title>
              <Card.Text className="small text-muted">Freelancer or person</Card.Text>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card
            className={`text-center cursor-pointer ${clientType === 'company' ? 'border-primary border-2 bg-primary bg-opacity-10' : ''}`}
            onClick={() => onSelectType('company')}
            style={{ cursor: 'pointer' }}
          >
            <Card.Body>
              <i
                className={`ri-building-line fs-1 mb-2 ${clientType === 'company' ? 'text-primary' : 'text-secondary'}`}
              />
              <Card.Title className="h6 mb-1">Company</Card.Title>
              <Card.Text className="small text-muted">Organization</Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Form.Group>
  </div>
)

export default ClientTypeStep
