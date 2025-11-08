import React, { Fragment, useEffect } from 'react'
import { data$, setAttributes } from '../shared/layouts-components/services/switcherServices'
import AntdThemeProvider from '../shared/layouts-components/services/antdThemeConfig'

interface WrapperProps {
  children: React.ReactNode
}

const RootWrapper: React.FC<WrapperProps> = ({ children }) => {
  useEffect(() => {
    // Subscribe to state changes
    const subscription = data$.subscribe(() => {
      setAttributes() // Update <html> attributes when state changes
    })
    // Initial attribute setup
    setAttributes()

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AntdThemeProvider>
      <Fragment>{children}</Fragment>
    </AntdThemeProvider>
  )
}

export default RootWrapper
