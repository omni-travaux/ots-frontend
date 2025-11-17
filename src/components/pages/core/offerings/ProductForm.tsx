import React, { useEffect } from 'react'
import { Button, Card, Drawer, Form, message, Radio, Space, Switch, Typography } from 'antd'
import {
  AppstoreOutlined,
  DollarOutlined,
  FileTextOutlined,
  InboxOutlined,
  ToolOutlined,
} from '@ant-design/icons'
import type { FormFieldConfig } from '@components/pages/core/crm/wizard/FormStep'
import FormStep from '@components/pages/core/crm/wizard/FormStep'
import { productLookups, productReferencePrefixes } from '@/services/api/productApi'
import { useAppDispatch } from '@redux/store'
import { createProduct, updateProduct } from '@redux/slices/productSlice'
import type { CreateProductInput, Product, ProductKind } from '@redux/slices/productTypes'

const { Text } = Typography

interface ProductFormProps {
  open: boolean
  onClose: () => void
  editingProduct?: Product | null
}

const ProductForm: React.FC<ProductFormProps> = ({ open, onClose, editingProduct }) => {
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

  return (
    <>
      {contextHolder}
      <Drawer
        title={
          <Space>
            <AppstoreOutlined style={{ fontSize: 20, color: '#1890ff' }} />
            <span>
              {editingProduct ? 'Modifier le produit/service' : 'Ajouter un produit/service'}
            </span>
          </Space>
        }
        width={780}
        open={open}
        onClose={onClose}
        styles={{
          body: { paddingBottom: 80, background: '#f5f5f5' },
        }}
        footer={
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={onClose} size="large">
                Annuler
              </Button>
              <Button type="primary" onClick={handleSubmit} size="large">
                {editingProduct ? 'Mettre à jour' : 'Enregistrer'}
              </Button>
            </Space>
          </div>
        }
      >
        <Form form={form} layout="vertical" initialValues={{ tva_rate: 20, is_active: true }}>
          {/* Type Selection */}
          <Card
            bordered={false}
            style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
          >
            <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
              <AppstoreOutlined style={{ marginRight: 8 }} />
              Type d'offre
            </Text>
            <Radio.Group
              value={productType}
              onChange={e => handleTypeChange(e.target.value as ProductKind)}
              style={{ width: '100%' }}
            >
              <Space direction="vertical" style={{ width: '100%', gap: 12 }}>
                <Radio
                  value="PRODUCT"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d9d9d9',
                    borderRadius: 8,
                    background: productType === 'PRODUCT' ? '#e6f7ff' : '#fff',
                  }}
                >
                  <Space>
                    <InboxOutlined style={{ fontSize: 18 }} />
                    <div>
                      <div style={{ fontWeight: 500 }}>Matériau / Produit</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Articles physiques avec gestion de stock
                      </Text>
                    </div>
                  </Space>
                </Radio>
                <Radio
                  value="SERVICE"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d9d9d9',
                    borderRadius: 8,
                    background: productType === 'SERVICE' ? '#e6f7ff' : '#fff',
                  }}
                >
                  <Space>
                    <ToolOutlined style={{ fontSize: 18 }} />
                    <div>
                      <div style={{ fontWeight: 500 }}>Main d'œuvre</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Services et prestations
                      </Text>
                    </div>
                  </Space>
                </Radio>
                <Radio
                  value="PACKAGE"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    border: '1px solid #d9d9d9',
                    borderRadius: 8,
                    background: productType === 'PACKAGE' ? '#e6f7ff' : '#fff',
                  }}
                >
                  <Space>
                    <AppstoreOutlined style={{ fontSize: 18 }} />
                    <div>
                      <div style={{ fontWeight: 500 }}>Forfait</div>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        Groupement de produits/services
                      </Text>
                    </div>
                  </Space>
                </Radio>
              </Space>
            </Radio.Group>
          </Card>

          {/* Basic Information */}
          <Card
            bordered={false}
            style={{ marginBottom: 20, boxShadow: '0 1px 2px 0 rgba(0,0,0,0.03)' }}
          >
            <Text strong style={{ fontSize: 15, marginBottom: 16, display: 'block' }}>
              <FileTextOutlined style={{ marginRight: 8 }} />
              Informations générales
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
              Tarification
            </Text>
            <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
              Configurez les prix et unités de mesure
            </Text>
            <FormStep fields={basicFields.slice(3, 6)} />
          </Card>

          {/* Supplier (PRODUCT only) */}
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

          {/* Product Meta (PRODUCT only) */}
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

          {/* Service Meta (SERVICE only) */}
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

          {/* Status */}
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
        </Form>
      </Drawer>
    </>
  )
}

export default ProductForm
