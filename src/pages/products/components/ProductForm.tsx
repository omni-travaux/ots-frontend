import React, { useEffect } from 'react'
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  message,
  Radio,
  Row,
  Space,
  Switch,
  Typography,
} from 'antd'
import {
  AppstoreOutlined,
  DollarOutlined,
  FileTextOutlined,
  InboxOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import type { FormFieldConfig } from '@pages/clients/wizard/FormStep'
import FormStep from '@pages/clients/wizard/FormStep'
import { productLookups, productReferencePrefixes } from '@/services/api/productApi'
import { useAppDispatch } from '@redux/store'
import { createProduct, updateProduct } from '@redux/features/product'
import type { CreateProductInput, Product, ProductKind } from '@redux/features/product'

const { Text } = Typography

interface ProductFormProps {
  open: boolean
  onClose: () => void
  editingProduct?: Product | null
  asPage?: boolean // New prop to render as full page instead of drawer
}

const ProductForm: React.FC<ProductFormProps> = ({
  open,
  onClose,
  editingProduct,
  asPage = false,
}) => {
  const [form] = Form.useForm()
  const [messageApi, contextHolder] = message.useMessage()
  const dispatch = useAppDispatch()
  const [productType, setProductType] = React.useState<ProductKind>('PRODUCT')

  useEffect(() => {
    if (open) {
      if (editingProduct) {
        setProductType(editingProduct.type)
        form.setFieldsValue({
          reference: editingProduct.reference,
          designation: editingProduct.designation,
          categorie_id: String(editingProduct.categorie?.id ?? ''),
          prix_unitaire_ht: editingProduct.prix_unitaire_ht,
          unite_id: String(editingProduct.unite.id),
          tva_rate: String(editingProduct.tva_rate),
          fournisseur_id: editingProduct.fournisseur?.id
            ? String(editingProduct.fournisseur.id)
            : undefined,
          description_longue: editingProduct.description_longue,
          is_active: editingProduct.is_active,
          // Meta fields
          stock: editingProduct.meta?.stock,
          seuil_alerte: editingProduct.meta?.seuil_alerte,
          poids: editingProduct.meta?.poids,
          dimensions: editingProduct.meta?.dimensions,
          temps_execution: editingProduct.meta?.temps_execution,
          competence_requise: editingProduct.meta?.competence_requise,
          coefficient: editingProduct.meta?.coefficient,
        })
      } else {
        form.resetFields()
        setProductType('PRODUCT')
      }
    }
  }, [open, form, editingProduct])

  const generateReference = (type: ProductKind): string => {
    const prefix = productReferencePrefixes[type]
    const timestamp = Date.now().toString().slice(-6)
    return `${prefix}-${timestamp}`
  }

  const handleTypeChange = (newType: ProductKind) => {
    setProductType(newType)
    form.setFieldValue('reference', generateReference(newType))
    form.setFieldValue('type', newType)
  }

  const handleSubmit = async () => {
    try {
      const values = (await form.validateFields()) as Record<string, unknown>

      const payload: CreateProductInput = {
        reference: (values.reference as string) ?? generateReference(productType),
        designation: values.designation as string,
        type: productType,
        unite_id: Number(values.unite_id),
        prix_unitaire_ht: Number(values.prix_unitaire_ht),
        tva_rate: values.tva_rate ? Number(values.tva_rate) : 20,
        categorie_id: values.categorie_id ? Number(values.categorie_id) : null,
        fournisseur_id: values.fournisseur_id ? Number(values.fournisseur_id) : null,
        description_longue: values.description_longue as string | undefined,
        is_active: (values.is_active as boolean) ?? true,
        meta: {
          stock: values.stock as number | undefined,
          seuil_alerte: values.seuil_alerte as number | undefined,
          poids: values.poids as number | undefined,
          dimensions: values.dimensions as string | undefined,
          temps_execution: values.temps_execution as number | undefined,
          competence_requise: values.competence_requise as string | undefined,
          coefficient: values.coefficient as number | undefined,
        },
      }

      if (editingProduct) {
        await dispatch(updateProduct({ id: editingProduct.id, payload })).unwrap()
        messageApi.success('Produit mis à jour avec succès')
      } else {
        await dispatch(createProduct(payload)).unwrap()
        messageApi.success('Produit créé avec succès')
      }
      form.resetFields()
      onClose()
    } catch (error) {
      if (error && typeof error === 'object' && 'errorFields' in error) {
        messageApi.error('Veuillez corriger les erreurs dans le formulaire')
      } else {
        messageApi.error(
          `Erreur lors de ${editingProduct ? 'la mise à jour' : 'la création'} du produit`
        )
      }
    }
  }

  const basicFields: FormFieldConfig[] = [
    {
      name: 'reference',
      label: 'Référence',
      type: 'text',
      placeholder: generateReference(productType),
      helpText: 'Laissez vide pour génération automatique',
      colSize: 6,
    },
    {
      name: 'categorie_id',
      label: 'Catégorie',
      type: 'select',
      required: true,
      colSize: 6,
      options: productLookups.categories.map(cat => ({
        value: String(cat.id),
        label: cat.name,
      })),
    },
    {
      name: 'designation',
      label: 'Désignation',
      type: 'text',
      required: true,
      placeholder: 'Ex: Ciment gris CEM II/B 32,5 - Sac 25kg',
      colSize: 12,
    },
    {
      name: 'prix_unitaire_ht',
      label: 'Prix Unitaire HT',
      type: 'number',
      required: true,
      placeholder: '0.00',
      colSize: 4,
      componentProps: { min: 0, step: 0.01, addonAfter: '€' },
    },
    {
      name: 'unite_id',
      label: 'Unité de mesure',
      type: 'select',
      required: true,
      colSize: 4,
      options: productLookups.units.map(unit => ({
        value: String(unit.id),
        label: `${unit.code} - ${unit.label}`,
      })),
    },
    {
      name: 'tva_rate',
      label: 'Taux TVA',
      type: 'select',
      colSize: 4,
      options: [
        { value: '0', label: '0%' },
        { value: '5.5', label: '5,5%' },
        { value: '10', label: '10%' },
        { value: '20', label: '20%' },
      ],
    },
  ]

  const supplierFields: FormFieldConfig[] = [
    {
      name: 'fournisseur_id',
      label: 'Fournisseur',
      type: 'select',
      required: productType === 'PRODUCT',
      colSize: 12,
      options: productLookups.suppliers.map(sup => ({
        value: String(sup.id),
        label: sup.name,
      })),
    },
  ]

  const descriptionFields: FormFieldConfig[] = [
    {
      name: 'description_longue',
      label: 'Description détaillée',
      type: 'textarea',
      placeholder: 'Description complète du produit ou service...',
      colSize: 12,
      componentProps: { rows: 3 },
    },
  ]

  const productMetaFields: FormFieldConfig[] = [
    {
      name: 'stock',
      label: 'Stock actuel',
      type: 'number',
      colSize: 6,
      componentProps: { min: 0 },
    },
    {
      name: 'seuil_alerte',
      label: "Seuil d'alerte",
      type: 'number',
      colSize: 6,
      componentProps: { min: 0 },
    },
    {
      name: 'poids',
      label: 'Poids (kg)',
      type: 'number',
      colSize: 6,
      componentProps: { min: 0, step: 0.01 },
    },
    {
      name: 'dimensions',
      label: 'Dimensions (L×l×h)',
      type: 'text',
      placeholder: '2×1×0.5',
      colSize: 6,
    },
  ]

  const serviceMetaFields: FormFieldConfig[] = [
    {
      name: 'temps_execution',
      label: "Temps d'exécution estimé (heures)",
      type: 'number',
      colSize: 6,
      componentProps: { min: 0, step: 0.5 },
    },
    {
      name: 'competence_requise',
      label: 'Compétence requise',
      type: 'text',
      placeholder: 'Maçon N2',
      colSize: 6,
    },
    {
      name: 'coefficient',
      label: 'Coefficient de complexité',
      type: 'number',
      colSize: 6,
      componentProps: { min: 0, step: 0.1 },
    },
  ]

  // Page mode rendering
  const formContent = (
    <Form form={form} layout="vertical" initialValues={{ tva_rate: 20, is_active: true }}>
      {/* Type Selection - Redesigned for full page */}
      <Card
        bordered={false}
        style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
      >
        <div style={{ marginBottom: 24 }}>
          <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 8 }}>
            Type de produit
          </Text>
          <Text type="secondary" style={{ fontSize: 14 }}>
            Sélectionnez le type de produit à créer
          </Text>
        </div>
        <Radio.Group
          value={productType}
          onChange={e => handleTypeChange(e.target.value as ProductKind)}
          style={{ width: '100%' }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8}>
              <Radio
                value="PRODUCT"
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '20px',
                  border: productType === 'PRODUCT' ? '2px solid #1890ff' : '1px solid #d9d9d9',
                  borderRadius: 8,
                  background: productType === 'PRODUCT' ? '#e6f7ff' : '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                }}
              >
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <InboxOutlined style={{ fontSize: 32, color: '#1890ff' }} />
                  <Text strong style={{ fontSize: 15 }}>
                    Matériau / Produit
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Articles physiques avec gestion de stock
                  </Text>
                </Space>
              </Radio>
            </Col>
            <Col xs={24} sm={8}>
              <Radio
                value="SERVICE"
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '20px',
                  border: productType === 'SERVICE' ? '2px solid #1890ff' : '1px solid #d9d9d9',
                  borderRadius: 8,
                  background: productType === 'SERVICE' ? '#e6f7ff' : '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                }}
              >
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <ToolOutlined style={{ fontSize: 32, color: '#52c41a' }} />
                  <Text strong style={{ fontSize: 15 }}>
                    Main d'œuvre
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Services et prestations
                  </Text>
                </Space>
              </Radio>
            </Col>
            <Col xs={24} sm={8}>
              <Radio
                value="PACKAGE"
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '20px',
                  border: productType === 'PACKAGE' ? '2px solid #1890ff' : '1px solid #d9d9d9',
                  borderRadius: 8,
                  background: productType === 'PACKAGE' ? '#e6f7ff' : '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                }}
              >
                <Space direction="vertical" size={8} style={{ width: '100%' }}>
                  <AppstoreOutlined style={{ fontSize: 32, color: '#fa8c16' }} />
                  <Text strong style={{ fontSize: 15 }}>
                    Forfait
                  </Text>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    Groupement de produits/services
                  </Text>
                </Space>
              </Radio>
            </Col>
          </Row>
        </Radio.Group>
      </Card>

      {/* Basic Info */}
      <Card
        bordered={false}
        style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
      >
        <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
          <FileTextOutlined style={{ marginRight: 8 }} />
          Informations de base
        </Text>
        <FormStep fields={basicFields} />
      </Card>

      {/* Pricing */}
      <Card
        bordered={false}
        style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
      >
        <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
          <DollarOutlined style={{ marginRight: 8 }} />
          Prix et facturation
        </Text>
        <FormStep fields={basicFields.slice(3, 6)} />
      </Card>

      {/* Supplier (Product only) */}
      {productType === 'PRODUCT' && (
        <Card
          bordered={false}
          style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
        >
          <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
            <InboxOutlined style={{ marginRight: 8 }} />
            Fournisseur
          </Text>
          <FormStep fields={supplierFields} />
        </Card>
      )}

      {/* Description */}
      <Card
        bordered={false}
        style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
      >
        <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
          <FileTextOutlined style={{ marginRight: 8 }} />
          Description
        </Text>
        <FormStep fields={descriptionFields} />
      </Card>

      {/* Stock (Product only) */}
      {productType === 'PRODUCT' && (
        <Card
          bordered={false}
          style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
        >
          <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
            <InboxOutlined style={{ marginRight: 8 }} />
            Gestion de stock
          </Text>
          <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
            Informations logistiques et inventaire
          </Text>
          <FormStep fields={productMetaFields} />
        </Card>
      )}

      {/* Service Details (Service only) */}
      {productType === 'SERVICE' && (
        <Card
          bordered={false}
          style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
        >
          <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
            <ToolOutlined style={{ marginRight: 8 }} />
            Détails du service
          </Text>
          <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
            Compétences et temps d'exécution
          </Text>
          <FormStep fields={serviceMetaFields} />
        </Card>
      )}

      {/* Active Status */}
      <Card
        bordered={false}
        style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
      >
        <Form.Item name="is_active" valuePropName="checked" style={{ marginBottom: 0 }}>
          <Space align="start">
            <Switch defaultChecked />
            <div>
              <div style={{ fontWeight: 500 }}>Activer ce produit</div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Les produits actifs sont visibles dans les devis et factures
              </Text>
            </div>
          </Space>
        </Form.Item>
      </Card>

      {/* Submit Buttons (Page mode only) */}
      <Card bordered={false} style={{ boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}>
        <Space>
          <Button type="primary" size="large" onClick={handleSubmit}>
            {editingProduct ? 'Mettre à jour' : 'Créer le produit'}
          </Button>
          <Button size="large" onClick={onClose}>
            Annuler
          </Button>
        </Space>
      </Card>
    </Form>
  )

  // Render based on mode
  if (asPage) {
    return (
      <>
        {contextHolder}
        {formContent}
      </>
    )
  }

  // Drawer mode
  return (
    <>
      {contextHolder}
      <Drawer
        title={editingProduct ? 'Modifier le produit' : 'Créer un produit'}
        width={720}
        onClose={onClose}
        open={open}
        styles={{ body: { paddingBottom: 80 } }}
        extra={
          <Space>
            <Button onClick={onClose}>Annuler</Button>
            <Button type="primary" onClick={handleSubmit}>
              {editingProduct ? 'Mettre à jour' : 'Créer'}
            </Button>
          </Space>
        }
      >
        {formContent}
      </Drawer>
    </>
  )
}

export default ProductForm
