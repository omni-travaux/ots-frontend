import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import type { Client, ClientRequest } from '@redux/features/client'
import type { Contact, Company } from '@redux/features/client/client.types'
import type { RootState } from '@redux/store.tsx'
import { Button, Drawer, Flex, Form, Space, Steps, Typography, theme, message } from 'antd'
import { TeamOutlined, SaveOutlined } from '@ant-design/icons'
import ClientBasicInfoStep from '@pages/clients/wizard/steps/ClientBasicInfoStep.tsx'
import ClientCompanyStep from '@pages/clients/wizard/steps/ClientCompanyStep.tsx'
import { clientBasicFields, companyInfoFields } from '@pages/clients/wizard/formStepConfigs'
import { useClientActions } from '@pages/clients/hooks'

interface ClientFormData {
  name: string
  email: string
  phone: string
  personalAddress?: string
  companyName?: string
  companyLegalName?: string
  companyCity?: string
  companyAddress?: string
  ice?: string
  rc?: string
  patente?: string
  cnss?: string
  taxId?: string
  bankName?: string
  bankAccount?: string
  bankSwift?: string
}

const initialFormValues: ClientFormData = {
  name: '',
  email: '',
  phone: '',
  personalAddress: '',
  companyName: '',
  companyLegalName: '',
  companyCity: '',
  companyAddress: '',
  ice: '',
  rc: '',
  patente: '',
  cnss: '',
  taxId: '',
  bankName: '',
  bankAccount: '',
  bankSwift: '',
}

const clientBasicFieldNames = clientBasicFields.map(field => field.name as string)
const companyFieldNames = companyInfoFields.map(field => field.name as string)

interface ClientModalProps {
  show: boolean
  handleClose: () => void
  editClient?: Client | null
  /** Called after successful create/update (e.g. refetch detail). */
  onSuccess?: () => void
}

const ClientModal: React.FC<ClientModalProps> = ({ show, handleClose, editClient, onSuccess }) => {
  const { token } = theme.useToken()
  const { isSaving } = useSelector((state: RootState) => state.clients)
  const { handleCreate, handleUpdate } = useClientActions()
  const [form] = Form.useForm<ClientFormData>()
  const [messageApi, contextHolder] = message.useMessage()
  const [currentStep, setCurrentStep] = useState(0)
  const [addCompany, setAddCompany] = useState(false)
  const [contactImagePreview, setContactImagePreview] = useState<string | null>(null)
  const [companyLogoPreview, setCompanyLogoPreview] = useState<string | null>(null)

  const isEditMode = !!editClient

  const clearDraft = useCallback(() => {
    localStorage.removeItem('clientWizardDraft')
  }, [])

  const resetWizard = useCallback(() => {
    handleClose()
    form.resetFields()
    setAddCompany(false)
    setCurrentStep(0)
    setContactImagePreview(null)
    setCompanyLogoPreview(null)
    clearDraft()
  }, [clearDraft, form, handleClose])

  const _handleContactImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e?.target?.files?.[0]
    if (file) {
      const maxSize = 5 * 1024 * 1024
      if (!file.type.startsWith('image/')) {
        messageApi.error('Veuillez télécharger un fichier image')
        return
      }
      if (file.size > maxSize) {
        messageApi.error('Image exceeds 5MB')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => setContactImagePreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const _removeContactImage = () => {
    setContactImagePreview(null)
  }

  const handleCompanyLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e?.target?.files?.[0]
    if (file) {
      const maxSize = 5 * 1024 * 1024
      if (!file.type.startsWith('image/')) {
        messageApi.error('Veuillez télécharger un fichier image')
        return
      }
      if (file.size > maxSize) {
        messageApi.error('Image exceeds 5MB')
        return
      }
      const reader = new FileReader()
      reader.onloadend = () => setCompanyLogoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const removeCompanyLogo = () => {
    setCompanyLogoPreview(null)
  }

  const handleSubmit = async () => {
    try {
      const values = form.getFieldsValue(true) as ClientFormData
      const phoneTrimmed = values.phone?.trim()
      const contact: Contact = {
        phone: phoneTrimmed || null,
        personalAddress: values.personalAddress?.trim() || null,
        imageUrl: contactImagePreview ?? null,
        role: null,
      }
      let company: Company | undefined = undefined
      if (
        addCompany &&
        values.companyName &&
        values.companyCity &&
        values.companyAddress &&
        values.ice
      ) {
        company = {
          name: values.companyName,
          legalName: values.companyLegalName ?? undefined,
          logo: companyLogoPreview ?? undefined,
          city: values.companyCity,
          address: values.companyAddress,
          ice: values.ice,
          rc: values.rc ?? undefined,
          patente: values.patente ?? undefined,
          cnss: values.cnss ?? undefined,
          taxId: values.taxId ?? undefined,
          bankName: values.bankName ?? undefined,
          bankAccount: values.bankAccount ?? undefined,
          bankSwift: values.bankSwift ?? undefined,
        }
      }

      const payload: ClientRequest = {
        name: values.name.trim(),
        email: values.email?.trim() || '',
        contact,
        company: company ?? undefined,
      }

      let success: boolean
      if (isEditMode && editClient) {
        success = await handleUpdate(editClient.id, payload)
      } else {
        success = await handleCreate(payload)
      }

      if (success) {
        onSuccess?.()
        resetWizard()
      }
    } catch (error) {
      const description =
        typeof error === 'string'
          ? error
          : ((error as Error)?.message ?? 'Failed to save client information')
      messageApi.error(description ?? "Erreur lors de l'enregistrement du client")
    }
  }

  const validateCurrentStep = async () => {
    try {
      if (currentStep === 0) {
        await form.validateFields(clientBasicFieldNames)
        return true
      }
      if (currentStep === 1 && addCompany) {
        await form.validateFields(companyFieldNames)
        return true
      }
      return true
    } catch {
      return false
    }
  }

  const handleNext = async () => {
    const canProceed = await validateCurrentStep()
    if (!canProceed) return
    setCurrentStep(prev => Math.min(prev + 1, 1))
  }

  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 0))

  const steps = useMemo(
    () => [
      { key: 'client-basic', title: 'Contact' },
      { key: 'company-info', title: 'Entreprise' },
    ],
    []
  )

  const isLastStep = currentStep === steps.length - 1

  const drawerSubtitle = useMemo(() => {
    if (isEditMode) return 'Mettez à jour les informations du client.'
    if (currentStep === 0) return 'Identité, email, téléphone — photo optionnelle.'
    return 'Entreprise et ICE uniquement si le client est une société.'
  }, [isEditMode, currentStep])

  const renderSteps = () => (
    <Steps
      size="small"
      current={currentStep}
      onChange={async nextIndex => {
        if (nextIndex <= currentStep) {
          setCurrentStep(nextIndex)
          return
        }
        const canNavigateForward = await validateCurrentStep()
        if (canNavigateForward) setCurrentStep(nextIndex)
      }}
      items={steps.map(s => ({ title: s.title }))}
    />
  )

  const renderWizardBody = () => (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      {renderSteps()}

      {currentStep === 0 && (
        <ClientBasicInfoStep
          imagePreview={contactImagePreview}
          onImageChange={_handleContactImageChange}
          onRemoveImage={_removeContactImage}
        />
      )}

      {currentStep === 1 && (
        <ClientCompanyStep
          addCompany={addCompany}
          onToggleCompany={setAddCompany}
          logoPreview={companyLogoPreview}
          onLogoChange={handleCompanyLogoChange}
          onRemoveLogo={removeCompanyLogo}
        />
      )}
    </Space>
  )

  useEffect(() => {
    if (!show) return

    if (isEditMode && editClient) {
      const formData: ClientFormData = {
        name: editClient.name,
        email: editClient.email,
        phone: editClient.contact?.phone ?? '',
        personalAddress: editClient.contact?.personalAddress ?? '',
        companyName: editClient.company?.name ?? '',
        companyLegalName: editClient.company?.legalName ?? '',
        companyCity: editClient.company?.city ?? '',
        companyAddress: editClient.company?.address ?? '',
        ice: editClient.company?.ice ?? '',
        rc: editClient.company?.rc ?? '',
        patente: editClient.company?.patente ?? '',
        cnss: editClient.company?.cnss ?? '',
        taxId: editClient.company?.taxId ?? '',
        bankName: editClient.company?.bankName ?? '',
        bankAccount: editClient.company?.bankAccount ?? '',
        bankSwift: editClient.company?.bankSwift ?? '',
      }

      form.setFieldsValue(formData)
      setAddCompany(!!editClient.company)
      setContactImagePreview(editClient.contact?.imageUrl ?? null)
      setCompanyLogoPreview(editClient.company?.logo ?? null)
      return
    }

    const raw = localStorage.getItem('clientWizardDraft')
    if (!raw) {
      form.setFieldsValue(initialFormValues)
      return
    }

    try {
      const draft: Partial<{
        currentStep: number
        addCompany: boolean
        formData: Partial<ClientFormData>
        contactImagePreview: string | null
        companyLogoPreview: string | null
      }> = JSON.parse(raw)

      if (typeof draft.currentStep === 'number') setCurrentStep(draft.currentStep)
      if (typeof draft.addCompany === 'boolean') setAddCompany(draft.addCompany)
      if (draft.formData) {
        const merged = { ...initialFormValues, ...draft.formData }
        form.setFieldsValue(merged)
      }
      if (draft.contactImagePreview) setContactImagePreview(draft.contactImagePreview)
      if (draft.companyLogoPreview) setCompanyLogoPreview(draft.companyLogoPreview)
    } catch (error) {
      console.warn('Failed to parse draft', error)
    }
  }, [show, form, isEditMode, editClient])

  useEffect(() => {
    if (isEditMode) return

    const formData = form.getFieldsValue(true) as ClientFormData
    const payload = JSON.stringify({
      currentStep,
      addCompany,
      formData,
      contactImagePreview,
      companyLogoPreview,
    })
    const id = setTimeout(() => localStorage.setItem('clientWizardDraft', payload), 400)
    return () => clearTimeout(id)
  }, [currentStep, addCompany, form, contactImagePreview, companyLogoPreview, isEditMode])

  const drawerTitle = (
    <Space align="start" size="middle">
      <div
        style={{
          background: token.colorPrimaryBg,
          padding: 10,
          borderRadius: token.borderRadiusLG,
          display: 'flex',
          lineHeight: 0,
        }}
      >
        <TeamOutlined style={{ color: token.colorPrimary, fontSize: 20 }} />
      </div>
      <div>
        <Typography.Text strong style={{ fontSize: 16, display: 'block' }}>
          {isEditMode ? `Modifier — ${editClient?.name ?? ''}` : 'Nouveau client'}
        </Typography.Text>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {drawerSubtitle}
        </Typography.Text>
      </div>
    </Space>
  )

  return (
    <>
      {contextHolder}
      <Drawer
        className="erp-client-wizard"
        title={drawerTitle}
        open={show}
        onClose={handleClose}
        width={Math.min(640, typeof window !== 'undefined' ? window.innerWidth - 24 : 640)}
        maskClosable={false}
        keyboard={false}
        destroyOnClose
        styles={{
          body: { paddingTop: 12 },
        }}
        footer={
          <Flex justify="space-between" align="center" wrap="wrap" gap="small">
            {currentStep > 0 ? (
              <Button type="default" onClick={handleBack} disabled={isSaving} size="large">
                Retour
              </Button>
            ) : (
              <Button type="default" onClick={handleClose} disabled={isSaving} size="large">
                Annuler
              </Button>
            )}
            <Space>
              {!isLastStep && (
                <Button
                  type="primary"
                  onClick={() => void handleNext()}
                  disabled={isSaving}
                  size="large"
                >
                  Suivant
                </Button>
              )}
              {isLastStep && (
                <Button
                  type="primary"
                  onClick={() => void handleSubmit()}
                  loading={isSaving}
                  size="large"
                  icon={<SaveOutlined />}
                >
                  {isEditMode ? 'Enregistrer' : addCompany ? 'Créer le client' : 'Créer le client'}
                </Button>
              )}
            </Space>
          </Flex>
        }
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={initialFormValues}
          requiredMark="optional"
        >
          {renderWizardBody()}
        </Form>
      </Drawer>
    </>
  )
}

export default ClientModal
