import React, { Fragment, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { ProductForm } from './components'
import { Button, Spin } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import { useAppDispatch } from '@redux/store'
import { fetchProducts, type Product } from '@redux/features/product'

const ProductEditPage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const productState = useSelector((state: RootState) => state.product)
  const [hasLoaded, setHasLoaded] = useState(false)

  useEffect(() => {
    if (!hasLoaded) {
      void dispatch(fetchProducts())
        .then(() => setHasLoaded(true))
        .catch(() => setHasLoaded(true))
    }
  }, [dispatch, hasLoaded])

  const product = (productState.data as Product[]).find((p: Product) => p.id === id)

  const handleClose = () => {
    void navigate('/produits')
  }

  if (productState.isLoading || !hasLoaded) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!product) {
    return (
      <Fragment>
        <Seo title="Produit Introuvable" />
        <Pageheader
          title="Produits"
          subtitle="Catalogue"
          currentPage="Produit Introuvable"
          activePage="Produits"
        />
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <p>Produit introuvable</p>
          <Button onClick={handleClose}>Retour à la liste</Button>
        </div>
      </Fragment>
    )
  }

  const productDesignation = product.designation || 'Produit'

  return (
    <Fragment>
      <Seo title={`Modifier - ${productDesignation}`} />
      <Pageheader
        title="Produits"
        subtitle="Catalogue"
        currentPage={`Modifier - ${productDesignation}`}
        activePage="Produits"
      />
      
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={handleClose}
        style={{ marginBottom: 16 }}
      >
        Retour à la liste
      </Button>

      <ProductForm open={true} onClose={handleClose} editingProduct={product} asPage={true} />
    </Fragment>
  )
}

export default ProductEditPage
