import { Card, Divider, Space, Tag, Typography } from 'antd'
import React, { useEffect, useState } from 'react'
import { data$ } from './switcherServices'

const { Title, Text, Paragraph } = Typography

const rgbToHex = (rgb: string): string => {
  const [r, g, b] = rgb.split(',').map(s => parseInt(s.trim(), 10))
  if (isNaN(r) || isNaN(g) || isNaN(b)) return '#04768d'
  const toHex = (n: number) => {
    const hex = n.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

const StateProperty: React.FC<{
  name: string
  value: string
  antdMapping: string
  description: string
}> = ({ name, value, antdMapping, description }) => (
  <Card size="small" style={{ marginBottom: 12 }}>
    <Space direction="vertical" style={{ width: '100%' }} size={4}>
      <Space>
        <Tag color="blue">{name}</Tag>
        <Text type="secondary">→</Text>
        <Tag color="green">{antdMapping}</Tag>
      </Space>
      <Text strong>Current Value: </Text>
      <Text code>{value || '(empty)'}</Text>
      {name === 'colorPrimaryRgb' && value && (
        <Space>
          <Text type="secondary">Converts to:</Text>
          <Tag
            color={rgbToHex(value)}
            style={{
              color: '#fff',
              border: 'none',
              padding: '4px 12px',
            }}
          >
            {rgbToHex(value)}
          </Tag>
        </Space>
      )}
      <Paragraph type="secondary" style={{ margin: 0, fontSize: 12 }}>
        {description}
      </Paragraph>
    </Space>
  </Card>
)

/**
 * Visual demonstration showing which InitialState properties
 * are actively connected to Ant Design theme
 */
export const StateIntegrationDemo: React.FC = () => {
  const [stateValues, setStateValues] = useState({
    colorPrimaryRgb: '',
    dataThemeMode: '',
    dir: '',
    bodyBg: '',
    inputBorder: '',
    formControlBg: '',
    dataPageStyle: '',
    dataWidth: '',
  })

  useEffect(() => {
    const subscription = data$.subscribe(state => {
      setStateValues({
        colorPrimaryRgb: state.colorPrimaryRgb,
        dataThemeMode: state.dataThemeMode,
        dir: state.dir,
        bodyBg: state.bodyBg,
        inputBorder: state.inputBorder,
        formControlBg: state.formControlBg,
        dataPageStyle: state.dataPageStyle,
        dataWidth: state.dataWidth,
      })
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>🔗 InitialState → Ant Design Integration</Title>
      <Paragraph>
        These properties from your <Text code>InitialState</Text> are actively connected to the Ant
        Design theme. Try changing values in the landing-switcher to see real-time updates!
      </Paragraph>

      <Divider />

      <Title level={4}>✅ Currently Integrated Properties</Title>

      <StateProperty
        name="colorPrimaryRgb"
        value={stateValues.colorPrimaryRgb}
        antdMapping="token.colorPrimary"
        description="Primary brand color used in buttons, links, active states, and selected items"
      />

      <StateProperty
        name="dataThemeMode"
        value={stateValues.dataThemeMode}
        antdMapping="theme.algorithm"
        description="Switches between light and dark theme algorithms, affecting all component colors"
      />

      <StateProperty
        name="dir"
        value={stateValues.dir}
        antdMapping="ConfigProvider.direction"
        description="Text direction (LTR/RTL) - affects layout, icons, dropdowns, and text alignment"
      />

      <StateProperty
        name="bodyBg"
        value={stateValues.bodyBg}
        antdMapping="token.colorBgContainer"
        description="Background color for cards, modals, and container elements"
      />

      <StateProperty
        name="inputBorder"
        value={stateValues.inputBorder}
        antdMapping="token.colorBorder"
        description="Border color for inputs, selects, cards, and dividers"
      />

      <StateProperty
        name="formControlBg"
        value={stateValues.formControlBg}
        antdMapping="Input/Select.colorBgContainer"
        description="Background color specifically for form controls (inputs, selects, textareas)"
      />

      <StateProperty
        name="dataPageStyle"
        value={stateValues.dataPageStyle}
        antdMapping="borderRadius & boxShadow"
        description="Page style affecting border radius and shadows (regular: 6px, classic: 8px, modern: 12px, flat: 0px)"
      />

      <StateProperty
        name="dataWidth"
        value={stateValues.dataWidth}
        antdMapping="screenXXL, screenXL, screenLG"
        description="Layout width mode (fullwidth: no limit, boxed: 1400px max, default: 1600px max)"
      />

      <Divider />

      <Title level={4}>📊 How to Test</Title>
      <ol>
        <li>Open the landing-switcher (settings/theme panel)</li>
        <li>Change the primary color → Watch the tags above update</li>
        <li>Toggle dark/light mode → See the dataThemeMode change</li>
        <li>All Ant Design components update automatically!</li>
      </ol>

      <Divider />

      <Card style={{ background: 'var(--primary-rgb)', border: 'none', color: 'white' }}>
        <Text style={{ color: 'white' }} strong>
          💡 Pro Tip:
        </Text>
        <Paragraph style={{ color: 'white', marginBottom: 0, marginTop: 8 }}>
          Want to add more state properties? Edit{' '}
          <Text code style={{ color: '#fff', background: 'rgba(0,0,0,0.2)' }}>
            antdThemeConfig.tsx
          </Text>{' '}
          and follow the pattern shown there. You can map any InitialState property to Ant Design
          tokens!
        </Paragraph>
      </Card>
    </div>
  )
}

export default StateIntegrationDemo
