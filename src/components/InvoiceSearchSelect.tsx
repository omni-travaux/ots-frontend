import { useCallback, useRef, useState } from 'react'
import { Select } from 'antd'
import type { SelectProps } from 'antd'
import invoiceApi from '@/services/api/invoiceApi'

interface Props extends Omit<SelectProps, 'options' | 'onSearch' | 'filterOption' | 'showSearch'> {
  /** Pre-populate with a known invoice */
  initialInvoice?: { id: number; number: string; clientName?: string } | null
  /** Filter search results to invoices belonging to this project */
  projectId?: number | null
  /** Called with the selected invoice ID, or null when cleared */
  onSelectInvoice?: (invoiceId: number | null) => void
}

/**
 * Async invoice search select.
 * Debounces input (300 ms) and calls the /invoices?search= API.
 * Pass projectId to scope results to a specific project.
 */
export function InvoiceSearchSelect({ initialInvoice, projectId, onSelectInvoice, ...rest }: Props) {
  const [options, setOptions] = useState<{ value: number; label: string }[]>(
    initialInvoice
      ? [{
          value: initialInvoice.id,
          label: initialInvoice.clientName
            ? `${initialInvoice.number} — ${initialInvoice.clientName}`
            : initialInvoice.number,
        }]
      : []
  )
  const [searching, setSearching] = useState(false)
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)
  const projectIdRef = useRef(projectId)
  projectIdRef.current = projectId

  const handleSearch = useCallback((value: string) => {
    if (debounce.current) clearTimeout(debounce.current)
    if (!value || value.length < 2) return

    debounce.current = setTimeout(() => {
      setSearching(true)
      invoiceApi
        .getInvoices({ search: value, projectId: projectIdRef.current ?? undefined })
        .then(res => {
          setOptions(
            res.content.map(inv => ({
              value: inv.id,
              label: `${inv.number} — ${inv.clientName}`,
            }))
          )
        })
        .catch(() => setOptions([]))
        .finally(() => setSearching(false))
    }, 300)
  }, [])

  const handleChange: SelectProps['onChange'] = (value, option) => {
    if (onSelectInvoice) {
      onSelectInvoice(typeof value === 'number' ? value : null)
    }
    rest.onChange?.(value, option)
  }

  return (
    <Select
      showSearch
      filterOption={false}
      onSearch={handleSearch}
      loading={searching}
      options={options}
      notFoundContent={searching ? 'Recherche…' : 'Tapez pour rechercher (min. 2 caractères)'}
      placeholder="Rechercher une facture…"
      allowClear
      {...rest}
      onChange={handleChange}
    />
  )
}
