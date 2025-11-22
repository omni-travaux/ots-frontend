import React from 'react'
import FormStep from '@pages/clients/wizard/FormStep'
import { individualContactFields } from '@pages/clients/wizard/formStepConfigs'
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
