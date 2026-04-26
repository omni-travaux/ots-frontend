import Seo from '@shared/layouts-components/seo/seo.tsx'
import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Button,
  Card,
  Col,
  Input,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
  Tooltip,
  message,
  theme,
} from 'antd'
import { PageHero, KpiCard } from '@/components/ui'
import type { ColumnsType } from 'antd/es/table'
import {
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
  AppstoreOutlined,
} from '@ant-design/icons'
import { useAppDispatch } from '@redux/store'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import { fetchProducts, type Product, type ProductKind } from '@redux/features/product'
import {
  formatPrice,
  getProductTypeLabel,
  getProductTypeColor,
  getProductStatusLabel,
  getProductStatusColor,
} from './utils'
import { useProductActions, useProductFilters } from './hooks'

const ProductListPage: React.FC = () => {
  const { token } = theme.useToken()
  const [messageApi, contextHolder] = message.useMessage()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { data: products, isLoading } = useSelector((state: RootState) => state.product)

  const { handleDelete } = useProductActions()
  const { filters, updateFilter } = useProductFilters({
    search: '',
    type: 'ALL',
    isActive: 'ALL',
  })

  useEffect(() => {
    dispatch(fetchProducts()).catch(() => {
      messageApi.error('Erreur lors du chargement des produits')
    })
  }, [dispatch, messageApi])

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      !filters.search ||
      filters.search === '' ||
      product.designation.toLowerCase().includes(filters.search.toLowerCase()) ||
      product.reference.toLowerCase().includes(filters.search.toLowerCase())
    const matchesType = filters.type === 'ALL' || product.type === filters.type
    const matchesActive = filters.isActive === 'ALL' || product.is_active === filters.isActive
    return matchesSearch && matchesType && matchesActive
  })

  const handleEdit = (product: Product) => {
    void navigate(`/produits/edit/${product.id}`)
  }

  const handleView = (product: Product) => {
    void navigate(`/produits/details/${product.id}`)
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
      render: (type: ProductKind) => (
        <Tag color={getProductTypeColor(type)}>{getProductTypeLabel(type)}</Tag>
      ),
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
      render: (price: number) => formatPrice(price),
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
        <Tag color={getProductStatusColor(active)}>{getProductStatusLabel(active)}</Tag>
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
              variant="text"
              color="blue"
              icon={<EyeOutlined />}
              onClick={() => handleView(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Modifier">
            <Button
              type="text"
              variant="text"
              color="orange"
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
    <div className="erp-page-shell">
      {contextHolder}
      <Seo title="Produits & services" />

      <PageHero
        eyebrow="CATALOGUE"
        title="Produits & services"
        subtitle="Articles facturables pour devis et factures"
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <KpiCard
            tone="primary"
            title="Références (liste filtrée)"
            value={filteredProducts.length}
            icon={<AppstoreOutlined />}
          />
        </Col>
      </Row>

      <Card
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
        }}
      >
        <Space direction="vertical" size="middle" style={{ display: 'flex' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <Space wrap className="erp-list-toolbar">
              <Input
                className="erp-input-hint"
                size="large"
                placeholder="Rechercher par référence ou désignation"
                prefix={<SearchOutlined />}
                value={filters.search}
                onChange={e => updateFilter('search', e.target.value)}
                style={{ width: 300, maxWidth: '100%' }}
                allowClear
              />
              <Select
                size="large"
                style={{ width: 160 }}
                value={filters.type}
                onChange={value => updateFilter('type', value)}
                options={[
                  { label: 'Tous les types', value: 'ALL' },
                  { label: 'Produit', value: 'PRODUCT' },
                  { label: 'Service', value: 'SERVICE' },
                  { label: 'Forfait', value: 'PACKAGE' },
                ]}
              />
              <Select
                size="large"
                style={{ width: 130 }}
                value={filters.isActive}
                onChange={value => updateFilter('isActive', value)}
                options={[
                  { label: 'Tous', value: 'ALL' },
                  { label: 'Actif', value: true },
                  { label: 'Inactif', value: false },
                ]}
              />
            </Space>
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => navigate('/produits/create')}
            >
              Nouveau produit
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
    </div>
  )
}

export default ProductListPage
