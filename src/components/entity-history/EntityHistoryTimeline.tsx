import React, { useMemo } from 'react'
import { Empty, Flex, Space, Tag, Timeline, Typography, theme } from 'antd'
import { ClockCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getInvoiceStatusColor, getInvoiceStatusLabel } from '@redux/features/invoice'
import type { InvoiceStatusValue } from '@redux/features/invoice'
import { getQuoteStatusColor, getQuoteStatusLabel } from '@redux/features/quote'
import type { QuoteStatusValue } from '@redux/features/quote/quote.enums.ts'
import {
  getInvoiceHistoryPresentation,
  getInvoiceHistoryTypeLabel,
  getQuoteHistoryPresentation,
} from './historyPresentation'
import type { EntityHistoryEntry } from './types'

const { Text } = Typography

export interface EntityHistoryTimelineProps {
  variant: 'invoice' | 'quote'
  entries: EntityHistoryEntry[]
    emptyDescription?: string
}

export const EntityHistoryTimeline: React.FC<EntityHistoryTimelineProps> = ({
  variant,
  entries,
  emptyDescription,
}) => {
  const { token } = theme.useToken()

  const sorted = useMemo(
    () => [...entries].sort((a, b) => dayjs(b.eventDate).valueOf() - dayjs(a.eventDate).valueOf()),
    [entries]
  )

  const defaultEmpty =
    variant === 'invoice'
      ? 'Aucun événement enregistré pour cette facture.'
      : 'Aucun événement enregistré pour ce devis.'

  if (sorted.length === 0) {
    return (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyDescription ?? defaultEmpty} />
    )
  }

  return (
    <div style={{ maxWidth: 720 }}>
      <Text type="secondary" style={{ display: 'block', marginBottom: 20, fontSize: 13 }}>
        {sorted.length} événement(s) — du plus récent au plus ancien.
      </Text>
      <Timeline
        items={sorted.map(entry => {
          const hasComment = Boolean(entry.comment?.trim())
          const hasStatusTransition = Boolean(entry.oldStatus && entry.newStatus)

          let p: ReturnType<typeof getInvoiceHistoryPresentation>
          let typeLabel: string

          if (variant === 'invoice') {
            const eventType = entry.eventType ?? ''
            p = getInvoiceHistoryPresentation(eventType, token)
            typeLabel = getInvoiceHistoryTypeLabel(eventType)
          } else {
            const q = getQuoteHistoryPresentation(entry, token)
            const { typeLabel: tl, ...visual } = q
            p = visual
            typeLabel = tl
          }

          return {
            key: entry.id,
            dot: (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: p.iconBg,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: p.accent,
                  fontSize: 16,
                }}
              >
                {p.icon}
              </div>
            ),
            children: (
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: token.borderRadiusLG,
                  background: token.colorFillQuaternary,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  boxShadow: token.boxShadowTertiary,
                  marginBottom: 4,
                }}
              >
                <Flex justify="space-between" align="flex-start" gap={12} wrap="wrap">
                  <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                    <Tag color={p.tagColor} style={{ marginBottom: 10 }}>
                      {typeLabel}
                    </Tag>
                    {hasComment ? (
                      <Text strong style={{ display: 'block', fontSize: 15 }}>
                        {entry.comment!.trim()}
                      </Text>
                    ) : null}
                    {hasStatusTransition ? (
                      <div style={{ marginTop: hasComment ? 10 : 8 }}>
                        <Space wrap size={8}>
                          {variant === 'invoice' ? (
                            <>
                              <Tag
                                color={getInvoiceStatusColor(entry.oldStatus as InvoiceStatusValue)}
                              >
                                {getInvoiceStatusLabel(entry.oldStatus as InvoiceStatusValue)}
                              </Tag>
                              <Text type="secondary">→</Text>
                              <Tag
                                color={getInvoiceStatusColor(entry.newStatus as InvoiceStatusValue)}
                              >
                                {getInvoiceStatusLabel(entry.newStatus as InvoiceStatusValue)}
                              </Tag>
                            </>
                          ) : (
                            <>
                              <Tag color={getQuoteStatusColor(entry.oldStatus as QuoteStatusValue)}>
                                {getQuoteStatusLabel(entry.oldStatus as QuoteStatusValue)}
                              </Tag>
                              <Text type="secondary">→</Text>
                              <Tag color={getQuoteStatusColor(entry.newStatus as QuoteStatusValue)}>
                                {getQuoteStatusLabel(entry.newStatus as QuoteStatusValue)}
                              </Tag>
                            </>
                          )}
                        </Space>
                      </div>
                    ) : null}
                  </div>
                  <div style={{ flexShrink: 0, textAlign: 'right' }}>
                    <Text
                      type="secondary"
                      style={{ fontSize: 12, display: 'block', whiteSpace: 'nowrap' }}
                    >
                      <ClockCircleOutlined style={{ marginRight: 6 }} />
                      {dayjs(entry.eventDate).format('DD/MM/YYYY HH:mm')}
                    </Text>
                    {entry.createdBy ? (
                      <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                        {entry.createdBy}
                      </Text>
                    ) : null}
                  </div>
                </Flex>
              </div>
            ),
          }
        })}
      />
    </div>
  )
}
