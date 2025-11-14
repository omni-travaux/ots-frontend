import React from 'react'
import type { InputRef } from 'antd/es/input'
import type { SimpleContact } from '@/components/pages/core/crm/wizard/contactTypes'
import { Button, Card, Col as AntCol, Flex, Input, List, Row as AntRow, Tag, theme } from 'antd'
import SelectedContactChip from '@/components/pages/core/crm/wizard/parts/SelectedContactChip'
import FormStep from '@/components/pages/core/crm/wizard/FormStep'
import { companyContactFields } from '@/components/pages/core/crm/wizard/formStepConfigs'

export const CompanyContactStep: React.FC<{
  contactMode: string
  setContactMode: (mode: string) => void
  searchQuery: string
  setSearchQuery: (query: string) => void
  searchInputRef: React.MutableRefObject<InputRef | null>
  filteredContacts: SimpleContact[]
  selectedContacts: SimpleContact[]
  setSelectedContacts: React.Dispatch<React.SetStateAction<SimpleContact[]>>
  selectContact: (contact: SimpleContact) => void
  removeSelectedContact: (id: string | number) => void
}> = ({
  contactMode,
  setContactMode,
  searchQuery,
  setSearchQuery,
  searchInputRef,
  filteredContacts,
  selectedContacts,
  setSelectedContacts,
  selectContact,
  removeSelectedContact,
}) => {
  const { token } = theme.useToken()
  const shouldRequireNewContact = React.useMemo(
    () => contactMode === 'new' && selectedContacts.length === 0,
    [contactMode, selectedContacts.length]
  )

  const contactFieldsConfig = React.useMemo(
    () =>
      companyContactFields.map(field => ({
        ...field,
        required: shouldRequireNewContact ? field.required : false,
        rules: shouldRequireNewContact
          ? field.rules
          : field.rules?.filter(rule => !(rule as { required?: boolean }).required),
      })),
    [shouldRequireNewContact]
  )

  const handleClearAll = () => setSelectedContacts([])

  const renderSearchResults = () => (
    <Card
      bodyStyle={{ padding: 12 }}
      style={{
        position: 'absolute',
        width: '100%',
        marginTop: 8,
        zIndex: 1000,
        maxHeight: 240,
        overflowY: 'auto',
      }}
    >
      {filteredContacts.length > 0 ? (
        <List
          dataSource={filteredContacts}
          renderItem={contact => (
            <List.Item
              key={contact.id}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <div>
                <div style={{ fontWeight: 500 }}>{contact.name}</div>
                <div style={{ fontSize: 12, color: token.colorTextTertiary }}>{contact.email}</div>
              </div>
              <Flex align="center" gap={8}>
                <span style={{ fontSize: 12, color: token.colorTextTertiary }}>
                  {contact.phone}
                </span>
                <Button size="small" type="default" onClick={() => selectContact(contact)}>
                  Add
                </Button>
              </Flex>
            </List.Item>
          )}
        />
      ) : (
        <div style={{ color: token.colorTextTertiary, fontSize: 12 }}>
          No contacts found. Try creating a new one instead.
        </div>
      )}
    </Card>
  )

  return (
    <div>
      <Flex
        align="center"
        justify="space-between"
        style={{
          background: token.colorFillTertiary,
          padding: 12,
          borderRadius: 8,
          marginBottom: 12,
        }}
      >
        <Flex align="center" gap={8}>
          <i className="ri-user-line" />
          <h5 style={{ margin: 0 }}>Contact Person</h5>
        </Flex>
        <Flex gap={8}>
          <Button
            type={contactMode === 'search' ? 'primary' : 'default'}
            size="small"
            onClick={() => setContactMode('search')}
            icon={<i className="ri-search-line" />}
          >
            Search
          </Button>
          <Button
            type={contactMode === 'new' ? 'primary' : 'default'}
            size="small"
            onClick={() => setContactMode('new')}
          >
            Create New
          </Button>
        </Flex>
      </Flex>

      {contactMode === 'search' && (
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <Input
            ref={searchInputRef}
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            prefix={<i className="ri-search-line" />}
            allowClear
            size="large"
          />

          {searchQuery && renderSearchResults()}
        </div>
      )}

      {selectedContacts.length > 0 && (
        <Card
          style={{
            marginBottom: 16,
            background: token.colorFillTertiary,
            border: `1px solid ${token.colorSuccess}`,
          }}
          bodyStyle={{ padding: 16 }}
        >
          <Flex align="center" justify="space-between" style={{ marginBottom: 12 }}>
            <Flex align="center" gap={8}>
              <i className="ri-user-line" style={{ color: token.colorSuccess }} />
              <Tag color="success" style={{ margin: 0 }}>
                Selected Contacts
              </Tag>
            </Flex>
            <Button type="link" size="small" onClick={handleClearAll}>
              Clear All
            </Button>
          </Flex>

          <AntRow gutter={[8, 8]} justify="center">
            {selectedContacts.map(contact => (
              <AntCol key={String(contact.id)} span={18} flex="auto">
                <SelectedContactChip contact={contact} onRemove={removeSelectedContact} />
              </AntCol>
            ))}
          </AntRow>
        </Card>
      )}

      {contactMode === 'new' && selectedContacts.length === 0 && (
        <Card
          bordered
          style={{ borderColor: token.colorBorderSecondary, background: token.colorBgContainer }}
          bodyStyle={{ padding: 24 }}
        >
          <FormStep fields={contactFieldsConfig} />
        </Card>
      )}
    </div>
  )
}

export default CompanyContactStep
