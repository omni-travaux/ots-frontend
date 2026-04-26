import React from 'react'
import { Drawer, Space } from 'antd'
import { FileTextOutlined } from '@ant-design/icons'
import type { QuoteHistory } from '@redux/features/quote'
import { EntityHistoryTimeline } from '@/components/entity-history'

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
      <EntityHistoryTimeline
        variant="quote"
        entries={history}
        emptyDescription="Aucun historique disponible"
      />
    </Drawer>
  )
}

export default DevisHistoryDrawer
