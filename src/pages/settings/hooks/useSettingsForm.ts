import { useEffect, useState } from 'react'
import { Form } from 'antd'
import type { FormInstance } from 'antd'
import type { CompanySettings } from '@redux/features/settings'
import { settingsApi } from '@/services/api/settingsApi.ts'
import { defaultSettings } from '@redux/features/settings/settings.slice.ts'

export function useSettingsForm(settings: CompanySettings | null) {
  const [form] = Form.useForm<CompanySettings>()
  const [logoFile, setLogoFile] = useState<File | undefined>(undefined)
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | undefined>(undefined)
  const [lastLogoUrl, setLastLogoUrl] = useState<string | undefined>(undefined)

  useEffect(() => {
    if (settings) {
      form.setFieldsValue(settings)
      if (settings.info?.logoUrl && settings.info.logoUrl !== lastLogoUrl) {
        settingsApi
          .getLogoUrl()
          .then(url => {
            if (url) {
              setLogoPreviewUrl(url)
              setLastLogoUrl(settings.info.logoUrl)
            }
          })
          .catch(err => {
            console.error('[useSettingsForm] Failed to fetch logo URL:', err)
          })
      } else if (!settings.info?.logoUrl) {
        setLogoPreviewUrl(undefined)
        setLastLogoUrl(undefined)
      }
    } else {
      form.setFieldsValue(defaultSettings)
    }
  }, [settings, form, lastLogoUrl])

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
          .getLogoUrl()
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
