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
  Typography,
  Spin,
  theme,
  Flex,
} from 'antd'
import {
  UploadOutlined,
  BankOutlined,
  EnvironmentOutlined,
  SafetyOutlined,
  DollarOutlined,
  SettingOutlined,
  PhoneOutlined,
  MailOutlined,
  GlobalOutlined,
  MobileOutlined,
  HomeOutlined,
  IdcardOutlined,
  CreditCardOutlined,
  PercentageOutlined,
  PictureOutlined,
  FilePdfOutlined,
  FileProtectOutlined,
  LockOutlined,
  BgColorsOutlined,
  CheckCircleFilled,
  SunOutlined,
  LayoutOutlined,
  DesktopOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useSettingsActions, useSettingsForm } from '../hooks'
import PdfTemplateEditor from './PdfTemplateEditor'
import { usePermission } from '@services/auth'
import { useThemeSwitcher } from '@/shared/layouts-components/theme/ThemeSwitcherContext'

const { Text } = Typography

const CompanySettingsForm: React.FC = () => {
  const { token } = theme.useToken()
  const {
    data: settings,
    isLoading: loading,
    isSaving: saving,
    error,
  } = useSelector((state: RootState) => state.settings)

  const { handleFetch, handleCreate, handleUpdate } = useSettingsActions()
  const { form, logoFile, logoPreviewUrl, handleLogoUpload } = useSettingsForm(settings)
  const { openThemeSwitcher } = useThemeSwitcher()

  const [activeTab, setActiveTab] = React.useState(() =>
    typeof window !== 'undefined' && window.location.hash === '#theme' ? 'appearance' : 'company'
  )

  const sectionCardStyle: React.CSSProperties = {
    marginBottom: 16,
    borderRadius: token.borderRadiusLG,
    borderColor: token.colorBorderSecondary,
    boxShadow: token.boxShadowTertiary,
  }

  // Check permission to edit settings
  const canEdit = usePermission('edit', 'settings')

  React.useEffect(() => {
    void handleFetch()
  }, [])

  React.useEffect(() => {
    if (window.location.hash === '#theme') {
      setActiveTab('appearance')
      openThemeSwitcher()
    }
  }, [openThemeSwitcher])

  const handleSubmit = async (values: typeof settings) => {
    if (!canEdit) return // Extra safety check

    if (values) {
      if (!logoFile && settings?.info?.logoUrl) {
        values.info = {
          ...values.info,
          logoUrl: settings.info.logoUrl,
        }
      }

      if (settings?.id) {
        await handleUpdate(values, logoFile)
      } else {
        await handleCreate(values, logoFile)
      }
    }
  }

  if (loading) {
    return (
      <div className="erp-page-shell" style={{ padding: '48px 0', textAlign: 'center' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24}>
        <Card
          title={
            <Space>
              <SettingOutlined style={{ fontSize: 20, color: token.colorPrimary }} />
              <span>Paramètres de l'Entreprise</span>
            </Space>
          }
          extra={
            canEdit ? (
              <Button
                type="primary"
                size="large"
                onClick={() => form.submit()}
                loading={saving}
                icon={<SettingOutlined />}
              >
                Enregistrer
              </Button>
            ) : (
              <Space>
                <LockOutlined style={{ color: token.colorTextSecondary }} />
                <span style={{ color: token.colorTextSecondary }}>Lecture seule</span>
              </Space>
            )
          }
          style={{
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
            boxShadow: token.boxShadowSecondary,
          }}
        >
          {!canEdit && (
            <Alert
              message="Accès en lecture seule"
              description="Vous n'avez pas les permissions nécessaires pour modifier les paramètres. Seuls les administrateurs peuvent effectuer des modifications."
              type="info"
              showIcon
              icon={<LockOutlined />}
              style={{ marginBottom: 16 }}
            />
          )}

          {error && !/404|not found|aucun param/i.test(error) && (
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
            className="erp-settings-form"
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={settings ?? undefined}
            disabled={!canEdit}
          >
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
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
                              <BankOutlined style={{ color: token.colorPrimary }} />
                              <span>Informations de Base</span>
                            </Space>
                          }
                          size="small"
                          style={sectionCardStyle}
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

                            <Col xs={24} sm={12}>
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

                            <Col xs={24} sm={12} md={6}>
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

                            <Col xs={24} sm={12} md={6}>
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

                            <Col xs={24} sm={12} md={6}>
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
                                  defaultValue="MAD"
                                  options={[{ value: 'MAD', label: 'MAD - Dirham Marocain' }]}
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={6}>
                              <Form.Item
                                name={['tax', 'currencySymbol']}
                                label={
                                  <Space>
                                    <DollarOutlined />
                                    <span>Symbole de Devise</span>
                                  </Space>
                                }
                              >
                                <Input placeholder="DH" size="large" defaultValue="DH" />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card
                          title={
                            <Space>
                              <EnvironmentOutlined style={{ color: token.colorSuccess }} />
                              <span>Adresse</span>
                            </Space>
                          }
                          size="small"
                          style={sectionCardStyle}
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
                                  defaultActiveFirstOption={true}
                                  size="large"
                                  options={[
                                    { value: 'Maroc', label: 'Maroc' },
                                    { value: 'France', label: 'France' },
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
                              <PictureOutlined style={{ color: token.colorInfo }} />
                              <span>Logo de l'Entreprise</span>
                            </Space>
                          }
                          size="small"
                          style={sectionCardStyle}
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
                                    onError={e => {
                                      // Hide broken image and show upload prompt
                                      e.currentTarget.style.display = 'none'
                                      console.warn('Logo failed to load, file may not exist')
                                    }}
                                  />
                                </div>
                              ) : (
                                <div>
                                  <UploadOutlined
                                    style={{ fontSize: 32, color: token.colorPrimary }}
                                  />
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
                              <SafetyOutlined style={{ color: token.colorWarning }} />
                              <span>Identifiants Légaux</span>
                            </Space>
                          }
                          size="small"
                          style={sectionCardStyle}
                        >
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'ice']}
                                label={
                                  <Space>
                                    <IdcardOutlined />
                                    <span>Identifiant commun de l'entreprise</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: 'Le numéro I.C.E est requis' }]}
                              >
                                <Input
                                  placeholder="Numéro ICE (15 chiffres)"
                                  size="large"
                                  maxLength={15}
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'rc']}
                                label={
                                  <Space>
                                    <IdcardOutlined />
                                    <span>RC (Registre de Commerce)</span>
                                  </Space>
                                }
                                rules={[{ required: true, message: 'Le numéro R.C est requis' }]}
                              >
                                <Input placeholder="Registre de Commerce" size="large" />
                              </Form.Item>
                            </Col>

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
                                  defaultValue={20}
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
                              <CreditCardOutlined style={{ color: token.colorInfo }} />
                              <span>Coordonnées Bancaires</span>
                            </Space>
                          }
                          size="small"
                          style={sectionCardStyle}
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
                  key: 'pdf-template',
                  label: (
                    <span>
                      <FilePdfOutlined />
                      <span style={{ marginLeft: 8 }}>Template PDF</span>
                    </span>
                  ),
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Form.Item name="pdfTemplate">
                          <PdfTemplateEditor form={form} initialValues={settings?.pdfTemplate} />
                        </Form.Item>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'appearance',
                  label: (
                    <span>
                      <BgColorsOutlined />
                      <span style={{ marginLeft: 8 }}>Apparence</span>
                    </span>
                  ),
                  children: (
                    <Card
                      size="small"
                      style={{ ...sectionCardStyle, borderStyle: 'none', boxShadow: 'none' }}
                    >
                      <Row gutter={[24, 24]} align="middle">
                        <Col xs={24} lg={15} xl={16}>
                          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                            <div>
                              <Typography.Title
                                level={4}
                                style={{ marginTop: 0, marginBottom: 8, fontSize: 18 }}
                              >
                                Thème & disposition
                              </Typography.Title>
                              <Typography.Paragraph
                                type="secondary"
                                style={{ marginBottom: 0, maxWidth: 560 }}
                              >
                                Les réglages visuels (couleurs, menu, mode clair / sombre, mise en
                                page) se configurent dans le panneau <strong>Switcher</strong>, le
                                même outil qu’en haut de l’application. Rien n’est enregistré dans
                                ce formulaire : tout s’applique tout de suite et est mémorisé sur
                                votre navigateur.
                              </Typography.Paragraph>
                            </div>
                            <Flex
                              vertical
                              gap={10}
                              style={{
                                padding: '12px 14px',
                                borderRadius: token.borderRadiusLG,
                                background: token.colorFillAlter,
                                border: `1px solid ${token.colorBorderSecondary}`,
                                maxWidth: 560,
                              }}
                            >
                              {[
                                {
                                  icon: <BgColorsOutlined style={{ color: token.colorPrimary }} />,
                                  text: 'Couleur d’accent et thème général',
                                },
                                {
                                  icon: <SunOutlined style={{ color: token.colorWarning }} />,
                                  text: 'Mode clair, sombre ou suivant le système',
                                },
                                {
                                  icon: <DesktopOutlined style={{ color: token.colorInfo }} />,
                                  text: 'Arrière-plans, styles de page et blocs',
                                },
                                {
                                  icon: <LayoutOutlined style={{ color: token.colorSuccess }} />,
                                  text: 'Menu (vertical, icône, position), en-tête et direction',
                                },
                              ].map((row, i) => (
                                <Flex key={i} align="start" gap={10}>
                                  <CheckCircleFilled
                                    style={{
                                      color: token.colorSuccess,
                                      fontSize: 14,
                                      marginTop: 3,
                                    }}
                                  />
                                  <span style={{ display: 'flex', gap: 8, flex: 1 }}>
                                    {row.icon}
                                    <Text style={{ fontSize: 14 }}>{row.text}</Text>
                                  </span>
                                </Flex>
                              ))}
                            </Flex>
                            <div>
                              <Button
                                type="primary"
                                size="large"
                                icon={<BgColorsOutlined />}
                                onClick={openThemeSwitcher}
                              >
                                Ouvrir le panneau de personnalisation
                              </Button>
                              <Text
                                type="secondary"
                                style={{ display: 'block', marginTop: 10, fontSize: 12 }}
                              >
                                Le panneau s’ouvre à <strong>droite</strong> (comme un tiroir).
                                Fermez-le ou recliquez sur le raccourci thème de la barre supérieure
                                pour le revoir.
                              </Text>
                            </div>
                          </Space>
                        </Col>
                        <Col xs={24} lg={9} xl={8}>
                          <div
                            style={{
                              textAlign: 'center',
                              padding: '20px 16px',
                              borderRadius: token.borderRadiusLG,
                              background: `linear-gradient(180deg, ${token.colorFillAlter} 0%, ${token.colorBgContainer} 100%)`,
                              border: `1px solid ${token.colorBorderSecondary}`,
                            }}
                          >
                            <div
                              style={{
                                width: 72,
                                height: 72,
                                margin: '0 auto 12px',
                                borderRadius: '50%',
                                background: token.colorPrimaryBg,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              <BgColorsOutlined
                                style={{ fontSize: 32, color: token.colorPrimary }}
                              />
                            </div>
                            <Text strong style={{ display: 'block', marginBottom: 4 }}>
                              Aperçu en direct
                            </Text>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                              Chaque changement est visible immédiatement sur l’écran actuel, sans
                              recharger la page.
                            </Text>
                          </div>
                        </Col>
                      </Row>
                    </Card>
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
