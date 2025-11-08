import React from 'react'
import FormStep from '@/components/pages/core/crm/wizard/FormStep'
import type { ClientFormData } from '@/components/pages/core/crm/wizard/contactTypes'
import { individualContactFields } from '@/components/pages/core/crm/wizard/formStepConfigs'
import { Card } from 'react-bootstrap'

const IndividualContactStep: React.FC<{
  formData: ClientFormData
  updateField: (field: keyof ClientFormData, value: string) => void
}> = ({ formData, updateField }) => {
  return (
    <Card className="custom-card">
      <Card.Body>
        <FormStep
          fields={individualContactFields}
          formData={formData}
          onFieldChange={updateField}
        />
      </Card.Body>
    </Card>
  )
}

export default IndividualContactStep
