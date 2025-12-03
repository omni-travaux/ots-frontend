import { useEffect, useState } from 'react'
import { Form } from 'antd'
import type { FormInstance } from 'antd'
import type { CompanySettings } from '@redux/features/settings'
import { settingsApi } from '@/services/api/settingsApi.ts'

export function useSettingsForm(settings: CompanySettings | null) {
  const [form] = Form.useForm<CompanySettings>()
  const [logoFile, setLogoFile] = useState<File | undefined>(undefined)
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (settings?.info?.logoUrl) {
      settingsApi
        .getLogoUrl(settings?.info?.logoUrl)
        .then(url => {
          if (url) {
            setLogoPreviewUrl(url)
          }
        })
        .catch(console.error)
    }
  }, [settings?.info?.logoUrl])

  useEffect(() => {
    if (settings) {
      form.setFieldsValue(settings)
    }
  }, [settings, form])

  const handleLogoUpload = (file: File): boolean => {
    setLogoFile(file)
    const reader = new FileReader()
    reader.onload = e => {
      const base64 = e.target?.result as string
      setLogoPreviewUrl(base64)
    }
    reader.readAsDataURL(file)
    return false
  }

  const resetForm = () => {
    setLogoFile(undefined)
    setLogoPreviewUrl(undefined)
    if (settings) {
      form.setFieldsValue(settings)
      if (settings.info?.logoUrl) {
        settingsApi
          .getLogoUrl(settings.info?.logoUrl)
          .then(url => {
            if (url) {
              setLogoPreviewUrl(url)
            }
          })
          .catch(console.error)
      }
    } else {
      form.resetFields()
    }
  }

  return {
    form,
    logoFile,
    logoPreviewUrl,
    handleLogoUpload,
    resetForm,
  }
}

export type SettingsFormInstance = FormInstance<CompanySettings>
