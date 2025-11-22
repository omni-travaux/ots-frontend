/**
 * Custom hook for settings form management
 */

import { useEffect } from 'react'
import { Form } from 'antd'
import type { FormInstance } from 'antd'
import type { CompanySettings } from '@redux/features/settings'

export function useSettingsForm(settings: CompanySettings | null) {
  const [form] = Form.useForm<CompanySettings>()

  useEffect(() => {
    if (settings) {
      form.setFieldsValue(settings)
    }
  }, [settings, form])

  const handleLogoUpload = (file: File): boolean => {
    const reader = new FileReader()
    reader.onload = e => {
      const base64 = e.target?.result as string
      form.setFieldValue(['info', 'logo_url'], base64)
    }
    reader.readAsDataURL(file)
    return false
  }

  const resetForm = () => {
    if (settings) {
      form.setFieldsValue(settings)
    } else {
      form.resetFields()
    }
  }

  return {
    form,
    handleLogoUpload,
    resetForm,
  }
}

export type SettingsFormInstance = FormInstance<CompanySettings>
