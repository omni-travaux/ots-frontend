import React from 'react'
import { Card, Empty, theme } from 'antd'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import { PageHero } from '@/components/ui'

const SupplierComponent: React.FC = () => {
  const { token } = theme.useToken()
  return (
    <div className="erp-page-shell">
      <Seo title="Fournisseurs" />
      <PageHero
        eyebrow="ACHATS"
        title="Fournisseurs"
        subtitle="Annuaire fournisseurs — module en cours de conception"
      />
      <Card
        bordered
        style={{
          marginTop: 8,
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
        }}
      >
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Aucune donnée fournisseur pour le moment. Cette section sera branchée sur le même modèle que les clients et produits."
        />
      </Card>
    </div>
  )
}

export default SupplierComponent
