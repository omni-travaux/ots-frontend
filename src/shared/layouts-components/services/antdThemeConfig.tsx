import { App, ConfigProvider, theme } from 'antd'
import React, { useEffect, useState } from 'react'
import { DEFAULT_PRIMARY_HEX, DEFAULT_PRIMARY_RGB } from '../../../constants/themeDefaults'
import { data$ } from './switcherServices'

interface AntdThemeProviderProps {
  children: React.ReactNode
}

const rgbToHex = (rgb: string): string => {
  const [r, g, b] = rgb.split(',').map(s => parseInt(s.trim(), 10))
  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    return '#04768d'
  }
  const toHex = (n: number) => {
    const hex = n.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

const adjustColorBrightness = (hex: string, percent: number): string => {
  const num = parseInt(hex.replace('#', ''), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.min(255, Math.max(0, (num >> 16) + amt))
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt))
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt))
  return `#${((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1)}`
}

/**
 * Ant Design Theme Provider that syncs with the application's color switcher
 * Automatically updates Ant Design components when user changes theme colors
 */
const AntdThemeProvider: React.FC<AntdThemeProviderProps> = ({ children }) => {
  const [primaryColor, setPrimaryColor] = useState<string>(
    () => rgbToHex(DEFAULT_PRIMARY_RGB) || DEFAULT_PRIMARY_HEX
  )
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false)
  const [direction, setDirection] = useState<'ltr' | 'rtl'>('ltr')
  const [bodyBgColor, setBodyBgColor] = useState<string>('')
  const [inputBorderColor, setInputBorderColor] = useState<string>('')
  const [formBgColor, setFormBgColor] = useState<string>('')
  const [pageStyle, setPageStyle] = useState<string>('modern')
  const [layoutWidth, setLayoutWidth] = useState<string>('fullwidth')

  useEffect(() => {
    const subscription = data$.subscribe(state => {
      const hexColor = rgbToHex(state.colorPrimaryRgb)
      setPrimaryColor(hexColor)

      setIsDarkMode(state.dataThemeMode === 'dark')

      setDirection(state.dir === 'rtl' ? 'rtl' : 'ltr')

      if (state.bodyBg) {
        setBodyBgColor(`rgb(${state.bodyBg})`)
      }

      if (state.inputBorder) {
        setInputBorderColor(state.inputBorder)
      }

      if (state.formControlBg) {
        setFormBgColor(state.formControlBg)
      }

      setPageStyle(state.dataPageStyle)

      setLayoutWidth(state.dataWidth)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const successColor = '#52c41a'
  const warningColor = '#fa8c16'
  const errorColor = '#ff4d4f'
  /** Slightly brighter than primary so info alerts / links feel distinct from solid primary buttons */
  const infoColor = adjustColorBrightness(primaryColor, 8)

  const borderRadiusConfig = {
    regular: 6,
    classic: 8,
    modern: 12,
    flat: 0,
  }

  const boxShadowConfig = {
    regular: isDarkMode
      ? '0 1px 2px 0 rgba(0, 0, 0, 0.5), 0 1px 6px -1px rgba(0, 0, 0, 0.4)'
      : '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02)',
    classic: isDarkMode ? '0 2px 8px 0 rgba(0, 0, 0, 0.5)' : '0 2px 8px 0 rgba(0, 0, 0, 0.08)',
    modern: isDarkMode ? '0 8px 16px 0 rgba(0, 0, 0, 0.3)' : '0 8px 16px 0 rgba(0, 0, 0, 0.06)',
    flat: 'none',
  }

  const currentBorderRadius = borderRadiusConfig[pageStyle as keyof typeof borderRadiusConfig] ?? 6
  const currentBoxShadow =
    boxShadowConfig[pageStyle as keyof typeof boxShadowConfig] ?? boxShadowConfig.regular

  /* Must keep Ant Design breakpoint monotonicity: screen*N*Min <= screen*N* and
   * screenXLMax <= screenXXLMin (see responsiveObserver validateBreakpoints).
   * Overriding only screenXXL leaves screenXXLMin at 1600 → !(1600<=1400). */
  const screenSizes = {
    fullwidth: undefined,
    boxed: {
      screenXXL: 1400,
      screenXXLMin: 1400,
      screenXLMax: 1399,
      screenXL: 1200,
      screenLG: 992,
    },
    default: {
      screenXXL: 1600,
      screenXL: 1200,
      screenLG: 992,
    },
  }

  const currentScreenSizes = screenSizes[layoutWidth as keyof typeof screenSizes] ?? {}

  return (
    <ConfigProvider
      direction={direction}
      theme={{
        cssVar: true,
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: primaryColor,
          colorSuccess: successColor,
          colorWarning: warningColor,
          colorError: errorColor,
          colorInfo: infoColor,

          colorBgContainer: bodyBgColor || (isDarkMode ? '#1f1f1f' : '#ffffff'),
          colorBgLayout: bodyBgColor
            ? isDarkMode
              ? '#141414'
              : '#f5f5f5'
            : isDarkMode
              ? '#141414'
              : '#ecf0f3',

          colorLink: primaryColor,
          colorLinkHover: adjustColorBrightness(primaryColor, -10),
          colorLinkActive: adjustColorBrightness(primaryColor, -18),

          borderRadius: currentBorderRadius,
          borderRadiusLG: Math.max(currentBorderRadius + 2, 0),
          borderRadiusSM: Math.max(currentBorderRadius - 2, 0),
          borderRadiusXS: Math.max(currentBorderRadius - 4, 0),

          colorBorder: inputBorderColor || (isDarkMode ? '#424242' : '#d9d9d9'),

          fontFamily:
            '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
          fontSize: 14,
          lineHeight: 1.5714,
          fontSizeHeading1: 38,
          fontSizeHeading2: 30,
          fontSizeHeading3: 24,
          fontSizeHeading4: 20,
          fontSizeHeading5: 16,

          controlHeight: 40,
          controlHeightLG: 48,
          controlHeightSM: 32,

          boxShadow: currentBoxShadow,
          boxShadowSecondary:
            pageStyle === 'flat'
              ? 'none'
              : isDarkMode
                ? '0 6px 16px 0 rgba(0, 0, 0, 0.4)'
                : '0 6px 20px 0 rgba(15, 23, 42, 0.07)',

          motionDurationMid: '0.2s',
          motionEaseInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',

          ...(typeof currentScreenSizes === 'object' ? currentScreenSizes : {}),
        },
        components: {
          Button: {
            primaryShadow: pageStyle === 'flat' ? 'none' : `0 2px 0 ${primaryColor}20`,
            controlHeight: 40,
            borderRadius: currentBorderRadius,
          },
          Input: {
            controlHeight: 40,
            borderRadius: currentBorderRadius,
            colorBgContainer: formBgColor || (isDarkMode ? '#1f1f1f' : '#ffffff'),
          },
          InputNumber: {
            controlHeight: 40,
            borderRadius: currentBorderRadius,
            colorBgContainer: formBgColor || (isDarkMode ? '#1f1f1f' : '#ffffff'),
          },
          Select: {
            controlHeight: 40,
            borderRadius: currentBorderRadius,
            colorBgContainer: formBgColor || (isDarkMode ? '#1f1f1f' : '#ffffff'),
          },
          DatePicker: {
            controlHeight: 40,
            borderRadius: currentBorderRadius,
          },
          Card: {
            borderRadiusLG: Math.max(currentBorderRadius + 2, 0),
            colorBgContainer: bodyBgColor || (isDarkMode ? '#1f1f1f' : '#ffffff'),
            boxShadowTertiary: pageStyle === 'flat' ? 'none' : undefined,
          },
          Modal: {
            borderRadiusLG: Math.max(currentBorderRadius + 2, 0),
            contentBg: bodyBgColor || (isDarkMode ? '#1f1f1f' : '#ffffff'),
            headerBg: isDarkMode ? '#2a2a2a' : '#fafafa',
            boxShadow: currentBoxShadow,
          },
          Table: {
            borderRadius: currentBorderRadius,
            headerBg: isDarkMode ? adjustColorBrightness(primaryColor, -50) : `${primaryColor}10`,
            headerColor: isDarkMode ? '#ffffff' : undefined,
            headerSplitColor: 'transparent',
            rowHoverBg: isDarkMode ? `${primaryColor}18` : `${primaryColor}0c`,
            fontWeightStrong: 600,
          },
          Tabs: {
            itemActiveColor: primaryColor,
            itemSelectedColor: primaryColor,
            borderRadius: currentBorderRadius,
          },
          Menu: {
            itemActiveBg: `${primaryColor}15`,
            itemSelectedBg: `${primaryColor}20`,
            itemSelectedColor: primaryColor,
            borderRadius: currentBorderRadius,
          },
          Tag: {
            borderRadiusSM: Math.max(currentBorderRadius - 2, 0),
          },
          Notification: {
            borderRadiusLG: Math.max(currentBorderRadius + 2, 0),
          },
          Message: {
            contentBg: bodyBgColor || (isDarkMode ? '#2a2a2a' : '#ffffff'),
            borderRadiusLG: Math.max(currentBorderRadius + 2, 0),
          },
          Drawer: {
            borderRadiusLG: pageStyle === 'flat' ? 0 : Math.max(currentBorderRadius + 2, 0),
          },
          Popover: {
            borderRadiusLG: currentBorderRadius,
          },
          Tooltip: {
            borderRadius: Math.max(currentBorderRadius - 2, 0),
          },
          Typography: {
            titleMarginBottom: '0.5em',
          },
        },
      }}
    >
      <App message={{ top: 72 }} notification={{ placement: 'topRight', top: 72 }}>
        {children}
      </App>
    </ConfigProvider>
  )
}

export default AntdThemeProvider
