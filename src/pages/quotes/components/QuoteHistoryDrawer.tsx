import React from 'react'
import { Drawer, Timeline, Tag, Typography, Space, Empty } from 'antd'
import {
  FileTextOutlined,
  EditOutlined,
  MailOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
  StopOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/fr'
import type { QuoteHistory } from '@redux/features/quote'
import {
  getHistoryActionColor,
  getHistoryActionIcon,
  getHistoryActionLabel,
  type HistoryActionValue,
} from '@redux/features/quote/quote.enums.ts'

dayjs.extend(relativeTime)
dayjs.locale('fr')

const { Text } = Typography

interface DevisHistoryDrawerProps {
  open: boolean
  onClose: () => void
  history: QuoteHistory[]
  devisNumber?: string
}

const DevisHistoryDrawer: React.FC<DevisHistoryDrawerProps> = ({
  open,
  onClose,
  history,
  devisNumber,
}) => {
  // Determine action type from status change
  const getActionFromEntry = (entry: QuoteHistory): HistoryActionValue => {
    if (!entry.oldStatus && entry.newStatus === 'DRAFT') return 'creation'
    if (entry.newStatus === 'ACCEPTED') return 'acceptance'
    if (entry.newStatus === 'REJECTED') return 'rejection'
    if (entry.newStatus === 'CANCELLED') return 'cancellation'
    if (entry.newStatus === 'SENT') return 'emailSent'
    if (entry.oldStatus && entry.newStatus) return 'statusChange'
    return 'modification'
  }

  const getActionIcon = (entry: QuoteHistory) => {
    const action = getActionFromEntry(entry)
    const iconName = getHistoryActionIcon(action)
    const color = getHistoryActionColor(action)
    const IconMap: Record<string, React.ReactNode> = {
      FileTextOutlined: <FileTextOutlined style={{ color }} />,
      EditOutlined: <EditOutlined style={{ color }} />,
      MailOutlined: <MailOutlined style={{ color }} />,
      SwapOutlined: <EditOutlined style={{ color }} />,
      CheckCircleOutlined: <CheckCircleOutlined style={{ color }} />,
      CloseCircleOutlined: <CloseCircleOutlined style={{ color }} />,
      CopyOutlined: <CopyOutlined style={{ color }} />,
      StopOutlined: <StopOutlined style={{ color }} />,
    }
    return IconMap[iconName] ?? <FileTextOutlined style={{ color }} />
  }

  const getActionColor = (entry: QuoteHistory): string => {
    const action = getActionFromEntry(entry)
    switch (action) {
      case 'creation':
        return 'blue'
      case 'modification':
        return 'orange'
      case 'emailSent':
        return 'purple'
      case 'statusChange':
        return 'cyan'
      case 'acceptance':
        return 'success'
      case 'rejection':
        return 'error'
      case 'duplication':
        return 'geekblue'
      case 'cancellation':
        return 'default'
      default:
        return 'default'
    }
  }

  const renderEntryContent = (entry: QuoteHistory) => {
    const action = getActionFromEntry(entry)
    return (
      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Space>
          <Tag color={getActionColor(entry)}>{getHistoryActionLabel(action)}</Tag>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {dayjs(entry.eventDate).format('DD/MM/YYYY HH:mm')}
          </Text>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            ({dayjs(entry.eventDate).fromNow()})
          </Text>
        </Space>

        {entry.createdBy && <Text strong>Par: {entry.createdBy}</Text>}

        {action === 'statusChange' && entry.oldStatus && entry.newStatus && (
          <Space>
            <Text>Statut changé de</Text>
            <Tag color="default">{entry.oldStatus}</Tag>
            <Text>à</Text>
            <Tag color="processing">{entry.newStatus}</Tag>
          </Space>
        )}

        {action === 'emailSent' && entry.comment && (
          <Text type="secondary">
            <MailOutlined /> {entry.comment}
          </Text>
        )}

        {action === 'modification' && entry.comment && (
          <Text type="secondary">Détails: {entry.comment}</Text>
        )}

        {action === 'duplication' && entry.comment && (
          <Text type="secondary">
            <CopyOutlined /> {entry.comment}
          </Text>
        )}

        {action === 'acceptance' && (
          <Text type="success">
            <CheckCircleOutlined /> Le devis a été accepté par le client
          </Text>
        )}

        {action === 'rejection' && (
          <Space direction="vertical" size={0}>
            <Text type="danger">
              <CloseCircleOutlined /> Le devis a été refusé par le client
            </Text>
            {entry.comment && <Text type="secondary">Raison: {entry.comment}</Text>}
          </Space>
        )}

        {action === 'cancellation' && entry.comment && (
          <Text type="secondary">Raison: {entry.comment}</Text>
        )}
      </Space>
    )
  }

  const sortedHistory = [...history].sort((a, b) => {
    return dayjs(b.eventDate).valueOf() - dayjs(a.eventDate).valueOf()
  })

  return (
    <Drawer
      title={
        <Space>
          <FileTextOutlined />
          <span>Historique du devis {devisNumber ?? ''}</span>
        </Space>
      }
      placement="right"
      width={600}
      onClose={onClose}
      open={open}
    >
      {sortedHistory.length === 0 ? (
        <Empty description="Aucun historique disponible" />
      ) : (
        <>
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary">
              {sortedHistory.length} événement{sortedHistory.length > 1 ? 's' : ''}
            </Text>
          </div>

          <Timeline mode="left">
            {sortedHistory.map(entry => (
              <Timeline.Item key={entry.id} dot={getActionIcon(entry)}>
                {renderEntryContent(entry)}
              </Timeline.Item>
            ))}
          </Timeline>
        </>
      )}
    </Drawer>
  )
}

export default DevisHistoryDrawer
