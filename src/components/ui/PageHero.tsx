import React from 'react'
import { theme, Typography } from 'antd'

const { Title, Text } = Typography

export interface PageHeroProps {
  title: string
  subtitle?: string
  eyebrow?: string
  extra?: React.ReactNode
}

export const PageHero: React.FC<PageHeroProps> = ({ title, subtitle, eyebrow, extra }) => {
  const { token } = theme.useToken()
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        marginBottom: 24,
        padding: '22px 26px',
        borderRadius: token.borderRadiusLG,
        background: `linear-gradient(128deg, ${token.colorPrimaryBg} 0%, ${token.colorBgContainer} 48%, ${token.colorFillTertiary} 100%)`,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        gap: 16,
        flexWrap: 'wrap',
      }}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 90% 80% at 100% -20%, ${token.colorPrimary}14 0%, transparent 55%)`,
          pointerEvents: 'none',
        }}
      />
      <div style={{ flex: '1 1 200px', minWidth: 0, position: 'relative', zIndex: 1 }}>
        {eyebrow ? (
          <Text
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.06em',
              color: token.colorTextSecondary,
              display: 'block',
              marginBottom: 6,
            }}
          >
            {eyebrow}
          </Text>
        ) : null}
        <Title level={4} style={{ margin: 0, color: token.colorTextHeading }}>
          {title}
        </Title>
        {subtitle ? (
          <Text type="secondary" style={{ fontSize: 14, display: 'block', marginTop: 4 }}>
            {subtitle}
          </Text>
        ) : null}
      </div>
      {extra ? <div style={{ flexShrink: 0, position: 'relative', zIndex: 1 }}>{extra}</div> : null}
    </div>
  )
}
