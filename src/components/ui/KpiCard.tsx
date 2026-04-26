import React from 'react'
import { Card, Flex, theme, Typography } from 'antd'

const { Text } = Typography

export type KpiTone = 'default' | 'primary' | 'success' | 'warning' | 'danger'

const toneIconBox = (
  token: ReturnType<typeof theme.useToken>['token'],
  tone: KpiTone
): React.CSSProperties => {
  const map: Record<KpiTone, { bg: string; color: string }> = {
    default: { bg: token.colorFillTertiary, color: token.colorTextSecondary },
    primary: { bg: token.colorPrimaryBg, color: token.colorPrimary },
    success: { bg: token.colorSuccessBg, color: token.colorSuccess },
    warning: { bg: token.colorWarningBg, color: token.colorWarning },
    danger: { bg: token.colorErrorBg, color: token.colorError },
  }
  const { bg, color } = map[tone]
  return {
    width: 44,
    height: 44,
    borderRadius: token.borderRadiusLG,
    background: bg,
    color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
    flexShrink: 0,
  }
}

export interface KpiCardProps {
  title: string
  value: React.ReactNode
  icon: React.ReactNode
  tone?: KpiTone
  footnote?: React.ReactNode
    valueSize?: 'default' | 'large'
}

const toneBorder = (token: ReturnType<typeof theme.useToken>['token'], tone: KpiTone): string => {
  const map: Record<KpiTone, string> = {
    default: token.colorBorderSecondary,
    primary: token.colorPrimary,
    success: token.colorSuccess,
    warning: token.colorWarning,
    danger: token.colorError,
  }
  return map[tone]
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  icon,
  tone = 'default',
  footnote,
  valueSize = 'default',
}) => {
  const { token } = theme.useToken()
  const accent = toneBorder(token, tone)
  const large = valueSize === 'large'
  return (
    <Card
      size="small"
      bordered
      style={{
        height: '100%',
        borderColor: token.colorBorderSecondary,
        borderTop: `3px solid ${accent}`,
        borderRadius: token.borderRadiusLG,
        boxShadow: token.boxShadowTertiary,
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
      }}
      styles={{ body: { padding: large ? 18 : 16 } }}
    >
      <Flex gap={large ? 16 : 14} align="flex-start">
        <div
          style={{
            ...toneIconBox(token, tone),
            width: large ? 48 : 44,
            height: large ? 48 : 44,
            fontSize: large ? 22 : 20,
          }}
        >
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text
            type="secondary"
            style={{
              fontSize: large ? 11 : 12,
              display: 'block',
              marginBottom: large ? 6 : 4,
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
            }}
          >
            {title}
          </Text>
          <Text
            strong
            style={{
              fontSize: large ? 26 : 22,
              lineHeight: large ? 1.15 : 1.2,
              fontVariantNumeric: 'tabular-nums',
              color: token.colorTextHeading,
              wordBreak: 'break-word',
            }}
          >
            {value}
          </Text>
          {footnote ? <div style={{ marginTop: 6 }}>{footnote}</div> : null}
        </div>
      </Flex>
    </Card>
  )
}
