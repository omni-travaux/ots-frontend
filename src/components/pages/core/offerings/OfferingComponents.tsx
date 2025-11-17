import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import React, { Fragment, useEffect, useState } from 'react'
import ProductForm from '@components/pages/core/offerings/ProductForm.tsx'
import {
  Button,
  Card,
  Descriptions,
  Drawer,
  Input,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@redux/store'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import { deleteProduct, fetchProducts } from '@redux/slices/productSlice'
import type { Product, ProductKind } from '@redux/slices/productTypes'

const { Text } = Typography

const OfferingComponents: React.FC = () => {
  const [messageApi, contextHolder] = message.useMessage()
  const dispatch = useAppDispatch()
  const { data: products, isLoading } = useSelector((state: RootState) => state.product)
  const [isFormVisible, setIsFormVisible] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null)
  const [searchText, setSearchText] = useState('')
  const [filterType, setFilterType] = useState<ProductKind | 'ALL'>('ALL')
  const [filterActive, setFilterActive] = useState<boolean | 'ALL'>('ALL')

  useEffect(() => {
    dispatch(fetchProducts()).catch(() => {
      messageApi.error('Erreur lors du chargement des produits')
    })
  }, [dispatch, messageApi])

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      searchText === '' ||
      product.designation.toLowerCase().includes(searchText.toLowerCase()) ||
      product.reference.toLowerCase().includes(searchText.toLowerCase())
    const matchesType = filterType === 'ALL' || product.type === filterType
    const matchesActive = filterActive === 'ALL' || product.is_active === filterActive
    return matchesSearch && matchesType && matchesActive
  })

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsFormVisible(true)
  }

  const handleView = (product: Product) => {
    setViewingProduct(product)
  }

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteProduct(id)).unwrap()
      messageApi.success('Produit supprimé avec succès')
    } catch {
      messageApi.error('Erreur lors de la suppression')
    }
  }

  const handleFormClose = () => {
    setIsFormVisible(false)
    setEditingProduct(null)
  }

  const columns: ColumnsType<Product> = [
    {
      title: 'Référence',
      dataIndex: 'reference',
      key: 'reference',
      width: 150,
    },
    {
      title: 'Désignation',
      dataIndex: 'designation',
      key: 'designation',
      ellipsis: true,
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: ProductKind) => {
        const config = {
          PRODUCT: { color: 'blue', label: 'Produit' },
          SERVICE: { color: 'green', label: 'Service' },
          PACKAGE: { color: 'orange', label: 'Forfait' },
        }
        return <Tag color={config[type].color}>{config[type].label}</Tag>
      },
    },
    {
      title: 'Catégorie',
      dataIndex: 'categorie',
      key: 'categorie',
      width: 150,
      render: (cat: Product['categorie']) => cat?.name ?? '-',
    },
    {
      title: 'Prix HT',
      dataIndex: 'prix_unitaire_ht',
      key: 'prix_unitaire_ht',
      width: 120,
      align: 'right',
      render: (price: number) => `${price.toFixed(2)} €`,
    },
    {
      title: 'Unité',
      dataIndex: 'unite',
      key: 'unite',
      width: 100,
      render: (unite: Product['unite']) => unite.code,
    },
    {
      title: 'Statut',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 100,
      render: (active: boolean) => (
        <Tag color={active ? 'success' : 'default'}>{active ? 'Actif' : 'Inactif'}</Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      fixed: 'right',
      render: (_: unknown, record: Product) => (
        <Space size="small">
          <Tooltip title="Voir détails">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Modifier">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Supprimer">
            <Popconfirm
              title="Supprimer le produit"
              description="Êtes-vous sûr de vouloir supprimer ce produit ?"
              onConfirm={() => handleDelete(record.id)}
              okText="Oui"
              cancelText="Non"
              okButtonProps={{ danger: true }}
            >
              <Button type="text" danger icon={<DeleteOutlined />} size="small" />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ]

  return (
    <Fragment>
      {contextHolder}
      <Seo title="Offering-List" />

      <Pageheader
        title="Offering"
        subtitle="Offering"
        currentPage="Offering List"
        activePage="Offering List"
      />

      <Card>
        <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Space>
              <Input
                placeholder="Rechercher par référence ou désignation"
                prefix={<SearchOutlined />}
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                style={{ width: 300 }}
                allowClear
              />
              <Select
                style={{ width: 150 }}
                value={filterType}
                onChange={setFilterType}
                options={[
                  { label: 'Tous les types', value: 'ALL' },
                  { label: 'Produit', value: 'PRODUCT' },
                  { label: 'Service', value: 'SERVICE' },
                  { label: 'Forfait', value: 'PACKAGE' },
                ]}
              />
              <Select
                style={{ width: 120 }}
                value={filterActive}
                onChange={setFilterActive}
                options={[
                  { label: 'Tous', value: 'ALL' },
                  { label: 'Actif', value: true },
                  { label: 'Inactif', value: false },
                ]}
              />
            </Space>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsFormVisible(true)}>
              Ajouter
            </Button>
          </div>

          <Table
            columns={columns}
            dataSource={filteredProducts}
            rowKey="id"
            loading={isLoading}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} sur ${total} produits`,
            }}
          />
        </Space>
      </Card>

      <ProductForm open={isFormVisible} onClose={handleFormClose} editingProduct={editingProduct} />

      {/* Product Details Drawer */}
      <Drawer
        title="Détails du produit"
        width={600}
        open={!!viewingProduct}
        onClose={() => setViewingProduct(null)}
      >
        {viewingProduct && (
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div>
              <Text type="secondary">Référence</Text>
              <div style={{ fontSize: 16, fontWeight: 500, marginTop: 4 }}>
                {viewingProduct.reference}
              </div>
            </div>

            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="Désignation">
                {viewingProduct.designation}
              </Descriptions.Item>
              <Descriptions.Item label="Type">
                <Tag
                  color={
                    viewingProduct.type === 'PRODUCT'
                      ? 'blue'
                      : viewingProduct.type === 'SERVICE'
                        ? 'green'
                        : 'orange'
                  }
                >
                  {viewingProduct.type === 'PRODUCT'
                    ? 'Produit'
                    : viewingProduct.type === 'SERVICE'
                      ? 'Service'
                      : 'Forfait'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Catégorie">
                {viewingProduct.categorie?.name ?? '-'}
              </Descriptions.Item>
              <Descriptions.Item label="Prix unitaire HT">
                {viewingProduct.prix_unitaire_ht.toFixed(2)} €
              </Descriptions.Item>
              <Descriptions.Item label="Unité">{viewingProduct.unite.label}</Descriptions.Item>
              <Descriptions.Item label="Taux TVA">{viewingProduct.tva_rate}%</Descriptions.Item>
              {viewingProduct.fournisseur && (
                <Descriptions.Item label="Fournisseur">
                  {viewingProduct.fournisseur.name}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Statut">
                <Tag color={viewingProduct.is_active ? 'success' : 'default'}>
                  {viewingProduct.is_active ? 'Actif' : 'Inactif'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            {viewingProduct.description_longue && (
              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  Description
                </Text>
                <Text type="secondary">{viewingProduct.description_longue}</Text>
              </div>
            )}

            {viewingProduct.meta && Object.keys(viewingProduct.meta).length > 0 && (
              <div>
                <Text strong style={{ display: 'block', marginBottom: 8 }}>
                  Informations complémentaires
                </Text>
                <Descriptions column={1} bordered size="small">
                  {viewingProduct.meta.stock !== undefined && (
                    <Descriptions.Item label="Stock actuel">
                      {viewingProduct.meta.stock}
                    </Descriptions.Item>
                  )}
                  {viewingProduct.meta.seuil_alerte !== undefined && (
                    <Descriptions.Item label="Seuil d'alerte">
                      {viewingProduct.meta.seuil_alerte}
                    </Descriptions.Item>
                  )}
                  {viewingProduct.meta.poids !== undefined && (
                    <Descriptions.Item label="Poids">
                      {viewingProduct.meta.poids} kg
                    </Descriptions.Item>
                  )}
                  {viewingProduct.meta.dimensions && (
                    <Descriptions.Item label="Dimensions">
                      {viewingProduct.meta.dimensions}
                    </Descriptions.Item>
                  )}
                  {viewingProduct.meta.temps_execution !== undefined && (
                    <Descriptions.Item label="Temps d'exécution">
                      {viewingProduct.meta.temps_execution} h
                    </Descriptions.Item>
                  )}
                  {viewingProduct.meta.competence_requise && (
                    <Descriptions.Item label="Compétence requise">
                      {viewingProduct.meta.competence_requise}
                    </Descriptions.Item>
                  )}
                  {viewingProduct.meta.coefficient !== undefined && (
                    <Descriptions.Item label="Coefficient">
                      {viewingProduct.meta.coefficient}
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </div>
            )}

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Créé le">
                {new Date(viewingProduct.created_at).toLocaleString('fr-FR')}
              </Descriptions.Item>
              <Descriptions.Item label="Modifié le">
                {new Date(viewingProduct.updated_at).toLocaleString('fr-FR')}
              </Descriptions.Item>
            </Descriptions>
          </Space>
        )}
      </Drawer>
    </Fragment>
  )
}

export default OfferingComponents
