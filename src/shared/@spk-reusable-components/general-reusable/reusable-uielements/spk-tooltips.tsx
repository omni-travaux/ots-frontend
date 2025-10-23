import React from 'react'
import { OverlayTrigger, Tooltip } from 'react-bootstrap'
import type { OverlayTriggerRenderProps, OverlayTriggerType } from 'react-bootstrap/OverlayTrigger'

interface SpkTooltipsProps {
  title?: string
  id?: string
  children: React.ReactElement | ((props: OverlayTriggerRenderProps) => React.ReactNode)
  tooltipClass?: string
  trigger?: OverlayTriggerType | OverlayTriggerType[]
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'auto' //make placement optional
}

const SpkTooltips: React.FC<SpkTooltipsProps> = ({
  title,
  id,
  children,
  tooltipClass,
  trigger,
  placement,
}) => {
  return (
    <OverlayTrigger
      placement={placement}
      trigger={trigger}
      overlay={
        <Tooltip id={id} className={tooltipClass}>
          {title}
        </Tooltip>
      }
    >
      {children}
    </OverlayTrigger>
  )
}

export default SpkTooltips
