import React from 'react'
import face9 from '@assets/images/faces/9.jpg'
import type { SimpleContact } from '@/components/pages/core/crm/wizard/contactTypes'
import { Button, Card, Flex, Image, Tooltip, theme } from 'antd'

interface SelectedContactChipPropos {
  contact: SimpleContact
  onRemove: (id: string | number) => void
}

const SelectedContactChip: React.FC<SelectedContactChipPropos> = ({ contact, onRemove }) => {
  const { token } = theme.useToken()
  const width = 300
  return (
    <Card
      hoverable
      size="small"
      style={{
        border: `1px solid ${token.colorBorderSecondary}`,
        background: token.colorBgContainer,
        padding: 0,
      }}
      bodyStyle={{ padding: 10 }}
    >
      <Flex align="center" justify="space-between" style={{ width: '100%' }}>
        <Flex align="center" gap={12} style={{ minWidth: 0 }}>
          <Image
            src={face9}
            alt="Contact Avatar"
            width={40}
            height={40}
            style={{ borderRadius: '50%', objectFit: 'cover' }}
            preview={false}
          />
          <Flex vertical style={{ minWidth: 0 }}>
            <Tooltip title={contact.name} placement="top">
              <div
                style={{
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: width - 110,
                }}
              >
                {contact.name || 'Unnamed'}
              </div>
            </Tooltip>
            <Tooltip title={contact.email} placement="bottom">
              <div
                style={{
                  color: token.colorTextSecondary,
                  fontSize: 12,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: width - 110,
                }}
              >
                {contact.email || 'no-email@example.com'}
              </div>
            </Tooltip>
            {contact.phone && (
              <Tooltip title={contact.phone} placement="bottom">
                <div
                  style={{
                    color: token.colorTextSecondary,
                    fontSize: 12,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: width - 110,
                  }}
                >
                  {contact.phone}
                </div>
              </Tooltip>
            )}
          </Flex>
        </Flex>
        <Flex gap={4} align="center">
          <Tooltip title="Remove">
            <Button
              type="default"
              danger
              size="small"
              onClick={() => onRemove(contact.id)}
              icon={<i className="ri-delete-bin-line" />}
            />
          </Tooltip>
        </Flex>
      </Flex>
    </Card>
  )
}

export default SelectedContactChip
