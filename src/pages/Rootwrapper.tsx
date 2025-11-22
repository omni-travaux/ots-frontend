import React, { Fragment, useEffect } from 'react'
import { data$, setAttributes } from '../shared/layouts-components/services/switcherServices'
import AntdThemeProvider from '../shared/layouts-components/services/antdThemeConfig'

interface WrapperProps {
  children: React.ReactNode
}

const RootWrapper: React.FC<WrapperProps> = ({ children }) => {
  useEffect(() => {
    const subscription = data$.subscribe(() => {
      setAttributes()
    })

    setAttributes()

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
