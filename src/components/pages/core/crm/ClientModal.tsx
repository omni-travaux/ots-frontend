import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import face9 from '@/assets/images/faces/9.jpg'
import companyLogo9 from '@/assets/images/company-logos/9.png'
import type {
  Contact,
  CreateCompanyClientPayload,
  CreateCompanyInput,
  CreateContactInput,
} from '@redux/slices/clientTypes.ts'
import { createClientContact, createCompanyClient } from '@redux/slices/ClientSlice.ts'
import type { RootState } from '@redux/store.tsx'
import { useAppDispatch } from '@redux/store.tsx'
import type { ClientFormData, SimpleContact } from './wizard/contactTypes'
import { Button, Drawer, Form, Modal, Steps, Tag, message } from 'antd'
import type { InputRef } from 'antd/es/input'
import CompanyInfoStep from '@components/pages/core/crm/wizard/steps/CompanyInfoStep.tsx'
import CompanyTaxStep from '@components/pages/core/crm/wizard/steps/CompanyTaxStep.tsx'
import CompanyBankingStep from '@components/pages/core/crm/wizard/steps/CompanyBankingStep.tsx'
import IndividualContactStep from '@components/pages/core/crm/wizard/steps/IndividualContactStep.tsx'
import ClientTypeStep from '@components/pages/core/crm/wizard/steps/ClientTypeStep.tsx'
import CompanyContactStep from '@components/pages/core/crm/wizard/steps/CompanyContactStep.tsx'
import {
  companyBankingFields,
  companyContactFields,
  companyInfoFields,
  companyTaxFields,
  individualContactFields,
} from '@components/pages/core/crm/wizard/formStepConfigs'

const initialFormValues: ClientFormData = {
  contactName: '',
  contactEmail: '',
  contactPhone: '',
  contactRole: '',
  personalAddress: '',
  source: 'website',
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

const individualFieldNames = individualContactFields.map(field => field.name as string)
const companyInfoFieldNames = companyInfoFields.map(field => field.name as string)
const companyTaxFieldNames = companyTaxFields.map(field => field.name as string)
const companyBankingFieldNames = companyBankingFields.map(field => field.name as string)
const companyContactFieldNames = companyContactFields.map(field => field.name as string)

interface ClientModalProps {
  show: boolean
  handleClose: () => void
}

const ClientModal: React.FC<ClientModalProps> = ({ show, handleClose }) => {
  const dispatch = useAppDispatch()
  const { data: contacts, isSaving } = useSelector((state: RootState) => state.contacts)
  const [form] = Form.useForm<ClientFormData>()
  const [messageApi, contextHolder] = message.useMessage()
  const [currentStep, setCurrentStep] = useState(0)
  const [clientType, setClientType] = useState<'individual' | 'company' | ''>('')
  const [contactMode, setContactMode] = useState('new')
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<InputRef | null>(null)
  const [selectedContacts, setSelectedContacts] = useState<SimpleContact[]>([])
  const [useDrawer, setUseDrawer] = useState(false)
  const [formSnapshot, setFormSnapshot] = useState<ClientFormData>(initialFormValues)

  const syncFormSnapshot = () => {
    const currentValues = form.getFieldsValue(true) as ClientFormData
    setFormSnapshot({ ...initialFormValues, ...currentValues })
  }

  const handleValuesChange = () => {
    syncFormSnapshot()
  }

  const clearDraft = useCallback(() => {
    localStorage.removeItem('clientWizardDraft')
  }, [])

  const resetWizard = useCallback(() => {
    handleClose()
    setUseDrawer(false)
    form.resetFields()
    setFormSnapshot(initialFormValues)
    setSelectedContacts([])
    setContactMode('new')
    setSearchQuery('')
    setClientType('')
    setCurrentStep(0)
    setCompanyLogo(companyLogo9)
    setCompanyLogoPreview(null)
    _setContactImagePreview(null)
    clearDraft()
  }, [clearDraft, form, handleClose])

  // derive active title for header
  const activeTitle = useMemo(() => {
    if (currentStep === 0) return 'Select Client Type'
    if (clientType === 'individual') return 'Contact Information'
    if (clientType === 'company') {
      switch (currentStep) {
        case 1:
          return 'Company Information'
        case 2:
          return 'Tax & Legal Identifiers'
        case 3:
          return 'Banking Information'
        case 4:
          return 'Contact Person'
        default:
          return ''
      }
    }
    return ''
  }, [clientType, currentStep])
  const [_companyLogo, setCompanyLogo] = useState<string | File | null>(companyLogo9)
  const [companyLogoPreview, setCompanyLogoPreview] = useState<string | null>(null)
  const [_contactImage, _setContactImage] = useState<string | File | null>(face9)
  const [contactImagePreview, _setContactImagePreview] = useState<string | null>(null)

  // Use Redux contacts for search
  const existingContacts: SimpleContact[] = contacts.map((c: Contact) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    role: c.role,
  }))

  const filteredContacts = existingContacts.filter(
    c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Field update helper
  // Company logo handlers
  const handleCompanyLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e?.target?.files?.[0]
    if (file) {
      // basic file validation (#7)
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (!file.type.startsWith('image/')) {
        messageApi.error('Please upload an image file')
        return
      }
      if (file.size > maxSize) {
        messageApi.error('Image exceeds 5MB')
        return
      }
      setCompanyLogo(file)
      const reader = new FileReader()
      reader.onloadend = () => setCompanyLogoPreview(reader.result as string)
      reader.readAsDataURL(file)
    }
  }

  const removeCompanyLogo = () => {
    setCompanyLogo(null)
    setCompanyLogoPreview(null)
  }

  // Contact image handlers
  // reserved contact image handlers (not used in current UI)
  // (reserved) contact image handler kept for future feature
  // const _handleContactImageChange = (e: React.ChangeEvent<HTMLInputElement>) => { /* not used */ }

  // Contact select helpers
  const selectContact = (contact: SimpleContact) => {
    setSelectedContacts(prev => {
      if (prev.find(c => String(c.id) === String(contact.id))) return prev
      return [...prev, contact]
    })
    setSearchQuery('')
    form.resetFields(companyContactFieldNames)
    syncFormSnapshot()
    setTimeout(() => searchInputRef.current?.focus(), 0)
  }

  const removeSelectedContact = (id: string | number) => {
    setSelectedContacts(prev => prev.filter(c => String(c.id) !== String(id)))
  }

  const handleSubmit = async (submittedValues: ClientFormData) => {
    const values = {
      ...form.getFieldsValue(true),
      ...submittedValues,
    } as ClientFormData
    try {
      if (clientType === 'individual') {
        const payload: CreateContactInput = {
          name: values.contactName,
          email: values.contactEmail,
          phone: values.contactPhone,
          source: values.source,
          role: values.contactRole ?? undefined,
          personal_address: values.personalAddress ?? undefined,
          image_url: contactImagePreview ?? undefined,
        }

        await dispatch(createClientContact(payload)).unwrap()
        messageApi.success('Individual contact created')
        resetWizard()
        return
      }

      if (clientType === 'company') {
        const companyPayload: CreateCompanyInput = {
          name: values.companyName,
          city: values.companyCity,
          address: values.companyAddress,
          ice: values.ice,
          legal_name: values.companyLegalName ?? undefined,
          logo: companyLogoPreview ?? undefined,
          rc: values.rc ?? undefined,
          patente: values.patente ?? undefined,
          cnss: values.cnss ?? undefined,
          tax_id: values.taxId ?? undefined,
          bank_name: values.bankName ?? undefined,
          bank_account: values.bankAccount ?? undefined,
          bank_swift: values.bankSwift ?? undefined,
        }

        const existingContactIds = selectedContacts
          .map(contact => Number(contact.id))
          .filter(id => !Number.isNaN(id))

        const companyRequest: CreateCompanyClientPayload = {
          company: companyPayload,
          existingContactIds,
        }

        if (existingContactIds.length === 0) {
          companyRequest.newContact = {
            name: values.contactName,
            email: values.contactEmail,
            phone: values.contactPhone,
            source: values.source,
            role: values.contactRole ?? undefined,
            personal_address: values.personalAddress ?? undefined,
            image_url: contactImagePreview ?? undefined,
          }
        }

        await dispatch(createCompanyClient(companyRequest)).unwrap()

        messageApi.success(
          existingContactIds.length > 0
            ? `Company created and linked to ${selectedContacts.map(c => c.name).join(', ')}`
            : 'Company and new contact created'
        )
        resetWizard()
        return
      }

      messageApi.warning('Please select a client type before submitting.')
    } catch (error) {
      const description =
        typeof error === 'string'
          ? error
          : ((error as Error)?.message ?? 'Failed to save client information')
      messageApi.error(description)
    }
  }

  // Simple validation for current step
  const isEmail = (v: string) => /\S+@\S+\.\S+/.test(v)
  const validateCurrentStep = async () => {
    if (currentStep === 0) return true
    try {
      if (clientType === 'individual' && currentStep === 1) {
        await form.validateFields(individualFieldNames)
        return true
      }

      if (clientType === 'company') {
        if (currentStep === 1) {
          await form.validateFields(companyInfoFieldNames)
          return true
        }
        if (currentStep === 2) {
          await form.validateFields(companyTaxFieldNames)
          return true
        }
        if (currentStep === 3) {
          await form.validateFields(companyBankingFieldNames)
          return true
        }
        if (currentStep === 4) {
          if (selectedContacts.length > 0) return true
          await form.validateFields(companyContactFieldNames)
          return true
        }
      }
    } catch {
      return false
    }

    return true
  }

  // Step navigation
  const handleNext = async () => {
    const canProceed = await validateCurrentStep()
    if (!canProceed) return
    if (clientType === 'individual') setCurrentStep(prev => Math.min(prev + 1, 1))
    else setCurrentStep(prev => Math.min(prev + 1, 4))
  }

  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 0))

  const handleClientTypeSelect = (type: 'individual' | 'company') => {
    setClientType(type)
    setCurrentStep(1)
  }

  // Steps model (drives UI + header + navigation)
  const steps = useMemo(() => {
    if (clientType === 'individual') {
      return [{ key: 'individual-contact', title: 'Contact Information' }]
    }
    if (clientType === 'company') {
      return [
        { key: 'company-info', title: 'Company Information' },
        { key: 'company-tax', title: 'Tax & Legal Identifiers' },
        { key: 'company-banking', title: 'Banking Information' },
        { key: 'company-contact', title: 'Contact Person' },
      ]
    }
    return []
  }, [clientType])

  const currentStepsIndex = Math.max(0, currentStep - 1)
  const isLastStep = currentStep > 0 && currentStepsIndex === steps.length - 1

  // (#5) step status computation for badges
  const stepStatusMap: Record<string, 'pending' | 'valid' | 'error'> = useMemo(() => {
    const s: Record<string, 'pending' | 'valid' | 'error'> = {}
    steps.forEach(st => {
      switch (st.key) {
        case 'individual-contact':
          s[st.key] =
            formSnapshot.contactName &&
            isEmail(formSnapshot.contactEmail) &&
            formSnapshot.contactPhone &&
            formSnapshot.source
              ? 'valid'
              : 'pending'
          break
        case 'company-info':
          s[st.key] =
            formSnapshot.companyName && formSnapshot.companyCity && formSnapshot.companyAddress
              ? 'valid'
              : 'pending'
          break
        case 'company-tax':
          s[st.key] = /^\d{15}$/.test(formSnapshot.ice ?? '') ? 'valid' : 'pending'
          break
        case 'company-banking':
          s[st.key] = 'pending' // optional
          break
        case 'company-contact':
          s[st.key] =
            selectedContacts.length > 0 ||
            (formSnapshot.contactName &&
              isEmail(formSnapshot.contactEmail) &&
              formSnapshot.contactPhone &&
              formSnapshot.source)
              ? 'valid'
              : 'pending'
          break
        default:
          s[st.key] = 'pending'
      }
    })
    return s
  }, [steps, formSnapshot, selectedContacts])

  const renderStepTitle = (st: { key: string; title: string }) => (
    <span className="d-flex align-items-center gap-2">
      <span>{st.title}</span>
      {stepStatusMap[st.key] === 'valid' && (
        <Tag color="green" bordered={false} style={{ marginInlineStart: 4 }}>
          Done
        </Tag>
      )}
      {stepStatusMap[st.key] === 'pending' && (
        <Tag color="default" bordered={false} style={{ marginInlineStart: 4 }}>
          Pending
        </Tag>
      )}
    </span>
  )

  // (#2) Draft persistence (localStorage)
  useEffect(() => {
    if (!show) return

    const raw = localStorage.getItem('clientWizardDraft')
    if (!raw) {
      form.setFieldsValue(initialFormValues)
      setFormSnapshot(initialFormValues)
      return
    }

    try {
      const draft: Partial<{
        clientType: 'individual' | 'company'
        currentStep: number
        formData: Partial<ClientFormData>
        selectedContacts: SimpleContact[]
      }> = JSON.parse(raw)

      if (draft.clientType) setClientType(draft.clientType)
      if (typeof draft.currentStep === 'number') setCurrentStep(draft.currentStep)
      if (draft.formData) {
        const merged = { ...initialFormValues, ...draft.formData }
        form.setFieldsValue(merged)
        setFormSnapshot(merged as ClientFormData)
      }
      if (Array.isArray(draft.selectedContacts)) setSelectedContacts(draft.selectedContacts)
    } catch (error) {
      console.warn('Failed to parse draft', error)
    }
  }, [show, form])

  useEffect(() => {
    const payload = JSON.stringify({
      clientType,
      currentStep,
      formData: formSnapshot,
      selectedContacts,
    })
    const id = setTimeout(() => localStorage.setItem('clientWizardDraft', payload), 400)
    return () => clearTimeout(id)
  }, [clientType, currentStep, formSnapshot, selectedContacts])

  const headerTitle = (
    <div className="d-flex align-items-center justify-content-between w-100">
      <div className="fw-medium">{activeTitle}</div>
      <div className="d-flex align-items-center gap-2">
        <Button
          size="small"
          onClick={() => setUseDrawer(true)}
          icon={<i className="ri-expand-diagonal-line" />}
        >
          Expand
        </Button>
      </div>
    </div>
  )

  const renderSteps = (vertical = false) => (
    <Steps
      size="small"
      direction={vertical ? 'vertical' : 'horizontal'}
      current={currentStepsIndex}
      onChange={async nextIndex => {
        if (nextIndex <= currentStepsIndex) {
          setCurrentStep(nextIndex + 1)
          return
        }
        const canNavigateForward = await validateCurrentStep()
        if (canNavigateForward) setCurrentStep(nextIndex + 1)
      }}
      items={steps.map(s => ({ title: renderStepTitle(s) }))}
    />
  )

  const renderWizardBody = (vertical = false) => (
    <div>
      {currentStep > 0 && clientType && (
        <div className={vertical ? 'mb-3' : 'm-4'}>{renderSteps(vertical)}</div>
      )}

      {/* Step 0: Client Type Selection */}
      {currentStep === 0 && (
        <ClientTypeStep clientType={clientType} onSelectType={handleClientTypeSelect} />
      )}

      {/* Individual Flow - Step 1: Contact Form */}
      {clientType === 'individual' && currentStep === 1 && <IndividualContactStep />}

      {/* Company Flow - Step 1: Company Info (component abstraction) */}
      {clientType === 'company' && currentStep === 1 && (
        <CompanyInfoStep
          logoPreview={companyLogoPreview}
          onLogoChange={handleCompanyLogoChange}
          onRemoveLogo={removeCompanyLogo}
        />
      )}

      {/* Company Flow - Step 2: Tax & Legal Info */}
      {clientType === 'company' && currentStep === 2 && <CompanyTaxStep />}

      {/* Company Flow - Step 3: Banking Info */}
      {clientType === 'company' && currentStep === 3 && <CompanyBankingStep />}

      {/* Company Flow - Step 4: Contact Selection/Creation */}
      {clientType === 'company' && currentStep === 4 && (
        <CompanyContactStep
          contactMode={contactMode}
          setContactMode={setContactMode}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          searchInputRef={searchInputRef}
          filteredContacts={filteredContacts}
          selectedContacts={selectedContacts}
          setSelectedContacts={setSelectedContacts}
          selectContact={selectContact}
          removeSelectedContact={removeSelectedContact}
        />
      )}
    </div>
  )

  return (
    <>
      {contextHolder}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        onValuesChange={handleValuesChange}
        initialValues={initialFormValues}
        component={false}
      >
        <Modal
          open={show}
          onCancel={handleClose}
          width={{
            xs: '90%',
            sm: '80%',
            md: '70%',
            lg: '60%',
            xl: '50%',
            xxl: '40%',
          }}
          title={headerTitle}
          centered
          maskClosable={false}
          keyboard={false}
          footer={
            <div className="d-flex gap-2 w-100">
              {currentStep > 0 && (
                <Button type="default" onClick={handleBack} disabled={isSaving}>
                  <i className="ri-arrow-left-line me-1" />
                  Back
                </Button>
              )}
              <div className="flex-fill" />
              {currentStep === 0 ? (
                <Button type="default" onClick={handleClose}>
                  Cancel
                </Button>
              ) : (
                <>
                  {!isLastStep && (
                    <Button type="primary" onClick={handleNext} disabled={isSaving}>
                      Next
                      <i className="ri-arrow-right-line ms-1" />
                    </Button>
                  )}
                  {isLastStep && (
                    <Button type="primary" onClick={() => form.submit()} loading={isSaving}>
                      <i className="ri-check-line me-1" />
                      {clientType === 'company' && selectedContacts.length > 0
                        ? 'Create Company & Link Contact(s)'
                        : clientType === 'company'
                          ? 'Create Company & Contact'
                          : 'Create Contact'}
                    </Button>
                  )}
                </>
              )}
            </div>
          }
        >
          {renderWizardBody(false)}
        </Modal>

        {/* Drawer variant (#4) */}
        <Drawer
          open={useDrawer}
          title={activeTitle}
          width={'100%'}
          onClose={() => setUseDrawer(false)}
          extra={
            <div className="d-flex gap-2">
              {currentStep > 0 && (
                <Button
                  onClick={handleBack}
                  icon={<i className="ri-arrow-left-line" />}
                  disabled={isSaving}
                >
                  Back
                </Button>
              )}
              {!isLastStep && (
                <Button type="primary" onClick={handleNext} disabled={isSaving}>
                  Next
                </Button>
              )}
              {isLastStep && (
                <Button
                  type="primary"
                  onClick={() => {
                    form.submit()
                  }}
                  loading={isSaving}
                >
                  Finish
                </Button>
              )}
            </div>
          }
        >
          {renderWizardBody(true)}
        </Drawer>
      </Form>
    </>
  )
}

export default ClientModal
