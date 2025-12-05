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
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import {
  generatePdf,
  updateQuoteStatus,
  duplicateQuote,
  deleteQuote,
} from '@redux/features/quote'
import type { QuoteSummary } from '@redux/features/quote'
import type { QuoteStatusValue } from '@redux/features/quote/quote.enums'
import { type AppDispatch, useAppDispatch } from '@redux/store.tsx'

const { TextArea } = Input

interface QuoteActionsProps {
  quote: QuoteSummary
  onEdit?: () => void
  onViewHistory?: () => void
  onSuccess?: () => void
  compact?: boolean // For list view with minimal buttons
}

const QuoteActions: React.FC<QuoteActionsProps> = ({
  quote,
  onEdit,
  onViewHistory,
  onSuccess,
  compact = false,
}) => {
  const dispatch: AppDispatch = useAppDispatch()
  const [loading, setLoading] = useState(false)
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [duplicateModalVisible, setDuplicateModalVisible] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [form] = Form.useForm()
  const [duplicateForm] = Form.useForm()

  const handleGeneratePdf = async () => {
    try {
      setLoading(true)
      const pdfUrl = await dispatch(generatePdf(quote.id)).unwrap()
      // Open PDF in new tab
      window.open(pdfUrl, '_blank')
      message.success('PDF généré avec succès')
    } catch (_error) {
      message.error('Erreur lors de la génération du PDF')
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
      onSuccess?.()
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

  const getAvailableStatusActions = () => {
    const actions: NonNullable<MenuProps['items']> = []

    switch (quote.status) {
      case 'DRAFT':
        actions.push(
          {
            key: 'send',
            label: 'Envoyer au client',
            icon: <SendOutlined />,
            onClick: () => openStatusModal('SENT'),
          },
          {
            key: 'cancel',
            label: 'Annuler',
            icon: <CloseOutlined />,
            danger: true,
            onClick: () => openStatusModal('CANCELLED'),
          }
        )
        break

      case 'SENT':
        actions.push(
          {
            key: 'pending',
            label: 'Marquer en attente',
            icon: <HistoryOutlined />,
            onClick: () => openStatusModal('PENDING'),
          },
          {
            key: 'accepted',
            label: 'Accepter',
            icon: <CheckOutlined />,
            onClick: () => openStatusModal('ACCEPTED'),
          },
          {
            key: 'rejected',
            label: 'Rejeter',
            icon: <CloseOutlined />,
            danger: true,
            onClick: () => openStatusModal('REJECTED'),
          }
        )
        break

      case 'PENDING':
        actions.push(
          {
            key: 'accepted',
            label: 'Accepter',
            icon: <CheckOutlined />,
            onClick: () => openStatusModal('ACCEPTED'),
          },
          {
            key: 'rejected',
            label: 'Rejeter',
            icon: <CloseOutlined />,
            danger: true,
            onClick: () => openStatusModal('REJECTED'),
          }
        )
        break

      case 'ACCEPTED':
        actions.push({
          key: 'invoiced',
          label: 'Facturer',
          icon: <FilePdfOutlined />,
          onClick: () => openStatusModal('INVOICED'),
        })
        break

      case 'REJECTED':
        actions.push(
          {
            key: 'reactivate',
            label: 'Réactiver pour révision',
            icon: <EditOutlined />,
            onClick: () => {
              void handleQuickStatusChange('DRAFT', 'Devis réactivé pour révision après rejet')
            },
          },
          {
            key: 'resend',
            label: 'Réviser et renvoyer',
            icon: <SendOutlined />,
            onClick: onEdit,
          }
        )
        break

      default:
        break
    }

    return actions
  }

  const canDelete = quote.status === 'DRAFT' || quote.status === 'CANCELLED'

  const menuItems: MenuProps['items'] = [
    {
      key: 'pdf',
      label: 'Générer PDF',
      icon: <FilePdfOutlined />,
      onClick: () => {
        void handleGeneratePdf()
      },
    },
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
            onClick={handleGeneratePdf}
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
        onClick={handleGeneratePdf}
        loading={loading}
      >
        PDF
      </Button>,
    ]

    switch (quote.status) {
      case 'DRAFT':
        buttons.push(
          <Button
            key="send"
            type="default"
            icon={<SendOutlined />}
            onClick={() => handleQuickStatusChange('SENT', 'Devis envoyé au client')}
            loading={loading}
          >
            Envoyer
          </Button>
        )
        break

      case 'SENT':
      case 'PENDING':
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
          </Button>,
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
        break

      case 'ACCEPTED':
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
        break

      case 'REJECTED':
        buttons.push(
          <Button
            key="revise"
            type="default"
            icon={<EditOutlined />}
            onClick={onEdit}
            loading={loading}
          >
            Réviser
          </Button>,
          <Button
            key="reactivate"
            icon={<SendOutlined />}
            onClick={() => handleQuickStatusChange('DRAFT', 'Devis réactivé pour révision')}
            loading={loading}
          >
            Réactiver
          </Button>
        )
        break

      default:
        break
    }

    if (onEdit && ['DRAFT', 'SENT', 'REJECTED'].includes(quote.status)) {
      buttons.push(
        <Button
          key="edit"
          icon={<EditOutlined />}
          onClick={onEdit}
        >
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

      {/* Duplicate Modal */}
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
