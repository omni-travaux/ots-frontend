import React, { Fragment } from 'react'
import { useNavigate } from 'react-router-dom'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { ProductForm } from './components'
import { Button } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'

const ProductCreatePage: React.FC = () => {
  const navigate = useNavigate()

  const handleClose = () => {
    void navigate('/produits')
  }

  return (
    <Fragment>
      <Seo title="Créer un Produit" />
      <Pageheader
        title="Produits"
        subtitle="Catalogue"
        currentPage="Créer un Produit"
        activePage="Produits"
      />
      
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={handleClose}
        style={{ marginBottom: 16 }}
      >
        Retour à la liste
      </Button>

      <ProductForm open={true} onClose={handleClose} asPage={true} />
    </Fragment>
  )
}

export default ProductCreatePage
