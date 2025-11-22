import React from 'react'
import FormStep from '@pages/clients/wizard/FormStep'
import { companyBankingFields } from '@pages/clients/wizard/formStepConfigs'
import { Card, theme } from 'antd'

const CompanyBankingStep: React.FC = () => {
  const { token } = theme.useToken()
  return (
    <Card
      bordered
      style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}
      bodyStyle={{ padding: 24 }}
    >
      <FormStep fields={companyBankingFields} />
    </Card>
  )
}

export default CompanyBankingStep
