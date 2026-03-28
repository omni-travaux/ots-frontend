import Seo from '@shared/layouts-components/seo/seo.tsx'
import Pageheader from '@shared/layouts-components/pageheader/pageheader.tsx'
import React, { Fragment, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Input, Popconfirm, Select, Space, Table, Tag, Tooltip, message } from 'antd'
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
              icon={<EyeOutlined />}
              style={{ color: '#1677ff' }}
              onClick={() => handleView(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Modifier">
            <Button
              type="text"
              icon={<EditOutlined />}
              style={{ color: '#fa8c16' }}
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
                value={filters.search}
                onChange={e => updateFilter('search', e.target.value)}
                style={{ width: 300 }}
                allowClear
              />
              <Select
                style={{ width: 150 }}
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
                style={{ width: 120 }}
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
              icon={<PlusOutlined />}
              onClick={() => navigate('/produits/create')}
            >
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
    </Fragment>
  )
}

export default ProductListPage
