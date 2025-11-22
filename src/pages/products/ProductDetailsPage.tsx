import React, { Fragment, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import { Button, Card, Descriptions, Space, Spin, Tag, Typography } from 'antd'
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import { useAppDispatch } from '@redux/store'
import { fetchProducts, type Product } from '@redux/features/product'
import {
  formatPrice,
  getProductTypeLabel,
  getProductTypeColor,
  getProductStatusLabel,
  getProductStatusColor,
} from './utils'

const { Text } = Typography

const ProductDetailsPage: React.FC = () => {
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

  const handleEdit = () => {
    void navigate(`/produits/edit/${id}`)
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
      <Seo title={`Détails - ${productDesignation}`} />
      <Pageheader
        title="Produits"
        subtitle="Catalogue"
        currentPage={`Détails - ${productDesignation}`}
        activePage="Produits"
      />

      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={handleClose}>
          Retour à la liste
        </Button>
        <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
          Modifier
        </Button>
      </Space>

      {/* Main Info Card */}
      <Card
        bordered={false}
        style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
      >
        <div style={{ marginBottom: 16 }}>
          <Text type="secondary">Référence</Text>
          <div style={{ fontSize: 18, fontWeight: 500, marginTop: 4 }}>{product.reference}</div>
        </div>

        <Descriptions column={2} bordered size="middle">
          <Descriptions.Item label="Désignation" span={2}>
            {product.designation}
          </Descriptions.Item>
          <Descriptions.Item label="Type">
            <Tag color={getProductTypeColor(product.type)}>
              {getProductTypeLabel(product.type)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Statut">
            <Tag color={getProductStatusColor(product.is_active)}>
              {getProductStatusLabel(product.is_active)}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Catégorie">
            {product.categorie?.name ?? '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Prix unitaire HT">
            {formatPrice(product.prix_unitaire_ht)}
          </Descriptions.Item>
          <Descriptions.Item label="Unité">{product.unite.label}</Descriptions.Item>
          <Descriptions.Item label="Taux TVA">{product.tva_rate}%</Descriptions.Item>
          {product.fournisseur && (
            <Descriptions.Item label="Fournisseur" span={2}>
              {product.fournisseur.name}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      {/* Description Card */}
      {product.description_longue && (
        <Card
          bordered={false}
          style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
          title="Description"
        >
          <Text>{product.description_longue}</Text>
        </Card>
      )}

      {/* Additional Info Card */}
      {product.meta && Object.keys(product.meta).length > 0 && (
        <Card
          bordered={false}
          style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
          title="Informations complémentaires"
        >
          <Descriptions column={2} bordered size="middle">
            {product.meta.stock !== undefined && (
              <Descriptions.Item label="Stock actuel">{product.meta.stock}</Descriptions.Item>
            )}
            {product.meta.seuil_alerte !== undefined && (
              <Descriptions.Item label="Seuil d'alerte">
                {product.meta.seuil_alerte}
              </Descriptions.Item>
            )}
            {product.meta.poids !== undefined && (
              <Descriptions.Item label="Poids">{product.meta.poids} kg</Descriptions.Item>
            )}
            {product.meta.dimensions && (
              <Descriptions.Item label="Dimensions">{product.meta.dimensions}</Descriptions.Item>
            )}
            {product.meta.temps_execution !== undefined && (
              <Descriptions.Item label="Temps d'exécution">
                {product.meta.temps_execution} h
              </Descriptions.Item>
            )}
            {product.meta.competence_requise && (
              <Descriptions.Item label="Compétence requise">
                {product.meta.competence_requise}
              </Descriptions.Item>
            )}
            {product.meta.coefficient !== undefined && (
              <Descriptions.Item label="Coefficient">
                {product.meta.coefficient}
              </Descriptions.Item>
            )}
          </Descriptions>
        </Card>
      )}

      {/* Timestamps Card */}
      <Card
        bordered={false}
        style={{ boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
        title="Historique"
      >
        <Descriptions column={2} size="small">
          <Descriptions.Item label="Créé le">
            {new Date(product.created_at).toLocaleDateString('fr-FR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Descriptions.Item>
          <Descriptions.Item label="Modifié le">
            {new Date(product.updated_at).toLocaleDateString('fr-FR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </Fragment>
  )
}

export default ProductDetailsPage
