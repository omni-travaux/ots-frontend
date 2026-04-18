import { useCallback, useRef, useState } from 'react'
import { Select } from 'antd'
import type { SelectProps } from 'antd'
import { projectApi } from '@/services/api/projectApi'
import type { Project } from '@redux/features/project/project.types'

interface Props extends Omit<SelectProps, 'options' | 'onSearch' | 'filterOption' | 'showSearch'> {
  /** Pre-populate with a known project (e.g. when editing an existing record) */
  initialProject?: Pick<Project, 'id' | 'name'> | null
  /** Custom label formatter — defaults to project name only */
  formatLabel?: (project: Project) => string
  /** Called with the full Project object when selected, or null when cleared */
  onSelectProject?: (project: Project | null) => void
}

/**
 * Async project search select.
 * Replaces static dropdowns that loaded the full project list from Redux.
 * Debounces input (300 ms) and calls the /projects/search API.
 */
export function ProjectSearchSelect({
  initialProject,
  formatLabel,
  onSelectProject,
  ...rest
}: Props) {
  const [options, setOptions] = useState<{ value: number; label: string }[]>(
    initialProject ? [{ value: initialProject.id, label: initialProject.name }] : []
  )
  const [searching, setSearching] = useState(false)
  const projectCache = useRef<Map<number, Project>>(new Map())
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearch = useCallback(
    (value: string) => {
      if (debounce.current) clearTimeout(debounce.current)
      if (!value || value.length < 2) return

      debounce.current = setTimeout(() => {
        setSearching(true)
        projectApi
          .searchProjects(value, 0, 20)
          .then(res => {
            res.content.forEach(p => projectCache.current.set(p.id, p))
            setOptions(
              res.content.map(p => ({ value: p.id, label: formatLabel ? formatLabel(p) : p.name }))
            )
          })
          .catch(() => setOptions([]))
          .finally(() => setSearching(false))
      }, 300)
    },
    [formatLabel]
  )

  const handleChange: SelectProps['onChange'] = (value, option) => {
    if (onSelectProject) {
      if (typeof value === 'number') {
        const project = projectCache.current.get(value)
        if (project) onSelectProject(project)
      } else {
        onSelectProject(null)
      }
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
      placeholder="Rechercher un projet…"
      allowClear
      {...rest}
      onChange={handleChange}
    />
  )
}
