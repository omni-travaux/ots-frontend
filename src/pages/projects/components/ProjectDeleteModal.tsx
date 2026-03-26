import { useState } from 'react'
import { Alert, Button, Checkbox, Modal, Space, Spin, Typography } from 'antd'
import {
  ExclamationCircleOutlined,
  StopOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import type { ProjectDeletionCheck } from '@/redux/features/project/project.types'

const { Text } = Typography

interface Props {
  projectName: string
  open: boolean
  check: ProjectDeletionCheck | null
  loading: boolean
  deleting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ProjectDeleteModal({
  projectName,
  open,
  check,
  loading,
  deleting,
  onConfirm,
  onCancel,
}: Props) {
  const [acknowledged, setAcknowledged] = useState(false)

  const handleClose = () => {
    setAcknowledged(false)
    onCancel()
  }

  const renderContent = () => {
    if (loading || !check) {
      return (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <Spin />
          <div style={{ marginTop: 8 }}>Vérification en cours…</div>
        </div>
      )
    }

    if (check.tier === 'BLOCKED') {
      return (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Alert
            type="error"
            icon={<StopOutlined />}
            showIcon
            message="Suppression impossible"
            description={`Ce projet a ${check.paidInvoices} facture(s) payée(s) pour un total de ${check.paidInvoicesTotal.toLocaleString('fr-MA')} MAD. Les factures payées sont des documents comptables et ne peuvent pas être supprimées.`}
          />
          <Text type="secondary">
            Pour archiver ce projet, changez son statut en "Annulé".
          </Text>
        </Space>
      )
    }

    const items: string[] = []
    if (check.acceptedQuotes > 0) items.push(`${check.acceptedQuotes} devis accepté(s)`)
    if (check.sentQuotes > 0) items.push(`${check.sentQuotes} devis envoyé(s)`)
    if (check.draftQuotes > 0) items.push(`${check.draftQuotes} devis brouillon(s)`)
    if (check.draftInvoices > 0) items.push(`${check.draftInvoices} facture(s) brouillon`)
    if (check.unpaidInvoices > 0) items.push(`${check.unpaidInvoices} facture(s) impayée(s)`)
    if (check.expenses > 0) items.push(`${check.expenses} dépense(s)`)
    if (check.tickets > 0) items.push(`${check.tickets} ticket(s) support`)

    if (check.tier === 'WARN') {
      return (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Alert
            type="warning"
            icon={<WarningOutlined />}
            showIcon
            message="Données liées seront supprimées"
            description={
              <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
                {items.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            }
          />
          {check.totalInvoicesAmount > 0 && (
            <Text type="danger">
              Montant total des factures : {check.totalInvoicesAmount.toLocaleString('fr-MA')} MAD
            </Text>
          )}
          <Checkbox
            checked={acknowledged}
            onChange={e => setAcknowledged(e.target.checked)}
          >
            Je comprends que toutes ces données seront définitivement supprimées
          </Checkbox>
        </Space>
      )
    }

    // SAFE
    return (
      <Text>
        Êtes-vous sûr de vouloir supprimer le projet <strong>"{projectName}"</strong> ?
        Cette action est irréversible.
      </Text>
    )
  }

  const footer = () => {
    if (loading || !check) return null
    if (check.tier === 'BLOCKED') {
      return (
        <Button onClick={handleClose}>Fermer</Button>
      )
    }
    return (
      <Space>
        <Button onClick={handleClose}>Annuler</Button>
        <Button
          danger
          type="primary"
          loading={deleting}
          disabled={check.tier === 'WARN' && !acknowledged}
          onClick={onConfirm}
        >
          Supprimer
        </Button>
      </Space>
    )
  }

  const icon =
    check?.tier === 'BLOCKED'
      ? <StopOutlined style={{ color: '#ff4d4f' }} />
      : <ExclamationCircleOutlined style={{ color: check?.tier === 'WARN' ? '#faad14' : '#ff4d4f' }} />

  return (
    <Modal
      open={open}
      title={
        <Space>
          {icon}
          Supprimer le projet
        </Space>
      }
      onCancel={handleClose}
      footer={footer()}
      destroyOnHidden
    >
      {renderContent()}
    </Modal>
  )
}
