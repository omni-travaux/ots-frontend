import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Form } from 'react-bootstrap'
import { useDispatch, useSelector } from 'react-redux'
import face9 from '@/assets/images/faces/9.jpg'
import companyLogo9 from '@/assets/images/company-logos/9.png'
import type { Company, Contact } from '@redux/slices/ClientSlice.ts'
import { addContact } from '@redux/slices/ClientSlice.ts'
import type { RootState } from '@redux/store.tsx'
import type { ClientFormData, SimpleContact } from './wizard/contactTypes'
import { Button, Drawer, Modal, Steps, Tag, message } from 'antd'
import CompanyInfoStep from '@components/pages/core/crm/wizard/steps/CompanyInfoStep.tsx'
import CompanyTaxStep from '@components/pages/core/crm/wizard/steps/CompanyTaxStep.tsx'
import CompanyBankingStep from '@components/pages/core/crm/wizard/steps/CompanyBankingStep.tsx'
import IndividualContactStep from '@components/pages/core/crm/wizard/steps/IndividualContactStep.tsx'
import ClientTypeStep from '@components/pages/core/crm/wizard/steps/ClientTypeStep.tsx'
import { CompanyContactStep } from '@components/pages/core/crm/wizard/steps/CompanyContactStep.tsx'

interface ClientModalProps {
  show: boolean
  handleClose: () => void
}

const ClientModal: React.FC<ClientModalProps> = (props: ClientModalProps) => {
  const dispatch = useDispatch()
  const contacts = useSelector((state: RootState) => state.contacts.data)
  const formRef = useRef<HTMLFormElement | null>(null)
  const [currentStep, setCurrentStep] = useState(0)
  const [clientType, setClientType] = useState<'individual' | 'company' | ''>('')
  const [contactMode, setContactMode] = useState('new')
  const [searchQuery, setSearchQuery] = useState('')
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedContacts, setSelectedContacts] = useState<SimpleContact[]>([])
  const [useDrawer, setUseDrawer] = useState(false)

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
  const [formData, setFormData] = useState<ClientFormData>({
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
  })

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
  const updateField = (field: keyof ClientFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Company logo handlers
  const handleCompanyLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e?.target?.files?.[0]
    if (file) {
      // basic file validation (#7)
      const maxSize = 5 * 1024 * 1024 // 5MB
      if (!file.type.startsWith('image/')) {
        message.error('Please upload an image file')
        return
      }
      if (file.size > maxSize) {
        message.error('Image exceeds 5MB')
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
    setTimeout(() => searchInputRef.current?.focus(), 0)
  }

  const removeSelectedContact = (id: string | number) => {
    setSelectedContacts(prev => prev.filter(c => String(c.id) !== String(id)))
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validateCurrentStep()) return

    if (clientType === 'individual') {
      const newContact: Omit<Contact, 'id' | 'created_at' | 'updated_at'> = {
        name: formData.contactName,
        email: formData.contactEmail,
        phone: formData.contactPhone,
        role: formData.contactRole || undefined,
        personal_address: formData.personalAddress || undefined,
        source: formData.source,
        image_url: contactImagePreview ?? undefined,
      }

      // Dispatch to Redux
      dispatch(
        addContact({
          ...newContact,
          id: Date.now(), // Generate temp ID (should come from backend)
          created_at: new Date(),
          updated_at: new Date(),
        } as Contact)
      )

      console.log('Creating individual contact:', newContact)
      alert('Individual contact created!')
      props.handleClose()
    } else {
      // Company creation logic
      const newCompany: Omit<Company, 'id' | 'created_at' | 'updated_at'> = {
        name: formData.companyName,
        legal_name: formData.companyLegalName || undefined,
        city: formData.companyCity,
        address: formData.companyAddress,
        ice: formData.ice,
        rc: formData.rc || undefined,
        patente: formData.patente || undefined,
        cnss: formData.cnss || undefined,
        tax_id: formData.taxId || undefined,
        bank_name: formData.bankName || undefined,
        bank_account: formData.bankAccount || undefined,
        bank_swift: formData.bankSwift || undefined,
        logo: companyLogoPreview ?? undefined,
      }

      if (selectedContacts && selectedContacts.length > 0) {
        console.log('Creating company:', newCompany)
        console.log(
          'Linking existing contacts:',
          selectedContacts.map(c => c.id)
        )
        alert(`Company created and linked to ${selectedContacts.map(c => c.name).join(', ')}!`)
        props.handleClose()
        return
      } else {
        const newContact: Omit<Contact, 'id' | 'created_at' | 'updated_at' | 'company'> = {
          name: formData.contactName,
          email: formData.contactEmail,
          phone: formData.contactPhone,
          role: formData.contactRole || undefined,
          source: formData.source,
          image_url: contactImagePreview ?? undefined,
        }

        console.log('Creating company:', newCompany)
        console.log('Creating new contact:', newContact)

        // Dispatch contact to Redux (company creation would be handled by backend later)
        dispatch(
          addContact({
            ...newContact,
            id: Date.now(),
            created_at: new Date(),
            updated_at: new Date(),
          } as Contact)
        )

        alert('Company and new contact created!')
        props.handleClose()
      }
    }
    // if (clientType === 'company') {
    //   if (currentStep === 1) {
    //     if (!formData.companyName?.trim()) { message.error('Please enter company commercial name'); return false }
    //     if (!formData.companyCity?.trim()) { message.error('Please enter company city'); return false }
    //     if (!formData.companyAddress?.trim()) { message.error('Please enter company address'); return false }
    //     return true
    //   }
    //   if (currentStep === 2) {
    //     if (!isDigits(formData.ice || '', 15)) { message.error('ICE must be exactly 15 digits'); return false }
    //     return true
    //   }
    //   if (currentStep === 3) {
    //     // Optional for now
    //     return true
    //   }
    //   if (currentStep === 4) {
    //     if (selectedContacts.length > 0) return true
    //     if (!formData.contactName?.trim()) { message.error('Please enter contact full name'); return false }
    //     if (!isEmail(formData.contactEmail)) { message.error('Please enter a valid contact email'); return false }
    //     if (!formData.contactPhone?.trim()) { message.error('Please enter contact phone'); return false }
    //     if (!formData.source?.trim()) { message.error('Please select how you found them'); return false }
    //     return true
    //   }
    // }
    return true
  }

  // Simple validation for current step
  const isEmail = (v: string) => /\S+@\S+\.\S+/.test(v)
  const validateCurrentStep = () => {
    if (currentStep === 0) return true
    if (clientType === 'individual' && currentStep === 1) {
      if (!formData.contactName?.trim()) {
        message.error('Please enter full name')
        return false
      }
      if (!isEmail(formData.contactEmail)) {
        message.error('Please enter a valid email')
        return false
      }
      if (!formData.contactPhone?.trim()) {
        message.error('Please enter phone number')
        return false
      }
      if (!formData.source?.trim()) {
        message.error('Please select a source')
        return false
      }
      return true
    }
    if (clientType === 'company') {
      if (currentStep === 1) {
        if (!formData.companyName?.trim()) {
          message.error('Please enter company commercial name')
          return false
        }
        if (!formData.companyCity?.trim()) {
          message.error('Please enter company city')
          return false
        }
        if (!formData.companyAddress?.trim()) {
          message.error('Please enter company address')
          return false
        }
        return true
      }
      if (currentStep === 2) {
        if (!/^\d{15}$/.test(formData.ice || '')) {
          message.error('ICE must be exactly 15 digits')
          return false
        }
        return true
      }
      if (currentStep === 3) {
        return true // optional
      }
      if (currentStep === 4) {
        if (selectedContacts.length > 0) return true
        if (!formData.contactName?.trim()) {
          message.error('Please enter contact full name')
          return false
        }
        if (!isEmail(formData.contactEmail)) {
          message.error('Please enter a valid contact email')
          return false
        }
        if (!formData.contactPhone?.trim()) {
          message.error('Please enter contact phone')
          return false
        }
        if (!formData.source?.trim()) {
          message.error('Please select how you found them')
          return false
        }
        return true
      }
    }
    return true
  }

  // Step navigation
  const handleNext = () => {
    if (!validateCurrentStep()) return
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
            formData.contactName &&
            isEmail(formData.contactEmail) &&
            formData.contactPhone &&
            formData.source
              ? 'valid'
              : 'pending'
          break
        case 'company-info':
          s[st.key] =
            formData.companyName && formData.companyCity && formData.companyAddress
              ? 'valid'
              : 'pending'
          break
        case 'company-tax':
          s[st.key] = /^\d{15}$/.test(formData.ice || '') ? 'valid' : 'pending'
          break
        case 'company-banking':
          s[st.key] = 'pending' // optional
          break
        case 'company-contact':
          s[st.key] =
            selectedContacts.length > 0 ||
            (formData.contactName &&
              isEmail(formData.contactEmail) &&
              formData.contactPhone &&
              formData.source)
              ? 'valid'
              : 'pending'
          break
        default:
          s[st.key] = 'pending'
      }
    })
    return s
  }, [steps, formData, selectedContacts])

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
    // load draft on open
    if (props.show) {
      const raw = localStorage.getItem('clientWizardDraft')
      if (!raw) return
      try {
        const draft: Partial<{
          clientType: 'individual' | 'company'
          currentStep: number
          formData: Partial<ClientFormData>
          selectedContacts: SimpleContact[]
        }> = JSON.parse(raw)
        if (draft.clientType) setClientType(draft.clientType)
        if (typeof draft.currentStep === 'number') setCurrentStep(draft.currentStep)
        if (draft.formData)
          setFormData(prev => ({ ...prev, ...(draft.formData ?? {}) }) as ClientFormData)
        if (Array.isArray(draft.selectedContacts)) setSelectedContacts(draft.selectedContacts)
      } catch (err) {
        console.warn('Failed to parse draft', err)
      }
    }
  }, [props.show])

  useEffect(() => {
    const payload = JSON.stringify({ clientType, currentStep, formData, selectedContacts })
    const id = setTimeout(() => localStorage.setItem('clientWizardDraft', payload), 400)
    return () => clearTimeout(id)
  }, [clientType, currentStep, formData, selectedContacts])

  const clearDraft = () => localStorage.removeItem('clientWizardDraft')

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
      onChange={nextIndex => {
        const canNavigateForward = nextIndex <= currentStepsIndex || validateCurrentStep()
        if (!canNavigateForward) return
        setCurrentStep(nextIndex + 1)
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
      {clientType === 'individual' && currentStep === 1 && (
        <IndividualContactStep formData={formData} updateField={updateField} />
      )}

      {/* Company Flow - Step 1: Company Info (component abstraction) */}
      {clientType === 'company' && currentStep === 1 && (
        <CompanyInfoStep
          formData={formData}
          updateField={updateField}
          logoPreview={companyLogoPreview}
          onLogoChange={handleCompanyLogoChange}
          onRemoveLogo={removeCompanyLogo}
        />
      )}

      {/* Company Flow - Step 2: Tax & Legal Info */}
      {clientType === 'company' && currentStep === 2 && (
        <CompanyTaxStep formData={formData} updateField={updateField} />
      )}

      {/* Company Flow - Step 3: Banking Info */}
      {clientType === 'company' && currentStep === 3 && (
        <CompanyBankingStep formData={formData} updateField={updateField} />
      )}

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
          formData={formData}
          updateField={updateField}
        />
      )}
    </div>
  )

  return (
    <>
      <Modal
        open={props.show}
        onCancel={props.handleClose}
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
              <Button type="default" onClick={handleBack}>
                <i className="ri-arrow-left-line me-1" />
                Back
              </Button>
            )}
            <div className="flex-fill" />
            {currentStep === 0 ? (
              <Button type="default" onClick={props.handleClose}>
                Cancel
              </Button>
            ) : (
              <>
                {!isLastStep && (
                  <Button type="primary" onClick={handleNext}>
                    Next
                    <i className="ri-arrow-right-line ms-1" />
                  </Button>
                )}
                {isLastStep && (
                  <Button type="primary" onClick={() => formRef.current?.requestSubmit?.()}>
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
        <Form ref={formRef} onSubmit={handleSubmit}>
          {renderWizardBody(false)}
        </Form>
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
              <Button onClick={handleBack} icon={<i className="ri-arrow-left-line" />}>
                Back
              </Button>
            )}
            {!isLastStep && (
              <Button type="primary" onClick={handleNext}>
                Next
              </Button>
            )}
            {isLastStep && (
              <Button
                type="primary"
                onClick={() => {
                  formRef.current?.requestSubmit?.()
                  clearDraft()
                  setUseDrawer(false)
                }}
              >
                Finish
              </Button>
            )}
          </div>
        }
      >
        {renderWizardBody(true)}
      </Drawer>
    </>
  )
}

export default ClientModal
