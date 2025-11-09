import React from 'react'
import FormStep from '@/components/pages/core/crm/wizard/FormStep'
import { individualContactFields } from '@/components/pages/core/crm/wizard/formStepConfigs'
import { Card, theme } from 'antd'

const IndividualContactStep: React.FC = () => {
  const { token } = theme.useToken()
  return (
    <Card
      bordered
      style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}
      bodyStyle={{ padding: 24 }}
    >
      <FormStep fields={individualContactFields} />
    </Card>
  )
}

export default IndividualContactStep
