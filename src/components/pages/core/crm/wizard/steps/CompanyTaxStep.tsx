import React from 'react'
import FormStep from '@/components/pages/core/crm/wizard/FormStep'
import { companyTaxFields } from '@/components/pages/core/crm/wizard/formStepConfigs'
import { Card, theme } from 'antd'

const CompanyTaxStep: React.FC = () => {
  const { token } = theme.useToken()
  return (
    <Card
      bordered
      style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}
      bodyStyle={{ padding: 24 }}
    >
      <FormStep fields={companyTaxFields} />
    </Card>
  )
}

export default CompanyTaxStep
