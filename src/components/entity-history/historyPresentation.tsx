import React from 'react'
import type { Tag } from 'antd'
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CopyOutlined,
  DollarOutlined,
  EditOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  HistoryOutlined,
  InfoCircleOutlined,
  MailOutlined,
  MinusCircleOutlined,
  StopOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import type { GlobalToken } from 'antd/es/theme/interface'
import {
  HistoryAction,
  type HistoryActionValue,
  getHistoryActionIcon,
  getHistoryActionLabel,
} from '@redux/features/quote/quote.enums.ts'
import type { EntityHistoryEntry } from './types'

export const INVOICE_HISTORY_EVENT_LABELS: Record<string, string> = {
  CREATED: 'Facture créée',
  STATUS_CHANGED: 'Changement de statut',
  PAYMENT_ADDED: 'Paiement ajouté',
  PAYMENT_REMOVED: 'Paiement supprimé',
  PAYMENT_UPDATED: 'Paiement modifié',
  PDF_GENERATED: 'PDF généré',
}

export function getInvoiceHistoryTypeLabel(eventType: string): string {
  return INVOICE_HISTORY_EVENT_LABELS[eventType] ?? eventType.replace(/_/g, ' ')
}

export interface HistoryPresentationVisual {
  accent: string
  iconBg: string
  icon: React.ReactNode
  tagColor: React.ComponentProps<typeof Tag>['color']
}

export function getInvoiceHistoryPresentation(
  eventType: string,
  token: GlobalToken
): HistoryPresentationVisual {
  switch (eventType) {
    case 'CREATED':
      return {
        accent: token.colorInfo,
        iconBg: token.colorInfoBg,
        icon: <FileTextOutlined />,
        tagColor: 'geekblue',
      }
    case 'STATUS_CHANGED':
      return {
        accent: token.colorPrimary,
        iconBg: token.colorPrimaryBg,
        icon: <SwapOutlined />,
        tagColor: 'processing',
      }
    case 'PAYMENT_ADDED':
      return {
        accent: token.colorSuccess,
        iconBg: token.colorSuccessBg,
        icon: <DollarOutlined />,
        tagColor: 'success',
      }
    case 'PAYMENT_REMOVED':
      return {
        accent: token.colorError,
        iconBg: token.colorErrorBg,
        icon: <MinusCircleOutlined />,
        tagColor: 'error',
      }
    case 'PAYMENT_UPDATED':
      return {
        accent: token.colorWarning,
        iconBg: token.colorWarningBg,
        icon: <EditOutlined />,
        tagColor: 'warning',
      }
    case 'PDF_GENERATED':
      return {
        accent: token.colorPrimary,
        iconBg: token.colorFillTertiary,
        icon: <FilePdfOutlined />,
        tagColor: 'purple',
      }
    default:
      return {
        accent: token.colorTextSecondary,
        iconBg: token.colorFillTertiary,
        icon: <HistoryOutlined />,
        tagColor: 'default',
      }
  }
}

export function inferQuoteHistoryAction(entry: EntityHistoryEntry): HistoryActionValue {
  
  if (
    !entry.oldStatus &&
    entry.newStatus === 'DRAFT' &&
    entry.comment &&
    /dupliqu/i.test(entry.comment)
  ) {
    return HistoryAction.DUPLICATION
  }
  if (!entry.oldStatus && entry.newStatus === 'DRAFT') return HistoryAction.CREATION
  if (entry.newStatus === 'ACCEPTED') return HistoryAction.ACCEPTANCE
  if (entry.newStatus === 'REJECTED') return HistoryAction.REJECTION
  if (entry.newStatus === 'CANCELLED') return HistoryAction.CANCELLATION
  if (entry.newStatus === 'SENT') return HistoryAction.EMAIL_SENT
  if (entry.oldStatus && entry.newStatus) return HistoryAction.STATUS_CHANGE
  return HistoryAction.MODIFICATION
}

const QUOTE_ACTION_TAG_COLOR: Record<
  HistoryActionValue,
  React.ComponentProps<typeof Tag>['color']
> = {
  [HistoryAction.CREATION]: 'geekblue',
  [HistoryAction.MODIFICATION]: 'warning',
  [HistoryAction.EMAIL_SENT]: 'purple',
  [HistoryAction.STATUS_CHANGE]: 'cyan',
  [HistoryAction.ACCEPTANCE]: 'success',
  [HistoryAction.REJECTION]: 'error',
  [HistoryAction.DUPLICATION]: 'geekblue',
  [HistoryAction.CANCELLATION]: 'default',
}

function quoteActionTokenSurface(
  action: HistoryActionValue,
  token: GlobalToken
): { accent: string; iconBg: string } {
  switch (action) {
    case HistoryAction.CREATION:
      return { accent: token.colorInfo, iconBg: token.colorInfoBg }
    case HistoryAction.MODIFICATION:
      return { accent: token.colorWarning, iconBg: token.colorWarningBg }
    case HistoryAction.EMAIL_SENT:
      return { accent: token.colorPrimary, iconBg: token.colorPrimaryBg }
    case HistoryAction.STATUS_CHANGE:
      return { accent: token.colorPrimary, iconBg: token.colorPrimaryBg }
    case HistoryAction.ACCEPTANCE:
      return { accent: token.colorSuccess, iconBg: token.colorSuccessBg }
    case HistoryAction.REJECTION:
      return { accent: token.colorError, iconBg: token.colorErrorBg }
    case HistoryAction.DUPLICATION:
      return { accent: token.colorInfo, iconBg: token.colorInfoBg }
    case HistoryAction.CANCELLATION:
      return { accent: token.colorTextSecondary, iconBg: token.colorFillTertiary }
    default:
      return { accent: token.colorTextSecondary, iconBg: token.colorFillTertiary }
  }
}

function renderQuoteHistoryIcon(action: HistoryActionValue, accent: string): React.ReactNode {
  const iconName = getHistoryActionIcon(action)
  const style = { color: accent, fontSize: 16 }
  const IconMap: Record<string, React.ReactNode> = {
    FileTextOutlined: <FileTextOutlined style={style} />,
    EditOutlined: <EditOutlined style={style} />,
    MailOutlined: <MailOutlined style={style} />,
    SwapOutlined: <SwapOutlined style={style} />,
    CheckCircleOutlined: <CheckCircleOutlined style={style} />,
    CloseCircleOutlined: <CloseCircleOutlined style={style} />,
    CopyOutlined: <CopyOutlined style={style} />,
    StopOutlined: <StopOutlined style={style} />,
    InfoCircleOutlined: <InfoCircleOutlined style={style} />,
  }
  return IconMap[iconName] ?? <InfoCircleOutlined style={style} />
}

export function getQuoteHistoryPresentation(
  entry: EntityHistoryEntry,
  token: GlobalToken
): HistoryPresentationVisual & { typeLabel: string } {
  const action = inferQuoteHistoryAction(entry)
  const { accent, iconBg } = quoteActionTokenSurface(action, token)
  return {
    accent,
    iconBg,
    icon: renderQuoteHistoryIcon(action, accent),
    tagColor: QUOTE_ACTION_TAG_COLOR[action] ?? 'default',
    typeLabel: getHistoryActionLabel(action),
  }
}
