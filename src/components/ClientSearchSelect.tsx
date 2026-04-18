import { useCallback, useRef, useState } from 'react'
import { Select } from 'antd'
import type { SelectProps } from 'antd'
import { clientApi } from '@/services/api/clientApi'
import type { Client } from '@redux/features/client/client.types'

interface Props extends Omit<SelectProps, 'options' | 'onSearch' | 'filterOption' | 'showSearch'> {
  /** Pre-populate with a known client */
  initialClient?: (Pick<Client, 'id' | 'name'> & { email?: string }) | null
  /** Called with the full Client object when a client is selected */
  onSelectClient?: (client: Client) => void
}

/**
 * Async client search select.
 * Debounces input (300 ms) and calls the /clients?search= API.
 */
export function ClientSearchSelect({ initialClient, onSelectClient, ...rest }: Props) {
  const [options, setOptions] = useState<{ value: number; label: string }[]>(
    initialClient
      ? [
          {
            value: initialClient.id,
            label: initialClient.email
              ? `${initialClient.name} (${initialClient.email})`
              : initialClient.name,
          },
        ]
      : []
  )
  const [searching, setSearching] = useState(false)
  const clientCache = useRef<Map<number, Client>>(new Map())
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearch = useCallback((value: string) => {
    if (debounce.current) clearTimeout(debounce.current)
    if (!value || value.length < 2) return

    debounce.current = setTimeout(() => {
      setSearching(true)
      clientApi
        .fetchClients(0, 20, value)
        .then(res => {
          res.content.forEach(c => clientCache.current.set(c.id, c))
          setOptions(
            res.content.map(c => ({
              value: c.id,
              label: c.email ? `${c.name} (${c.email})` : c.name,
            }))
          )
        })
        .catch(() => setOptions([]))
        .finally(() => setSearching(false))
    }, 300)
  }, [])

  const handleChange: SelectProps['onChange'] = (value, option) => {
    if (onSelectClient && typeof value === 'number') {
      const client = clientCache.current.get(value)
      if (client) onSelectClient(client)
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
      placeholder="Rechercher un client…"
      allowClear
      {...rest}
      onChange={handleChange}
    />
  )
}
