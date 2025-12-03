import React from 'react'
import {
  Form,
  Input,
  InputNumber,
  Select,
  Tabs,
  Card,
  Upload,
  Button,
  Alert,
  Row,
  Col,
  Space,
  Tag,
} from 'antd'
import type { SelectProps } from 'antd'
import {
  UploadOutlined,
  BankOutlined,
  EnvironmentOutlined,
  SafetyOutlined,
  DollarOutlined,
  SettingOutlined,
  FileTextOutlined,
  PhoneOutlined,
  MailOutlined,
  GlobalOutlined,
  MobileOutlined,
  HomeOutlined,
  IdcardOutlined,
  CreditCardOutlined,
  PercentageOutlined,
  FileProtectOutlined,
  PictureOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useSettingsActions, useSettingsForm } from '../hooks'

const { TextArea } = Input

const paymentMethodOptions: SelectProps['options'] = [
  { value: 'Virement bancaire', label: 'Virement bancaire' },
  { value: 'Chèque', label: 'Chèque' },
  { value: 'Espèces', label: 'Espèces' },
  { value: 'Carte bancaire', label: 'Carte bancaire' },
  { value: 'Prélèvement automatique', label: 'Prélèvement automatique' },
  { value: 'Traite', label: 'Traite' },
  { value: 'Lettre de change', label: 'Lettre de change' },
]

const paymentMethodTagRender: SelectProps['tagRender'] = props => {
  const { label, closable, onClose } = props
  const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
    event.preventDefault()
    event.stopPropagation()
  }
  return (
    <Tag
      color="blue"
      onMouseDown={onPreventMouseDown}
      closable={closable}
      onClose={onClose}
      style={{ marginInlineEnd: 4 }}
    >
      {label}
    </Tag>
  )
}

const CompanySettingsForm: React.FC = () => {
  const {
    data: settings,
    isLoading: loading,
    isSaving: saving,
    error,
  } = useSelector((state: RootState) => state.settings)

  const { handleFetch, handleCreate, handleUpdate } = useSettingsActions()
  const { form, logoFile, logoPreviewUrl, handleLogoUpload } = useSettingsForm(settings)

  React.useEffect(() => {
    void handleFetch()
  }, [])

  const handleSubmit = async (values: typeof settings) => {
    if (values) {
      if (settings?.id) {
        await handleUpdate(values, logoFile)
      } else {
        await handleCreate(values, logoFile)
      }
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24}>
        <Card
          title={
            <Space>
              <SettingOutlined style={{ fontSize: '20px', color: '#1890ff' }} />
              <span>Paramètres de l'Entreprise</span>
            </Space>
          }
          extra={
            <Button
              type="primary"
              size="large"
              onClick={() => form.submit()}
              loading={saving}
              icon={<SettingOutlined />}
            >
              Enregistrer
            </Button>
          }
          style={{ borderRadius: '8px' }}
        >
          {error && (
            <Alert
              message="Erreur"
              description={error}
              type="error"
              closable
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={settings ?? undefined}
          >
            <Tabs
              defaultActiveKey="company"
              items={[
                {
                  key: 'company',
                  label: (
                    <span>
                      <BankOutlined />
                      <span style={{ marginLeft: 8 }}>Entreprise</span>
                    </span>
                  ),
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <BankOutlined style={{ color: '#1890ff' }} />
                              <span>Informations de Base</span>
                            </Space>
                          }
                          size="small"
                          style={{ marginBottom: 16 }}
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['info', 'companyName']}
                                label={
                                  <Space>
                                    <BankOutlined />
                                    <span>Nom de l'Entreprise</span>
                                  </Space>
                                }
                                rules={[
                                  { required: true, message: "Le nom de l'entreprise est requis" },
                                ]}
                              >
                                <Input placeholder="Entrez le nom de l'entreprise" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['info', 'legalForm']}
                                label={
                                  <Space>
                                    <IdcardOutlined />
                                    <span>Forme Juridique</span>
                                  </Space>
                                }
                              >
                                <Select
                                  placeholder="Sélectionnez la forme juridique"
                                  size="large"
                                  options={[
                                    { value: 'SARL', label: 'SARL' },
                                    { value: 'SA', label: 'SA' },
                                    { value: 'SAS', label: 'SAS' },
                                    { value: 'SARL AU', label: 'SARL AU' },
                                    { value: 'Auto-entrepreneur', label: 'Auto-entrepreneur' },
                                  ]}
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['info', 'shareCapital']}
                                label={
                                  <Space>
                                    <DollarOutlined />
                                    <span>Capital Social</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Ex: 100000 MAD" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['contact', 'email']}
                                label={
                                  <Space>
                                    <MailOutlined />
                                    <span>Email</span>
                                  </Space>
                                }
                                rules={[
                                  { required: true, message: "L'email est requis" },
                                  { type: 'email', message: 'Veuillez entrer un email valide' },
                                ]}
                              >
                                <Input placeholder="contact@entreprise.ma" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['contact', 'phone']}
                                label={
                                  <Space>
                                    <PhoneOutlined />
                                    <span>Téléphone</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: 'Le téléphone est requis' }]}
                              >
                                <Input placeholder="+212 5xx xxx xxx" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['contact', 'mobilePhone']}
                                label={
                                  <Space>
                                    <MobileOutlined />
                                    <span>Téléphone Mobile</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="+212 6xx xxx xxx" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['contact', 'website']}
                                label={
                                  <Space>
                                    <GlobalOutlined />
                                    <span>Site Web</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="https://entreprise.ma" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['tax', 'currency']}
                                label={
                                  <Space>
                                    <DollarOutlined />
                                    <span>Devise</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: 'La devise est requise' }]}
                              >
                                <Select
                                  placeholder="Sélectionnez la devise"
                                  size="large"
                                  options={[
                                    { value: 'MAD', label: 'MAD - Dirham Marocain' },
                                    { value: 'EUR', label: 'EUR - Euro' },
                                    { value: 'USD', label: 'USD - Dollar US' },
                                  ]}
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['tax', 'currencySymbol']}
                                label={
                                  <Space>
                                    <DollarOutlined />
                                    <span>Symbole de Devise</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="DH" size="large" />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <EnvironmentOutlined style={{ color: '#52c41a' }} />
                              <span>Adresse</span>
                            </Space>
                          }
                          size="small"
                          style={{ marginBottom: 16 }}
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24}>
                              <Form.Item
                                name={['address', 'line1']}
                                label={
                                  <Space>
                                    <HomeOutlined />
                                    <span>Adresse Ligne 1</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: "L'adresse est requise" }]}
                              >
                                <Input placeholder="Numéro et rue" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24}>
                              <Form.Item
                                name={['address', 'line2']}
                                label={
                                  <Space>
                                    <HomeOutlined />
                                    <span>Adresse Ligne 2</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Complément d'adresse" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['address', 'city']}
                                label={
                                  <Space>
                                    <EnvironmentOutlined />
                                    <span>Ville</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: 'La ville est requise' }]}
                              >
                                <Input placeholder="Ville" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['address', 'postalCode']}
                                label={
                                  <Space>
                                    <MailOutlined />
                                    <span>Code Postal</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Code postal" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['address', 'country']}
                                label={
                                  <Space>
                                    <GlobalOutlined />
                                    <span>Pays</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: 'Le pays est requis' }]}
                              >
                                <Select
                                  placeholder="Sélectionnez le pays"
                                  showSearch
                                  size="large"
                                  options={[
                                    { value: 'Maroc', label: 'Maroc' },
                                    { value: 'France', label: 'France' },
                                    { value: 'Espagne', label: 'Espagne' },
                                  ]}
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <PictureOutlined style={{ color: '#722ed1' }} />
                              <span>Logo de l'Entreprise</span>
                            </Space>
                          }
                          size="small"
                        >
                          <Form.Item label="Télécharger le Logo">
                            <Upload
                              beforeUpload={handleLogoUpload}
                              maxCount={1}
                              listType="picture-card"
                              accept="image/*"
                              showUploadList={false}
                            >
                              {logoPreviewUrl ? (
                                <div
                                  style={{ position: 'relative', width: '100%', height: '100%' }}
                                >
                                  <img
                                    src={logoPreviewUrl}
                                    alt="Logo"
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                  />
                                </div>
                              ) : (
                                <div>
                                  <UploadOutlined style={{ fontSize: 32, color: '#1890ff' }} />
                                  <div style={{ marginTop: 8 }}>Télécharger</div>
                                </div>
                              )}
                            </Upload>
                          </Form.Item>
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'legal',
                  label: (
                    <span>
                      <SafetyOutlined />
                      <span style={{ marginLeft: 8 }}>Légal & Fiscal</span>
                    </span>
                  ),
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <SafetyOutlined style={{ color: '#fa8c16' }} />
                              <span>Identifiants Légaux</span>
                            </Space>
                          }
                          size="small"
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'taxId']}
                                label={
                                  <Space>
                                    <IdcardOutlined />
                                    <span>IF (Identifiant Fiscal)</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Numéro IF" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'patent']}
                                label={
                                  <Space>
                                    <FileProtectOutlined />
                                    <span>TP (Taxe Professionnelle/Patente)</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Numéro TP" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'socialSecurity']}
                                label={
                                  <Space>
                                    <SafetyOutlined />
                                    <span>CNSS (Caisse Nationale de Sécurité Sociale)</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Numéro CNSS" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['tax', 'defaultVat']}
                                label={
                                  <Space>
                                    <PercentageOutlined />
                                    <span>TVA par Défaut (%)</span>
                                  </Space>
                                }
                              >
                                <InputNumber
                                  min={0}
                                  max={100}
                                  style={{ width: '100%' }}
                                  placeholder="20"
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'banking',
                  label: (
                    <span>
                      <CreditCardOutlined />
                      <span style={{ marginLeft: 8 }}>Bancaire</span>
                    </span>
                  ),
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <CreditCardOutlined style={{ color: '#13c2c2' }} />
                              <span>Coordonnées Bancaires</span>
                            </Space>
                          }
                          size="small"
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['banking', 'bankName']}
                                label={
                                  <Space>
                                    <BankOutlined />
                                    <span>Nom de la Banque</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Nom de la banque" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['banking', 'accountNumber']}
                                label={
                                  <Space>
                                    <CreditCardOutlined />
                                    <span>Numéro de Compte</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Numéro de compte bancaire" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['banking', 'rib']}
                                label={
                                  <Space>
                                    <CreditCardOutlined />
                                    <span>RIB</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Relevé d'Identité Bancaire" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['banking', 'swiftBic']}
                                label={
                                  <Space>
                                    <GlobalOutlined />
                                    <span>SWIFT/BIC</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="Code SWIFT/BIC" size="large" />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'documents',
                  label: (
                    <span>
                      <FileTextOutlined />
                      <span style={{ marginLeft: 8 }}>Documents</span>
                    </span>
                  ),
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <FileTextOutlined style={{ color: '#1890ff' }} />
                              <span>Numérotation Documents</span>
                            </Space>
                          }
                          size="small"
                          style={{ marginBottom: 16 }}
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'quotePrefix']}
                                label={
                                  <Space>
                                    <FileTextOutlined />
                                    <span>Préfixe Devis</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="DV-" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'nextQuoteNumber']}
                                label="Numéro Devis Suivant"
                              >
                                <InputNumber
                                  min={1}
                                  style={{ width: '100%' }}
                                  placeholder="1001"
                                  size="large"
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'invoicePrefix']}
                                label={
                                  <Space>
                                    <FileTextOutlined />
                                    <span>Préfixe Facture</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="FC-" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'nextInvoiceNumber']}
                                label="Numéro Facture Suivant"
                              >
                                <InputNumber
                                  min={1}
                                  style={{ width: '100%' }}
                                  placeholder="1001"
                                  size="large"
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'deliveryPrefix']}
                                label={
                                  <Space>
                                    <FileTextOutlined />
                                    <span>Préfixe Bon de Livraison</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="BL-" size="large" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'nextDeliveryNumber']}
                                label="Numéro BL Suivant"
                              >
                                <InputNumber
                                  min={1}
                                  style={{ width: '100%' }}
                                  placeholder="1001"
                                  size="large"
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <DollarOutlined style={{ color: '#52c41a' }} />
                              <span>Conditions de Paiement</span>
                            </Space>
                          }
                          size="small"
                          style={{ marginBottom: 16 }}
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                              <Form.Item
                                name={['payment', 'paymentTerms']}
                                label="Conditions de Paiement"
                              >
                                <TextArea rows={3} placeholder="Ex: Paiement à 30 jours net" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} md={12}>
                              <Form.Item
                                name={['payment', 'paymentMethods']}
                                label={
                                  <Space>
                                    <CreditCardOutlined />
                                    <span>Modalités de Paiement</span>
                                  </Space>
                                }
                              >
                                <Select
                                  mode="multiple"
                                  size="large"
                                  tagRender={paymentMethodTagRender}
                                  placeholder="Sélectionnez les modalités de paiement"
                                  style={{ width: '100%' }}
                                  options={paymentMethodOptions}
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <FileProtectOutlined style={{ color: '#fa8c16' }} />
                              <span>Mentions et Notes</span>
                            </Space>
                          }
                          size="small"
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24}>
                              <Form.Item name={['documents', 'legalNotice']} label="Mention Légale">
                                <TextArea
                                  rows={4}
                                  placeholder="Mentions légales à afficher sur les documents"
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
              ]}
            />
          </Form>
        </Card>
      </Col>
    </Row>
  )
}

export default CompanySettingsForm
