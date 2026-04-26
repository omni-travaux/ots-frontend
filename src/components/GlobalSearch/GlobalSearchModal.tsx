import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchApi, type SearchResult, type SearchResultType } from '../../services/api/searchApi'

const TYPE_CONFIG: Record<SearchResultType, { label: string; icon: string; color: string }> = {
  quote: { label: 'Devis', icon: '📋', color: '#722ED1' },
  invoice: { label: 'Factures', icon: '🧾', color: '#1677FF' },
  client: { label: 'Clients', icon: '👤', color: '#52C41A' },
  project: { label: 'Projets', icon: '🏗️', color: '#FA8C16' },
  expense: { label: 'Dépenses', icon: '💸', color: '#FF4D4F' },
}

const GROUP_ORDER: SearchResultType[] = ['quote', 'invoice', 'client', 'project', 'expense']

interface Props {
  open: boolean
  onClose: () => void
}

export default function GlobalSearchModal({ open, onClose }: Props) {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery('')
      setResults([])
      setSelectedIdx(0)
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if (query.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }
    setLoading(true)
    debounceRef.current = setTimeout(async () => {
      try {
        const grouped = await searchApi.search(query.trim())
        const flat: SearchResult[] = GROUP_ORDER.flatMap(
          type => grouped[`${type}s` as keyof typeof grouped]
        )
        setResults(flat)
        setSelectedIdx(0)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query])

  const navigate_to = useCallback(
    (url: string) => {
      navigate(url)
      onClose()
    },
    [navigate, onClose]
  )

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIdx(i => Math.min(i + 1, results.length - 1))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIdx(i => Math.max(i - 1, 0))
      } else if (e.key === 'Enter' && results[selectedIdx]) {
        navigate_to(results[selectedIdx].url)
      }
    },
    [results, selectedIdx, navigate_to, onClose]
  )

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${selectedIdx}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedIdx])

  if (!open) return null

  const groups: { type: SearchResultType; items: SearchResult[] }[] = GROUP_ORDER.flatMap(type => {
    const items = results.filter(r => r.type === type)
    return items.length ? [{ type, items }] : []
  })

  let flatIdx = 0

  return (
    <>
      {}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9998,
          background: 'rgba(0,0,0,0.45)',
          backdropFilter: 'blur(2px)',
        }}
      />

      {}
      <div
        style={{
          position: 'fixed',
          top: '15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 620,
          maxWidth: 'calc(100vw - 32px)',
          background: 'var(--custom-white)',
          borderRadius: 16,
          boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
          zIndex: 9999,
          overflow: 'hidden',
          border: '1px solid var(--default-border)',
        }}
      >
        {}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '14px 18px',
            borderBottom: '1px solid var(--default-border)',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 256 256" fill="var(--text-muted)">
            <path d="M229.66,218.34l-50.06-50.07a88.21,88.21,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.31-11.31ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z" />
          </svg>
          <input
            ref={inputRef}
            className="erp-global-search-modal"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Rechercher un devis, facture, client, projet…"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 16,
              background: 'transparent',
              color: 'var(--default-text-color)',
            }}
          />
          {loading && (
            <div
              style={{
                width: 16,
                height: 16,
                border: '2px solid var(--default-border)',
                borderTopColor: 'var(--primary-color)',
                borderRadius: '50%',
                animation: 'spin 0.7s linear infinite',
              }}
            />
          )}
          <kbd
            style={{
              padding: '2px 6px',
              borderRadius: 5,
              fontSize: 11,
              border: '1px solid var(--default-border)',
              color: 'var(--text-muted)',
              background: 'var(--default-body-bg-color)',
            }}
          >
            Esc
          </kbd>
        </div>

        {}
        <div ref={listRef} style={{ maxHeight: 420, overflowY: 'auto' }}>
          {query.trim().length < 2 ? (
            <div
              style={{
                padding: '32px 0',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              Tapez au moins 2 caractères pour rechercher…
            </div>
          ) : !loading && results.length === 0 ? (
            <div
              style={{
                padding: '32px 0',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: 13,
              }}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div>
              Aucun résultat pour «&nbsp;{query}&nbsp;»
            </div>
          ) : (
            groups.map(({ type, items }) => {
              const cfg = TYPE_CONFIG[type]
              return (
                <div key={type}>
                  {}
                  <div
                    style={{
                      padding: '8px 18px 4px',
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                      borderBottom: '1px solid var(--default-border)',
                      background: 'var(--default-body-bg-color)',
                    }}
                  >
                    {cfg.icon} {cfg.label}
                  </div>

                  {}
                  {items.map(item => {
                    const idx = flatIdx++
                    const isSelected = idx === selectedIdx
                    return (
                      <div
                        key={item.id}
                        data-idx={idx}
                        onClick={() => navigate_to(item.url)}
                        onMouseEnter={() => setSelectedIdx(idx)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 14,
                          padding: '11px 18px',
                          cursor: 'pointer',
                          background: isSelected ? 'var(--primary01)' : 'transparent',
                          borderBottom: '1px solid var(--default-border)',
                          transition: 'background 0.1s',
                        }}
                      >
                        {}
                        <div
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            background: cfg.color,
                            flexShrink: 0,
                          }}
                        />

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: isSelected ? 600 : 500,
                              color: 'var(--default-text-color)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.title}
                          </div>
                          {item.subtitle && (
                            <div
                              style={{
                                fontSize: 12,
                                color: 'var(--text-muted)',
                                marginTop: 1,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.subtitle}
                            </div>
                          )}
                        </div>

                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 256 256"
                          fill={isSelected ? 'var(--primary-color)' : 'var(--text-muted)'}
                          style={{ flexShrink: 0, opacity: isSelected ? 1 : 0.4 }}
                        >
                          <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z" />
                        </svg>
                      </div>
                    )
                  })}
                </div>
              )
            })
          )}
        </div>

        {}
        {results.length > 0 && (
          <div
            style={{
              padding: '8px 18px',
              borderTop: '1px solid var(--default-border)',
              display: 'flex',
              gap: 16,
              fontSize: 11,
              color: 'var(--text-muted)',
              background: 'var(--default-body-bg-color)',
            }}
          >
            {[
              ['↑↓', 'Naviguer'],
              ['↵', 'Ouvrir'],
              ['Esc', 'Fermer'],
            ].map(([key, label]) => (
              <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <kbd
                  style={{
                    padding: '1px 5px',
                    borderRadius: 4,
                    fontSize: 11,
                    border: '1px solid var(--default-border)',
                    background: 'var(--custom-white)',
                  }}
                >
                  {key}
                </kbd>
                {label}
              </span>
            ))}
            <span style={{ marginLeft: 'auto' }}>
              {results.length} résultat{results.length > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </>
  )
}
