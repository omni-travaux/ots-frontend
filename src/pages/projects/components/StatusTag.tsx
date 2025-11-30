import React from 'react'
import { Tag } from 'antd'
import { type ProjectStatus } from '@redux/features/project/project.types'
import { getStatusColor, getStatusLabel } from '@pages/projects/utils'

interface StatusTagProps {
  status: ProjectStatus
}

const StatusTag: React.FC<StatusTagProps> = ({ status }) => {
  return <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
}

export default StatusTag
