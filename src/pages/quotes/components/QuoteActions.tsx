import React, { useState } from 'react'
import { Button, Dropdown, Modal, Form, Input, Space, message, Tag, Alert } from 'antd'
import {
  FilePdfOutlined,
  CopyOutlined,
  SendOutlined,
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  EditOutlined,
  MoreOutlined,
  HistoryOutlined,
  SyncOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { generatePdf, regeneratePdf, updateQuoteStatus, duplicateQuote, deleteQuote } from '@redux/features/quote'
import type { QuoteSummary } from '@redux/features/quote'
import type { QuoteStatusValue } from '@redux/features/quote/quote.enums'
import { type AppDispatch, useAppDispatch } from '@redux/store.tsx'
import { ALLOWED_STATUS_TRANSITIONS } from '@redux/features/quote/quote.enums'

const { TextArea } = Input

interface QuoteActionsProps {
  quote: QuoteSummary
  pdfUrl?: string | null
  onEdit?: () => void
  onViewHistory?: () => void
  onSuccess?: () => void
  onDelete?: () => void
  compact?: boolean
}

const QuoteActions: React.FC<QuoteActionsProps> = ({
  quote,
  pdfUrl,
  onEdit,
  onViewHistory,
  onSuccess,
  onDelete,
  compact = false,
}) => {
  const dispatch: AppDispatch = useAppDispatch()
  const [loading, setLoading] = useState(false)
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [duplicateModalVisible, setDuplicateModalVisible] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [form] = Form.useForm()
  const [duplicateForm] = Form.useForm()

  const handleOpenOrGeneratePdf = async () => {
    if (pdfUrl) {
      window.open(pdfUrl, '_blank')
      return
    }
    try {
      setLoading(true)
      const result = await dispatch(generatePdf(quote.id)).unwrap()
      window.open(result.url, '_blank')
      message.success('PDF généré avec succès')
    } catch (_error) {
      message.error('Erreur lors de la génération du PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleRegeneratePdf = async () => {
    try {
      setLoading(true)
      const result = await dispatch(regeneratePdf(quote.id)).unwrap()
      window.open(result.url, '_blank')
      message.success('PDF regénéré avec succès')
    } catch (_error) {
      message.error('Erreur lors de la regénération du PDF')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (values: { comment?: string }) => {
    if (!quote.id) {
      message.error('ID du devis manquant')
      return
    }
    try {
      setLoading(true)
      await dispatch(
        updateQuoteStatus({
          id: quote.id,
          status: selectedStatus as QuoteStatusValue,
          reason: values.comment,
        })
      ).unwrap()
      message.success('Statut mis à jour avec succès')
      setStatusModalVisible(false)
      form.resetFields()
      onSuccess?.()
    } catch (_error) {
      message.error('Erreur lors de la mise à jour du statut')
    } finally {
      setLoading(false)
    }
  }

  const handleDuplicate = async (_values: { subject?: string; validityDate?: string }) => {
    if (!quote.id) {
      message.error('ID du devis manquant')
      return
    }
    try {
      setLoading(true)
      await dispatch(duplicateQuote(quote.id)).unwrap()
      message.success('Devis dupliqué avec succès')
      setDuplicateModalVisible(false)
      duplicateForm.resetFields()
      onSuccess?.()
    } catch (_error) {
      message.error('Erreur lors de la duplication du devis')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!quote.id) {
      message.error('ID du devis manquant')
      return
    }
    try {
      setLoading(true)
      await dispatch(deleteQuote(quote.id)).unwrap()
      message.success('Devis supprimé avec succès')
      onDelete ? onDelete() : onSuccess?.()
    } catch (_error) {
      message.error('Erreur lors de la suppression du devis')
    } finally {
      setLoading(false)
    }
  }

  const openStatusModal = (status: string) => {
    setSelectedStatus(status)
    setStatusModalVisible(true)
  }

  const handleQuickStatusChange = async (newStatus: string, comment?: string) => {
    try {
      setLoading(true)
      await dispatch(
        updateQuoteStatus({
          id: quote.id,
          status: newStatus as QuoteStatusValue,
          reason: comment,
        })
      ).unwrap()
      message.success(`Statut mis à jour: ${getStatusLabel(newStatus)}`)
      onSuccess?.()
    } catch (_error) {
      message.error('Erreur lors de la mise à jour du statut')
    } finally {
      setLoading(false)
    }
  }

  const getStatusActionLabel = (status: QuoteStatusValue): string => {
    const labels: Record<QuoteStatusValue, string> = {
      DRAFT: 'Brouillon',
      SENT: 'Envoyer au client',
      PENDING: 'Marquer en attente',
      ACCEPTED: 'Accepter',
      REJECTED: 'Rejeter',
      EXPIRED: 'Expiré',
      CANCELLED: 'Annuler',
      INVOICED: 'Facturer',
      ARCHIVED: 'Archiver',
    }
    return labels[status] || status
  }

  const getStatusActionIcon = (status: QuoteStatusValue) => {
    const icons: Record<QuoteStatusValue, React.ReactNode> = {
      DRAFT: <EditOutlined />,
      SENT: <SendOutlined />,
      PENDING: <HistoryOutlined />,
      ACCEPTED: <CheckOutlined />,
      REJECTED: <CloseOutlined />,
      EXPIRED: <CloseOutlined />,
      CANCELLED: <CloseOutlined />,
      INVOICED: <FilePdfOutlined />,
      ARCHIVED: <DeleteOutlined />,
    }
    return icons[status] ?? null
  }

  const isDangerStatus = (status: QuoteStatusValue): boolean => {
    return ['REJECTED', 'CANCELLED', 'EXPIRED', 'ARCHIVED'].includes(status)
  }

  const getAvailableStatusActions = () => {
    const actions: NonNullable<MenuProps['items']> = []
    const allowedTransitions = ALLOWED_STATUS_TRANSITIONS[quote.status] || []

    allowedTransitions.forEach((targetStatus) => {
      let label = getStatusActionLabel(targetStatus)
      let onClick = () => openStatusModal(targetStatus)

      if (quote.status === 'REJECTED' && targetStatus === 'DRAFT') {
        label = 'Réactiver pour révision'
        onClick = () => {
          void handleQuickStatusChange('DRAFT', 'Devis réactivé pour révision après rejet')
        }
      }

      if (quote.status === 'EXPIRED' && targetStatus === 'DRAFT') {
        label = 'Réactiver'
        onClick = () => {
          void handleQuickStatusChange('DRAFT', 'Devis réactivé après expiration')
        }
      }

      if (quote.status === 'CANCELLED' && targetStatus === 'DRAFT') {
        label = 'Réactiver'
        onClick = () => {
          void handleQuickStatusChange('DRAFT', 'Devis réactivé après annulation')
        }
      }

      actions.push({
        key: targetStatus,
        label,
        icon: getStatusActionIcon(targetStatus),
        onClick,
        danger: isDangerStatus(targetStatus),
      })
    })

    return actions
  }

  const canDelete = quote.status === 'DRAFT' || quote.status === 'CANCELLED'

  const menuItems: MenuProps['items'] = [
    {
      key: 'pdf',
      label: pdfUrl ? 'Ouvrir PDF' : 'Générer PDF',
      icon: <FilePdfOutlined />,
      onClick: () => {
        void handleOpenOrGeneratePdf()
      },
    },
    ...(pdfUrl
      ? [
          {
            key: 'regenerate-pdf',
            label: 'Regénérer PDF',
            icon: <SyncOutlined />,
            onClick: () => {
              void handleRegeneratePdf()
            },
          },
        ]
      : []),
    {
      key: 'duplicate',
      label: 'Dupliquer',
      icon: <CopyOutlined />,
      onClick: () => setDuplicateModalVisible(true),
    },
    ...getAvailableStatusActions(),
    {
      type: 'divider',
    },
    {
      key: 'history',
      label: "Voir l'historique",
      icon: <HistoryOutlined />,
      onClick: onViewHistory,
    },
    ...(onEdit
      ? [
          {
            key: 'edit',
            label: 'Modifier',
            icon: <EditOutlined />,
            onClick: onEdit,
            disabled: !['DRAFT', 'SENT', 'REJECTED'].includes(quote.status),
          },
        ]
      : []),
    ...(canDelete
      ? [
          {
            type: 'divider' as const,
          },
          {
            key: 'delete',
            label: 'Supprimer',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: handleDelete,
          },
        ]
      : []),
  ]

  const renderQuickActions = () => {
    if (compact) {
      return (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<FilePdfOutlined />}
            onClick={handleOpenOrGeneratePdf}
            loading={loading}
          />
          <Dropdown menu={{ items: menuItems }} trigger={['click']}>
            <Button type="text" size="small" icon={<MoreOutlined />} />
          </Dropdown>
        </Space>
      )
    }

    const buttons = [
      <Button
        key="pdf"
        type="primary"
        icon={<FilePdfOutlined />}
        onClick={handleOpenOrGeneratePdf}
        loading={loading}
      >
        {pdfUrl ? 'Ouvrir PDF' : 'PDF'}
      </Button>,
    ]

    const allowedTransitions = ALLOWED_STATUS_TRANSITIONS[quote.status] || []
    const canSend = allowedTransitions.includes('SENT')
    buttons.push(
      <Button
        key="send"
        type="default"
        icon={<SendOutlined />}
        onClick={() => canSend ? handleQuickStatusChange('SENT', 'Devis envoyé au client') : null}
        loading={loading}
        disabled={!canSend}
        title={!canSend ? `Cannot send from ${quote.status} status` : 'Send to client'}
      >
        Envoyer
      </Button>
    )

    if ((quote.status === 'SENT' || quote.status === 'PENDING') && allowedTransitions.includes('ACCEPTED')) {
      buttons.push(
        <Button
          key="accept"
          type="default"
          icon={<CheckOutlined />}
          onClick={() => openStatusModal('ACCEPTED')}
          loading={loading}
          style={{ color: '#52c41a', borderColor: '#52c41a' }}
        >
          Accepter
        </Button>
      )
    }

    if ((quote.status === 'SENT' || quote.status === 'PENDING') && allowedTransitions.includes('REJECTED')) {
      buttons.push(
        <Button
          key="reject"
          danger
          icon={<CloseOutlined />}
          onClick={() => openStatusModal('REJECTED')}
          loading={loading}
        >
          Rejeter
        </Button>
      )
    }

    if (quote.status === 'ACCEPTED' && allowedTransitions.includes('INVOICED')) {
      buttons.push(
        <Button
          key="invoice"
          type="default"
          icon={<FilePdfOutlined />}
          onClick={() => handleQuickStatusChange('INVOICED', 'Devis facturé')}
          loading={loading}
        >
          Facturer
        </Button>
      )
    }

    if ((quote.status === 'REJECTED' || quote.status === 'EXPIRED' || quote.status === 'CANCELLED') && allowedTransitions.includes('DRAFT')) {
      buttons.push(
        <Button
          key="reactivate"
          icon={<SendOutlined />}
          onClick={() => handleQuickStatusChange('DRAFT', 'Devis réactivé')}
          loading={loading}
        >
          Réactiver
        </Button>
      )
    }

    if (onEdit && (allowedTransitions.includes('DRAFT') || ['DRAFT', 'SENT', 'REJECTED'].includes(quote.status))) {
      buttons.push(
        <Button key="edit" icon={<EditOutlined />} onClick={onEdit}>
          Modifier
        </Button>
      )
    }

    buttons.push(
      <Button
        key="duplicate"
        icon={<CopyOutlined />}
        onClick={() => setDuplicateModalVisible(true)}
      >
        Dupliquer
      </Button>,
      <Dropdown key="more" menu={{ items: menuItems }} trigger={['click']}>
        <Button icon={<MoreOutlined />}>Plus</Button>
      </Dropdown>
    )

    return <Space>{buttons}</Space>
  }

  return (
    <>
      {renderQuickActions()}

      <Modal
        title="Changer le statut du devis"
        open={statusModalVisible}
        onOk={() => form.submit()}
        onCancel={() => {
          setStatusModalVisible(false)
          form.resetFields()
        }}
        confirmLoading={loading}
        width={520}
      >
        <Form form={form} onFinish={handleStatusChange} layout="vertical">
          <Alert
            message="Changement de statut"
            description={
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div>
                  Statut actuel:{' '}
                  <Tag color={getStatusColor(quote.status)}>{getStatusLabel(quote.status)}</Tag>
                </div>
                <div>
                  Nouveau statut:{' '}
                  <Tag color={getStatusColor(selectedStatus)}>{getStatusLabel(selectedStatus)}</Tag>
                </div>
              </Space>
            }
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
          <Form.Item
            label="Commentaire"
            name="comment"
            rules={[
              {
                required: ['REJECTED', 'CANCELLED'].includes(selectedStatus),
                message: 'Un commentaire est requis pour ce changement de statut',
              },
            ]}
          >
            <TextArea
              rows={4}
              placeholder={
                ['REJECTED', 'CANCELLED'].includes(selectedStatus)
                  ? 'Veuillez indiquer la raison...'
                  : 'Ajouter un commentaire (optionnel)...'
              }
            />
          </Form.Item>
        </Form>
      </Modal>

      {}
      <Modal
        title="Dupliquer le devis"
        open={duplicateModalVisible}
        onOk={() => duplicateForm.submit()}
        onCancel={() => {
          setDuplicateModalVisible(false)
          duplicateForm.resetFields()
        }}
        confirmLoading={loading}
      >
        <Form form={duplicateForm} onFinish={handleDuplicate} layout="vertical">
          <Form.Item
            label="Nouvel objet (optionnel)"
            name="subject"
            initialValue={`${quote.subject} (Copie)`}
          >
            <Input placeholder="Objet du devis" />
          </Form.Item>
          <Form.Item label="Date de validité (optionnel)" name="validityDate">
            <Input type="date" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    DRAFT: 'Brouillon',
    SENT: 'Envoyé',
    PENDING: 'En attente',
    ACCEPTED: 'Accepté',
    REJECTED: 'Rejeté',
    CANCELLED: 'Annulé',
    EXPIRED: 'Expiré',
    INVOICED: 'Facturé',
    ARCHIVED: 'Archivé',
  }
  return labels[status] || status
}

const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    DRAFT: 'default',
    SENT: 'processing',
    PENDING: 'warning',
    ACCEPTED: 'success',
    REJECTED: 'error',
    CANCELLED: 'default',
    EXPIRED: 'default',
    INVOICED: 'cyan',
    ARCHIVED: 'default',
  }
  return colors[status] || 'default'
}

export default QuoteActions
