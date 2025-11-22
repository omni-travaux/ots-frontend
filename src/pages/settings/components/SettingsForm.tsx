import React from 'react'
import { Form, Input, InputNumber, Select, Tabs, Card, Upload, Button, Alert, Row, Col } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store.tsx'
import { useSettingsActions, useSettingsForm } from '../hooks'

const { TextArea } = Input

const CompanySettingsForm: React.FC = () => {
  const {
    data: settings,
    isLoading: loading,
    isSaving: saving,
    error,
  } = useSelector((state: RootState) => state.settings)
  
  const { handleFetch, handleUpdate } = useSettingsActions()
  const { form, handleLogoUpload } = useSettingsForm(settings)

  React.useEffect(() => {
    void handleFetch()
  }, [])

  const handleSubmit = async (values: typeof settings) => {
    if (values) {
      await handleUpdate(values)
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
          title="Paramètres de l'Entreprise"
          extra={
            <Button type="primary" onClick={() => form.submit()} loading={saving}>
              Enregistrer
            </Button>
          }
        >
          {error && (
            <Alert
              message="Erreur"
              description={error}
              type="error"
              closable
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
                  label: 'Informations Entreprise',
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card title="Informations de Base" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['info', 'nom_entreprise']}
                                label="Nom de l'Entreprise"
                                rules={[
                                  { required: true, message: "Le nom de l'entreprise est requis" },
                                ]}
                              >
                                <Input placeholder="Entrez le nom de l'entreprise" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['info', 'forme_juridique']} label="Forme Juridique">
                                <Select
                                  placeholder="Sélectionnez la forme juridique"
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
                              <Form.Item name={['info', 'capital_social']} label="Capital Social">
                                <Input placeholder="Ex: 100000" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['contact', 'email']}
                                label="Email"
                                rules={[
                                  { required: true, message: "L'email est requis" },
                                  { type: 'email', message: 'Veuillez entrer un email valide' },
                                ]}
                              >
                                <Input placeholder="contact@entreprise.ma" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['contact', 'telephone']}
                                label="Téléphone"
                                rules={[{ required: true, message: 'Le téléphone est requis' }]}
                              >
                                <Input placeholder="+212 5xx xxx xxx" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['contact', 'telephone_mobile']}
                                label="Téléphone Mobile"
                              >
                                <Input placeholder="+212 6xx xxx xxx" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item name={['contact', 'fax']} label="Fax">
                                <Input placeholder="+212 5xx xxx xxx" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['contact', 'site_web']} label="Site Web">
                                <Input placeholder="https://entreprise.ma" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['tax', 'devise']}
                                label="Devise"
                                rules={[{ required: true, message: 'La devise est requise' }]}
                              >
                                <Select
                                  placeholder="Sélectionnez la devise"
                                  options={[
                                    { value: 'MAD', label: 'MAD - Dirham Marocain' },
                                    { value: 'EUR', label: 'EUR - Euro' },
                                    { value: 'USD', label: 'USD - Dollar US' },
                                  ]}
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item name={['tax', 'devise_symbole']} label="Symbole de Devise">
                                <Input placeholder="DH" />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card title="Adresse" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24}>
                              <Form.Item
                                name={['address', 'ligne1']}
                                label="Adresse Ligne 1"
                                rules={[{ required: true, message: "L'adresse est requise" }]}
                              >
                                <Input placeholder="Numéro et rue" />
                              </Form.Item>
                            </Col>

                            <Col xs={24}>
                              <Form.Item name={['address', 'ligne2']} label="Adresse Ligne 2">
                                <Input placeholder="Complément d'adresse" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['address', 'ville']}
                                label="Ville"
                                rules={[{ required: true, message: 'La ville est requise' }]}
                              >
                                <Input placeholder="Ville" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item name={['address', 'code_postal']} label="Code Postal">
                                <Input placeholder="Code postal" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['address', 'pays']}
                                label="Pays"
                                rules={[{ required: true, message: 'Le pays est requis' }]}
                              >
                                <Select
                                  placeholder="Sélectionnez le pays"
                                  showSearch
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
                        <Card title="Logo de l'Entreprise" size="small">
                          <Form.Item label="Télécharger le Logo">
                            <Upload
                              beforeUpload={handleLogoUpload}
                              maxCount={1}
                              listType="picture"
                              accept="image/*"
                              fileList={[]}
                            >
                              <Button icon={<UploadOutlined />}>Cliquez pour télécharger</Button>
                            </Upload>
                          </Form.Item>
                          {form.getFieldValue(['info', 'logo_url']) && (
                            <div style={{ marginTop: 16 }}>
                              <img
                                src={form.getFieldValue(['info', 'logo_url'])}
                                alt="Logo de l'entreprise"
                                style={{ maxWidth: 200, maxHeight: 100, objectFit: 'contain' }}
                              />
                            </div>
                          )}
                        </Card>
                      </Col>
                    </Row>
                  ),
                },
                {
                  key: 'legal',
                  label: 'Identifiants Légaux',
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card title="Identifiants Marocains" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'ice']}
                                label="ICE (Identifiant Commun de l'Entreprise)"
                              >
                                <Input placeholder="Numéro ICE" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['legal', 'rc']} label="RC (Registre de Commerce)">
                                <Input placeholder="Numéro RC" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['legal', 'if']} label="IF (Identifiant Fiscal)">
                                <Input placeholder="Numéro IF" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'tp']}
                                label="TP (Taxe Professionnelle/Patente)"
                              >
                                <Input placeholder="Numéro TP" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['legal', 'cnss']}
                                label="CNSS (Caisse Nationale de Sécurité Sociale)"
                              >
                                <Input placeholder="Numéro CNSS" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item
                                name={['tax', 'tva_par_defaut']}
                                label="TVA par Défaut (%)"
                              >
                                <Input placeholder="20" />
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
                  label: 'Informations Bancaires',
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card title="Coordonnées Bancaires" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12}>
                              <Form.Item name={['banking', 'bank_name']} label="Nom de la Banque">
                                <Input placeholder="Nom de la banque" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['banking', 'bank_agency']} label="Agence">
                                <Input placeholder="Nom de l'agence" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['banking', 'rib']} label="RIB">
                                <Input placeholder="Relevé d'Identité Bancaire" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['banking', 'iban']} label="IBAN">
                                <Input placeholder="MA00 0000 0000 0000 0000 0000 000" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12}>
                              <Form.Item name={['banking', 'swift_bic']} label="SWIFT/BIC">
                                <Input placeholder="Code SWIFT/BIC" />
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
                  label: 'Configuration Documents',
                  children: (
                    <Row gutter={[16, 16]}>
                      <Col xs={24}>
                        <Card title="Numérotation Documents" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'prefixe_devis']}
                                label="Préfixe Devis"
                              >
                                <Input placeholder="DV-" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'prefixe_facture']}
                                label="Préfixe Facture"
                              >
                                <Input placeholder="FC-" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'numero_devis_suivant']}
                                label="Numéro Devis Suivant"
                              >
                                <InputNumber min={1} style={{ width: '100%' }} placeholder="1001" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'numero_facture_suivant']}
                                label="Numéro Facture Suivant"
                              >
                                <InputNumber min={1} style={{ width: '100%' }} placeholder="1001" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'validite_devis_jours']}
                                label="Validité Devis (jours)"
                              >
                                <Input placeholder="30" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} sm={12} md={8}>
                              <Form.Item
                                name={['documents', 'delai_execution_defaut']}
                                label="Délai d'Exécution par Défaut"
                              >
                                <Input placeholder="15 jours" />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card title="Conditions de Paiement" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24} md={12}>
                              <Form.Item
                                name={['payment', 'conditions_paiement']}
                                label="Conditions de Paiement"
                              >
                                <TextArea rows={3} placeholder="Ex: Paiement à 30 jours net" />
                              </Form.Item>
                            </Col>

                            <Col xs={24} md={12}>
                              <Form.Item
                                name={['payment', 'modalites_paiement']}
                                label="Modalités de Paiement"
                              >
                                <TextArea
                                  rows={3}
                                  placeholder="Ex: Virement bancaire, chèque, espèces"
                                />
                              </Form.Item>
                            </Col>
                          </Row>
                        </Card>
                      </Col>

                      <Col xs={24}>
                        <Card title="Mentions et Notes" size="small">
                          <Row gutter={[16, 16]}>
                            <Col xs={24}>
                              <Form.Item
                                name={['documents', 'mention_legale']}
                                label="Mention Légale"
                              >
                                <TextArea
                                  rows={3}
                                  placeholder="Mentions légales à afficher sur les documents"
                                />
                              </Form.Item>
                            </Col>

                            <Col xs={24}>
                              <Form.Item
                                name={['documents', 'conditions_generales']}
                                label="Conditions Générales"
                              >
                                <TextArea rows={4} placeholder="Conditions générales de vente" />
                              </Form.Item>
                            </Col>

                            <Col xs={24}>
                              <Form.Item
                                name={['documents', 'notes_pied_page']}
                                label="Notes en Pied de Page"
                              >
                                <TextArea
                                  rows={2}
                                  placeholder="Notes à afficher en bas des documents"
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
