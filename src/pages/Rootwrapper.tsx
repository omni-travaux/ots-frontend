import React, { Fragment, useEffect } from 'react'
import { data$, setAttributes } from '../shared/layouts-components/services/switcherServices'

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

  return <Fragment>{children}</Fragment>
}

export default RootWrapper
