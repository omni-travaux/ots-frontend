import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Divider,
  Drawer,
  Dropdown,
  Empty,
  Form,
  Input,
  Modal,
  Popconfirm,
  Row,
  Select,
  Space,
  Spin,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Typography,
  message,
  Flex,
  theme,
} from 'antd'
import {
  AppstoreOutlined,
  BarsOutlined,
  BugOutlined,
  CommentOutlined,
  DeleteOutlined,
  EditOutlined,
  HolderOutlined,
  MoreOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
  SendOutlined,
  ToolOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CustomerServiceOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import {
  fetchTickets,
  fetchTicket,
  createTicket,
  updateTicket,
  addComment,
  deleteTicket,
  clearCurrentTicket,
} from '@redux/features/ticket'
import type {
  TicketSummaryDto,
  TicketType,
  TicketPriority,
  TicketStatus,
} from '@redux/features/ticket'
import { ProjectSearchSelect } from '@/components/ProjectSearchSelect'
import { fetchMe } from '@redux/features/user'
import { formatDate } from '@pages/quotes/utils/formatters'
import Seo from '@/shared/layouts-components/seo/seo'

const { Text, Paragraph, Title } = Typography
const { TextArea } = Input

const TYPE_LABEL: Record<TicketType, string> = {
  BUG: 'Bug',
  REMARK: 'Remarque',
  FEATURE_REQUEST: 'Suggestion',
  QUESTION: 'Question',
}

const TYPE_COLOR: Record<TicketType, string> = {
  BUG: '#f5222d',
  REMARK: '#1677ff',
  FEATURE_REQUEST: '#722ed1',
  QUESTION: '#13c2c2',
}

const TYPE_ICON: Record<TicketType, React.ReactNode> = {
  BUG: <BugOutlined />,
  REMARK: <CommentOutlined />,
  FEATURE_REQUEST: <ToolOutlined />,
  QUESTION: <QuestionCircleOutlined />,
}

const PRIORITY_COLOR: Record<TicketPriority, string> = {
  LOW: '#8c8c8c',
  MEDIUM: '#1677ff',
  HIGH: '#fa8c16',
  CRITICAL: '#f5222d',
}

const PRIORITY_LABEL: Record<TicketPriority, string> = {
  LOW: 'Faible',
  MEDIUM: 'Normale',
  HIGH: 'Haute',
  CRITICAL: 'Critique',
}

const STATUS_LABEL: Record<TicketStatus, string> = {
  OPEN: 'Ouvert',
  IN_PROGRESS: 'En cours',
  RESOLVED: 'Résolu',
  CLOSED: 'Fermé',
}

const STATUS_BG: Record<TicketStatus, string> = {
  OPEN: '#e6f4ff',
  IN_PROGRESS: '#fff7e6',
  RESOLVED: '#f6ffed',
  CLOSED: '#f5f5f5',
}

const STATUS_BORDER: Record<TicketStatus, string> = {
  OPEN: '#91caff',
  IN_PROGRESS: '#ffd591',
  RESOLVED: '#b7eb8f',
  CLOSED: '#d9d9d9',
}

const STATUS_ACCENT: Record<TicketStatus, string> = {
  OPEN: '#1677ff',
  IN_PROGRESS: '#fa8c16',
  RESOLVED: '#52c41a',
  CLOSED: '#8c8c8c',
}

const COLUMNS: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']

interface CardContentProps {
  ticket: TicketSummaryDto
  isDragging?: boolean
  isAdminUser: boolean
  onOpen: (id: number) => void
  onDelete: (id: number) => void
  onStatusChange: (ticket: TicketSummaryDto, status: TicketStatus) => void
  dragHandleProps?: React.HTMLAttributes<HTMLSpanElement>
}

const TicketCardContent: React.FC<CardContentProps> = ({
  ticket,
  isDragging = false,
  isAdminUser,
  onOpen,
  onDelete,
  dragHandleProps,
}) => {
  const { token } = theme.useToken()
  const pri = PRIORITY_COLOR[ticket.priority]

  return (
    <div
      onClick={() => !isDragging && onOpen(ticket.id)}
      style={{
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderLeft: `4px solid ${pri}`,
        borderRadius: token.borderRadiusLG,
        padding: token.paddingSM,
        cursor: isDragging ? 'grabbing' : 'pointer',
        boxShadow: isDragging ? token.boxShadowSecondary : `0 1px 2px ${token.colorFillQuaternary}`,
        opacity: isDragging ? 0.95 : 1,
        userSelect: 'none',
        transition: 'box-shadow 0.2s, transform 0.15s',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          marginBottom: 8,
          minWidth: 0,
        }}
      >
        <span
          style={{
            color: TYPE_COLOR[ticket.type],
            fontSize: 14,
            marginTop: 1,
            flexShrink: 0,
            lineHeight: 1,
          }}
        >
          {TYPE_ICON[ticket.type]}
        </span>
        <Text
          strong
          style={{
            fontSize: 13,
            lineHeight: 1.35,
            flex: 1,
            minWidth: 0,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {ticket.title}
        </Text>
        <span
          {...dragHandleProps}
          style={{
            color: token.colorTextQuaternary,
            cursor: 'grab',
            flexShrink: 0,
            fontSize: 14,
            marginTop: 1,
            padding: '0 2px',
          }}
          onClick={e => e.stopPropagation()}
        >
          <HolderOutlined />
        </span>
        {isAdminUser && !isDragging && (
          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                {
                  key: 'delete',
                  danger: true,
                  icon: <DeleteOutlined />,
                  label: 'Supprimer',
                  onClick: ({ domEvent }) => {
                    domEvent.stopPropagation()
                    Modal.confirm({
                      title: 'Supprimer ce ticket ?',
                      content: 'Cette action est définitive.',
                      okText: 'Supprimer',
                      okType: 'danger',
                      cancelText: 'Annuler',
                      onOk: () => onDelete(ticket.id),
                    })
                  },
                },
              ],
            }}
            getPopupContainer={n => n.parentElement ?? document.body}
          >
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined />}
              style={{ flexShrink: 0, marginTop: -2, marginRight: -4 }}
              onClick={e => e.stopPropagation()}
            />
          </Dropdown>
        )}
      </div>

      <Space size={4} wrap style={{ marginBottom: 10 }}>
        <Tag
          style={{
            fontSize: 11,
            padding: '0 6px',
            margin: 0,
            borderColor: pri,
            color: pri,
            background: `${pri}14`,
            borderRadius: token.borderRadiusSM,
          }}
        >
          {PRIORITY_LABEL[ticket.priority]}
        </Tag>
        {ticket.projectName && (
          <Tag
            style={{
              fontSize: 11,
              padding: '0 6px',
              margin: 0,
              borderColor: token.colorInfoBorder,
              color: token.colorInfo,
              background: token.colorInfoBg,
              borderRadius: token.borderRadiusSM,
            }}
          >
            {ticket.projectName}
          </Tag>
        )}
      </Space>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          paddingTop: 8,
          borderTop: `1px solid ${token.colorSplit}`,
          minWidth: 0,
        }}
        onClick={e => e.stopPropagation()}
      >
        {ticket.assignedTo ? (
          <Tooltip title={`Assigné à ${ticket.assignedTo}`}>
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${token.colorPrimary} 0%, ${token.colorInfo} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 10,
                fontWeight: 600,
                flexShrink: 0,
              }}
            >
              {ticket.assignedTo.slice(0, 2).toUpperCase()}
            </div>
          </Tooltip>
        ) : (
          <Tooltip title="Non assigné">
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: token.colorFillQuaternary,
                border: `1px dashed ${token.colorBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: token.colorTextQuaternary,
                fontSize: 11,
                flexShrink: 0,
              }}
            >
              <UserOutlined />
            </div>
          </Tooltip>
        )}

        <Text type="secondary" style={{ fontSize: 11, flex: 1, minWidth: 0 }} ellipsis>
          #{ticket.id} · {formatDate(ticket.createdAt ?? '')}
        </Text>

        {ticket.commentCount > 0 && (
          <Space size={4} style={{ color: token.colorTextSecondary, fontSize: 11, flexShrink: 0 }}>
            <CommentOutlined />
            <span>{ticket.commentCount}</span>
          </Space>
        )}
      </div>
    </div>
  )
}

type DraggableCardProps = Omit<CardContentProps, 'dragHandleProps' | 'isDragging'>

const DraggableCard: React.FC<DraggableCardProps> = ({ ticket, ...rest }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(ticket.id),
    data: { ticket },
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        opacity: isDragging ? 0.35 : 1,
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      <TicketCardContent
        ticket={ticket}
        isDragging={false}
        dragHandleProps={{ ...attributes, ...listeners }}
        {...rest}
      />
    </div>
  )
}

interface DroppableColumnProps {
  status: TicketStatus
  tickets: TicketSummaryDto[]
  isAdminUser: boolean
  onOpen: (id: number) => void
  onDelete: (id: number) => void
  onStatusChange: (ticket: TicketSummaryDto, status: TicketStatus) => void
  isDragActive: boolean
}

const DroppableColumn: React.FC<DroppableColumnProps> = ({
  status,
  tickets,
  isDragActive,
  ...rest
}) => {
  const { token } = theme.useToken()
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const accent = STATUS_ACCENT[status]
  const bg = STATUS_BG[status]
  const border = STATUS_BORDER[status]

  return (
    <div
      style={{
        flex: '1 1 280px',
        minWidth: 272,
        maxWidth: 400,
        minHeight: 220,
        display: 'flex',
        flexDirection: 'column',
        background: `linear-gradient(180deg, ${bg} 0%, ${token.colorBgLayout} 100%)`,
        border: `1px solid ${isOver && isDragActive ? accent : border}`,
        borderRadius: token.borderRadiusLG,
        overflow: 'hidden',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        boxShadow:
          isOver && isDragActive
            ? `0 0 0 2px ${accent}40, ${token.boxShadowTertiary}`
            : token.boxShadowTertiary,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 14px',
          borderBottom: `1px solid ${border}`,
          background: isOver && isDragActive ? `${accent}12` : bg,
          transition: 'background 0.2s',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            background: `linear-gradient(180deg, ${accent} 0%, ${accent}99 100%)`,
            borderRadius: `0 ${token.borderRadiusSM}px ${token.borderRadiusSM}px 0`,
          }}
        />
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: accent,
            flexShrink: 0,
            marginLeft: 6,
            boxShadow: `0 0 0 3px ${accent}35`,
          }}
        />
        <Text strong style={{ fontSize: 13, color: accent, flex: 1, letterSpacing: '0.02em' }}>
          {STATUS_LABEL[status]}
        </Text>
        <div
          style={{
            background: accent,
            color: '#fff',
            borderRadius: token.borderRadiusLG,
            fontSize: 11,
            fontWeight: 700,
            minWidth: 26,
            height: 24,
            padding: '0 8px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontVariantNumeric: 'tabular-nums',
            boxShadow: `0 2px 6px ${accent}55`,
          }}
        >
          {tickets.length}
        </div>
      </div>

      <div
        ref={setNodeRef}
        style={{
          flex: 1,
          padding: 12,
          minHeight: 100,
          background: isOver && isDragActive ? `${accent}0d` : 'transparent',
          transition: 'background 0.2s',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        {tickets.length === 0 && !isDragActive && (
          <div
            style={{
              textAlign: 'center',
              padding: '28px 12px',
              color: token.colorTextQuaternary,
              fontSize: 12,
              border: `1px dashed ${token.colorBorderSecondary}`,
              borderRadius: token.borderRadius,
              background: token.colorBgContainer,
            }}
          >
            Aucun ticket
          </div>
        )}
        {isOver && isDragActive && tickets.length === 0 && (
          <div
            style={{
              border: `2px dashed ${accent}`,
              borderRadius: token.borderRadiusLG,
              minHeight: 72,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: accent,
              fontSize: 12,
              fontWeight: 500,
              background: `${accent}0f`,
            }}
          >
            Déposer ici
          </div>
        )}
        {tickets.map(ticket => (
          <DraggableCard key={ticket.id} ticket={ticket} {...rest} />
        ))}
      </div>
    </div>
  )
}

const SupportPage: React.FC = () => {
  const { token } = theme.useToken()
  const dispatch = useDispatch<AppDispatch>()
  const { items, current, isLoading, isSaving, error } = useSelector((s: RootState) => s.tickets)
  const me = useSelector((s: RootState) => s.users.me)
  const isAdminUser = me?.role === 'ADMIN' || me?.role === 'MANAGER'

  const [viewMode, setViewMode] = useState<'board' | 'list'>('board')
  const [mineOnly, setMineOnly] = useState(false)
  const [searchText, setSearchText] = useState('')
  const [filterType, setFilterType] = useState<string | undefined>()
  const [filterPriority, setFilterPriority] = useState<string | undefined>()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentLoading, setCommentLoading] = useState(false)
  const [activeTicket, setActiveTicket] = useState<TicketSummaryDto | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const [createForm] = Form.useForm<{
    title: string
    description: string
    type: TicketType
    priority: TicketPriority
    projectId?: number
  }>()

  const [editForm] = Form.useForm<{
    title: string
    description: string
    type: TicketType
    priority: TicketPriority
    status: TicketStatus
    assignedTo?: string
  }>()

  useEffect(() => {
    void dispatch(fetchTickets({ mine: mineOnly }))
    if (!me) void dispatch(fetchMe())
  }, [mineOnly])

  const filteredItems = useMemo(() => {
    return items.filter(t => {
      if (searchText && !t.title.toLowerCase().includes(searchText.toLowerCase())) return false
      if (filterType && t.type !== filterType) return false
      if (filterPriority && t.priority !== filterPriority) return false
      return true
    })
  }, [items, searchText, filterType, filterPriority])

  const byStatus = useMemo(() => {
    const map: Record<TicketStatus, TicketSummaryDto[]> = {
      OPEN: [],
      IN_PROGRESS: [],
      RESOLVED: [],
      CLOSED: [],
    }
    filteredItems.forEach(t => map[t.status].push(t))
    return map
  }, [filteredItems])

  const ticketKpis = useMemo(() => {
    let open = 0
    let inProgress = 0
    let done = 0
    for (const t of filteredItems) {
      if (t.status === 'OPEN') open++
      else if (t.status === 'IN_PROGRESS') inProgress++
      else if (t.status === 'RESOLVED' || t.status === 'CLOSED') done++
    }
    return { total: filteredItems.length, open, inProgress, done }
  }, [filteredItems])

  const openDetail = useCallback(
    (ticketId: number) => {
      if (current?.id !== ticketId) void dispatch(fetchTicket(ticketId))
      setDrawerOpen(true)
    },
    [current?.id, dispatch]
  )

  const handleQuickStatus = useCallback(
    async (ticket: TicketSummaryDto, status: TicketStatus) => {
      if (ticket.status === status) return
      try {
        await dispatch(
          updateTicket({
            ticketId: ticket.id,
            payload: {
              title: ticket.title,
              description: ticket.description,
              type: ticket.type,
              priority: ticket.priority,
              status,
              assignedTo: ticket.assignedTo ?? null,
              projectId: ticket.projectId ?? null,
            },
          })
        ).unwrap()
      } catch (err) {
        void message.error(err instanceof Error ? err.message : String(err))
      }
    },
    [dispatch]
  )

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const ticket = items.find(t => String(t.id) === String(event.active.id))
      if (ticket) setActiveTicket(ticket)
    },
    [items]
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event
      setActiveTicket(null)
      if (!over) return
      const ticket = items.find(t => String(t.id) === String(active.id))
      if (!ticket) return
      const newStatus = over.id as TicketStatus
      if (newStatus !== ticket.status) void handleQuickStatus(ticket, newStatus)
    },
    [items, handleQuickStatus]
  )

  const handleCreate = async () => {
    const values = await createForm.validateFields()
    try {
      await dispatch(createTicket(values)).unwrap()
      void message.success('Demande envoyée')
      createForm.resetFields()
      setCreateOpen(false)
    } catch (err) {
      void message.error(err instanceof Error ? err.message : String(err))
    }
  }

  const handleUpdate = async () => {
    if (!current) return
    const values = await editForm.validateFields()
    try {
      await dispatch(
        updateTicket({
          ticketId: current.id,
          payload: {
            ...values,
            assignedTo: values.assignedTo ?? null,
            projectId: current.projectId ?? null,
          },
        })
      ).unwrap()
      void message.success('Ticket mis à jour')
      setEditOpen(false)
    } catch (err) {
      void message.error(err instanceof Error ? err.message : String(err))
    }
  }

  const handleComment = async () => {
    if (!current || !commentText.trim()) return
    setCommentLoading(true)
    try {
      await dispatch(
        addComment({ ticketId: current.id, payload: { content: commentText.trim() } })
      ).unwrap()
      setCommentText('')
    } catch (err) {
      void message.error(err instanceof Error ? err.message : String(err))
    } finally {
      setCommentLoading(false)
    }
  }

  const handleAssignToMe = async () => {
    if (!current || !me) return
    try {
      await dispatch(
        updateTicket({
          ticketId: current.id,
          payload: {
            title: current.title,
            description: current.description,
            type: current.type,
            priority: current.priority,
            status: current.status,
            assignedTo: me.username,
            projectId: current.projectId ?? null,
          },
        })
      ).unwrap()
      void message.success(`Assigné à ${me.username}`)
    } catch (err) {
      void message.error(err instanceof Error ? err.message : String(err))
    }
  }

  const handleDelete = useCallback(
    async (ticketId: number) => {
      try {
        await dispatch(deleteTicket(ticketId)).unwrap()
        void message.success('Ticket supprimé')
        if (drawerOpen) {
          setDrawerOpen(false)
          dispatch(clearCurrentTicket())
        }
      } catch (err) {
        void message.error(err instanceof Error ? err.message : String(err))
      }
    },
    [dispatch, drawerOpen]
  )

  // ─── Table columns ──────────────────────────────────────────────────────────
  const columns = useMemo(
    () => [
      {
        title: 'Titre',
        dataIndex: 'title',
        key: 'title',
        ellipsis: true,
        render: (title: string, record: TicketSummaryDto) => (
          <Button
            type="link"
            style={{ padding: 0, textAlign: 'left', height: 'auto' }}
            onClick={() => openDetail(record.id)}
          >
            <Space>
              <span style={{ color: TYPE_COLOR[record.type] }}>{TYPE_ICON[record.type]}</span>
              {title}
            </Space>
          </Button>
        ),
      },
      {
        title: 'Type',
        dataIndex: 'type',
        key: 'type',
        render: (v: TicketType) => (
          <Tag
            style={{ borderColor: TYPE_COLOR[v], color: TYPE_COLOR[v], background: 'transparent' }}
          >
            {TYPE_LABEL[v]}
          </Tag>
        ),
      },
      {
        title: 'Priorité',
        dataIndex: 'priority',
        key: 'priority',
        render: (v: TicketPriority) => (
          <Tag
            style={{
              borderColor: PRIORITY_COLOR[v],
              color: PRIORITY_COLOR[v],
              background: 'transparent',
            }}
          >
            {PRIORITY_LABEL[v]}
          </Tag>
        ),
      },
      {
        title: 'Statut',
        dataIndex: 'status',
        key: 'status',
        render: (v: TicketStatus) => (
          <Tag
            style={{
              background: STATUS_BG[v],
              borderColor: STATUS_BORDER[v],
              color: STATUS_ACCENT[v],
            }}
          >
            {STATUS_LABEL[v]}
          </Tag>
        ),
      },
      {
        title: 'Projet',
        dataIndex: 'projectName',
        key: 'projectName',
        render: (v: string) => v ?? <Text type="secondary">—</Text>,
      },
      {
        title: 'Assigné à',
        dataIndex: 'assignedTo',
        key: 'assignedTo',
        render: (v: string) => v ?? <Text type="secondary">—</Text>,
      },
      {
        title: '',
        dataIndex: 'commentCount',
        key: 'commentCount',
        render: (v: number) => <Badge count={v} showZero color="#8c8c8c" />,
      },
      {
        title: 'Soumis par',
        dataIndex: 'createdBy',
        key: 'createdBy',
        render: (v: string) => <Text type="secondary">{v ?? '—'}</Text>,
      },
      {
        title: 'Date',
        dataIndex: 'createdAt',
        key: 'createdAt',
        render: (v: string) => formatDate(v),
      },
      {
        title: ' ',
        key: 'actions',
        fixed: 'right' as const,
        width: 72,
        align: 'center' as const,
        render: (_: unknown, record: TicketSummaryDto) =>
          isAdminUser ? (
            <Popconfirm
              title="Supprimer ce ticket ?"
              okText="Supprimer"
              okType="danger"
              cancelText="Annuler"
              placement="leftTop"
              getPopupContainer={trigger => trigger.closest('.ant-table') ?? document.body}
              onConfirm={() => {
                void handleDelete(record.id)
              }}
            >
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                aria-label="Supprimer"
                onClick={e => e.stopPropagation()}
              />
            </Popconfirm>
          ) : (
            <span />
          ),
      },
    ],
    [isAdminUser, openDetail, handleDelete]
  )

  const cardProps = useMemo(
    () => ({
      isAdminUser,
      onOpen: openDetail,
      onDelete: handleDelete,
      onStatusChange: handleQuickStatus,
    }),
    [isAdminUser, openDetail, handleDelete, handleQuickStatus]
  )

  const supportStat = (icon: React.ReactNode, label: string, value: number, accent: string) => (
    <div
      style={{
        flex: '1 1 140px',
        minWidth: 0,
        padding: '16px 18px',
        borderRadius: token.borderRadiusLG,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        borderTop: `3px solid ${accent}`,
        boxShadow: token.boxShadowTertiary,
      }}
    >
      <Flex align="center" gap={12}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: `${accent}20`,
            color: accent,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
          }}
        >
          {icon}
        </div>
        <div>
          <Text type="secondary" style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.05em' }}>
            {label}
          </Text>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              color: token.colorTextHeading,
              lineHeight: 1.2,
            }}
          >
            {value}
          </div>
        </div>
      </Flex>
    </div>
  )

  return (
    <>
      <Seo title="Support" />
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: '0 16px 40px' }}>
        {}
        <div
          style={{
            marginBottom: 20,
            padding: '28px 32px',
            borderRadius: 20,
            position: 'relative',
            overflow: 'hidden',
            background: `linear-gradient(135deg, ${token.colorInfoBg} 0%, ${token.colorBgContainer} 50%, ${token.colorPrimaryBg} 100%)`,
            border: `1px solid ${token.colorBorderSecondary}`,
            boxShadow: token.boxShadowSecondary,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `radial-gradient(ellipse 80% 60% at 100% 0%, ${token.colorPrimary}12 0%, transparent 55%)`,
              pointerEvents: 'none',
            }}
          />
          <Flex
            justify="space-between"
            align="flex-start"
            gap={20}
            wrap="wrap"
            style={{ position: 'relative', zIndex: 1 }}
          >
            <Flex align="flex-start" gap={16}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: `linear-gradient(145deg, ${token.colorInfo} 0%, ${token.colorPrimary} 100%)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: 26,
                  boxShadow: `0 8px 24px ${token.colorPrimary}35`,
                }}
              >
                <CustomerServiceOutlined />
              </div>
              <div>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.14em',
                    color: token.colorInfo,
                    textTransform: 'uppercase',
                  }}
                >
                  Centre d&apos;aide
                </Text>
                <Title level={3} style={{ margin: '6px 0 4px', color: token.colorTextHeading }}>
                  Tickets & demandes
                </Title>
                <Text type="secondary" style={{ fontSize: 14, maxWidth: 480, display: 'block' }}>
                  Glissez les cartes entre colonnes, filtrez par type ou priorité, ou passez en vue
                  liste.
                </Text>
              </div>
            </Flex>
            <Button
              type="primary"
              size="large"
              icon={<ThunderboltOutlined />}
              onClick={() => setCreateOpen(true)}
              style={{
                height: 44,
                borderRadius: token.borderRadiusLG,
                boxShadow: `0 6px 20px ${token.colorPrimary}45`,
              }}
            >
              Nouvelle demande
            </Button>
          </Flex>
        </div>

        {}
        <Flex gap={12} wrap="wrap" style={{ marginBottom: 20 }}>
          {supportStat(<AppstoreOutlined />, 'Filtrés', ticketKpis.total, token.colorPrimary)}
          {supportStat(<CommentOutlined />, 'Ouverts', ticketKpis.open, token.colorWarning)}
          {supportStat(<ClockCircleOutlined />, 'En cours', ticketKpis.inProgress, token.colorInfo)}
          {supportStat(<SendOutlined />, 'Terminés', ticketKpis.done, token.colorSuccess)}
        </Flex>

        <Card
          size="small"
          title={
            <Space>
              <SearchOutlined style={{ color: token.colorTextSecondary }} />
              <span style={{ fontWeight: 600 }}>Recherche & vue</span>
            </Space>
          }
          extra={
            <Space.Compact>
              <Tooltip title="Vue tableau">
                <Button
                  icon={<AppstoreOutlined />}
                  type={viewMode === 'board' ? 'primary' : 'default'}
                  onClick={() => setViewMode('board')}
                />
              </Tooltip>
              <Tooltip title="Vue liste">
                <Button
                  icon={<BarsOutlined />}
                  type={viewMode === 'list' ? 'primary' : 'default'}
                  onClick={() => setViewMode('list')}
                />
              </Tooltip>
            </Space.Compact>
          }
          styles={{ body: { paddingTop: 12 } }}
          style={{
            marginBottom: 16,
            borderRadius: token.borderRadiusLG,
            borderColor: token.colorBorderSecondary,
          }}
        >
          <Flex align="center" gap={10} wrap="wrap">
            <Input
              className="erp-input-hint"
              size="large"
              prefix={<SearchOutlined style={{ color: token.colorTextQuaternary }} />}
              placeholder="Rechercher un ticket…"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              allowClear
              style={{ width: 260, maxWidth: '100%' }}
            />
            <Select
              placeholder="Type"
              allowClear
              style={{ width: 140 }}
              value={filterType}
              onChange={setFilterType}
              options={Object.entries(TYPE_LABEL).map(([v, l]) => ({ value: v, label: l }))}
            />
            <Select
              placeholder="Priorité"
              allowClear
              style={{ width: 130 }}
              value={filterPriority}
              onChange={setFilterPriority}
              options={Object.entries(PRIORITY_LABEL).map(([v, l]) => ({ value: v, label: l }))}
            />
            <Button
              type={mineOnly ? 'primary' : 'default'}
              icon={<UserOutlined />}
              onClick={() => setMineOnly(v => !v)}
            >
              Mes tickets
            </Button>
          </Flex>
        </Card>

        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 12 }} />}

        {}
        {viewMode === 'board' &&
          (isLoading && items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 80 }}>
              <Spin size="large" />
            </div>
          ) : (
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  alignItems: 'stretch',
                  flexWrap: 'nowrap',
                  overflowX: 'auto',
                  overflowY: 'hidden',
                  paddingBottom: 8,
                  paddingTop: 4,
                  margin: '0 -8px',
                  paddingLeft: 8,
                  paddingRight: 8,
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                {COLUMNS.map(status => (
                  <DroppableColumn
                    key={status}
                    status={status}
                    tickets={byStatus[status]}
                    isDragActive={!!activeTicket}
                    {...cardProps}
                  />
                ))}
              </div>

              <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
                {activeTicket ? (
                  <div
                    style={{
                      width: 320,
                      maxWidth: 'min(320px, 92vw)',
                      filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.18))',
                    }}
                  >
                    <TicketCardContent ticket={activeTicket} isDragging {...cardProps} />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          ))}

        {}
        {viewMode === 'list' && (
          <Card
            styles={{ body: { padding: 0 } }}
            style={{ borderRadius: token.borderRadiusLG, overflow: 'hidden' }}
          >
            <Table<TicketSummaryDto>
              rowKey="id"
              dataSource={filteredItems}
              columns={columns}
              loading={isLoading}
              size="small"
              tableLayout="fixed"
              scroll={{ x: 'max-content' }}
              pagination={{ pageSize: 20, showSizeChanger: false }}
              locale={{ emptyText: <Empty description="Aucune demande" /> }}
              onRow={record => ({
                onDoubleClick: () => openDetail(record.id),
              })}
            />
          </Card>
        )}
      </div>

      <Modal
        title="Nouvelle demande"
        open={createOpen}
        onCancel={() => {
          if (isSaving) return
          setCreateOpen(false)
          createForm.resetFields()
        }}
        width={520}
        centered
        destroyOnClose
        maskClosable={!isSaving}
        closable={!isSaving}
        footer={
          <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
            <Button
              onClick={() => {
                setCreateOpen(false)
                createForm.resetFields()
              }}
              disabled={isSaving}
            >
              Annuler
            </Button>
            <Button
              type="primary"
              loading={isSaving}
              onClick={() => {
                void handleCreate()
              }}
            >
              Envoyer
            </Button>
          </Space>
        }
        styles={{
          content: { borderRadius: token.borderRadiusLG, overflow: 'hidden' as const },
          header: {
            background: 'transparent',
            borderBottom: 'none',
            marginBottom: 0,
            paddingBottom: token.paddingSM,
          },
        }}
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
          Décrivez votre besoin — le suivi se fera sur ce ticket.
        </Text>
        <Form form={createForm} layout="vertical">
          <Form.Item name="title" label="Titre" rules={[{ required: true, message: 'Requis' }]}>
            <Input placeholder="Résumez votre demande en une ligne" />
          </Form.Item>
          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Requis' }]}
          >
            <TextArea rows={5} placeholder="Décrivez le problème ou l'idée en détail…" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="type" label="Type" rules={[{ required: true }]}>
                <Select
                  options={Object.entries(TYPE_LABEL).map(([v, l]) => ({ value: v, label: l }))}
                  placeholder="Sélectionner"
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="Priorité" initialValue="MEDIUM">
                <Select
                  options={Object.entries(PRIORITY_LABEL).map(([v, l]) => ({ value: v, label: l }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="projectId" label="Projet (optionnel)">
            <ProjectSearchSelect />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title={
          current ? (
            <div style={{ minWidth: 0, paddingRight: 8 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    color: TYPE_COLOR[current.type],
                    fontSize: 20,
                    lineHeight: 1,
                    display: 'inline-flex',
                  }}
                >
                  {TYPE_ICON[current.type]}
                </span>
                <Text
                  type="secondary"
                  style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.04em' }}
                >
                  TICKET · #{current.id}
                </Text>
                <Tag
                  style={{
                    background: STATUS_BG[current.status],
                    borderColor: STATUS_BORDER[current.status],
                    color: STATUS_ACCENT[current.status],
                    margin: 0,
                    borderRadius: token.borderRadiusSM,
                  }}
                >
                  {STATUS_LABEL[current.status]}
                </Tag>
              </div>
              <Text
                strong
                style={{
                  display: 'block',
                  fontSize: 16,
                  lineHeight: 1.4,
                  color: token.colorTextHeading,
                  wordBreak: 'break-word',
                }}
              >
                {current.title}
              </Text>
            </div>
          ) : (
            'Détail ticket'
          )
        }
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          dispatch(clearCurrentTicket())
          setEditOpen(false)
        }}
        width={640}
        destroyOnHidden
        styles={{
          header: {
            background: 'transparent',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            paddingBottom: token.paddingSM,
          },
          body: { padding: `${token.paddingMD}px ${token.paddingLG}px ${token.paddingLG}px` },
        }}
        extra={
          isAdminUser && current ? (
            <Space>
              {me && current.assignedTo !== me.username && (
                <Tooltip title="M'assigner ce ticket">
                  <Button
                    size="small"
                    onClick={() => {
                      void handleAssignToMe()
                    }}
                  >
                    M'assigner
                  </Button>
                </Tooltip>
              )}
              <Tooltip title="Modifier">
                <Button
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => {
                    editForm.setFieldsValue({
                      title: current.title,
                      description: current.description,
                      type: current.type,
                      priority: current.priority,
                      status: current.status,
                      assignedTo: current.assignedTo ?? undefined,
                    })
                    setEditOpen(true)
                  }}
                />
              </Tooltip>
              <Popconfirm
                title="Supprimer ce ticket ?"
                onConfirm={() => {
                  void handleDelete(current.id)
                }}
              >
                <Button size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </Space>
          ) : null
        }
      >
        {!current ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <Spin />
          </div>
        ) : (
          <>
            <div
              style={{
                display: 'grid',
                                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: token.marginSM,
                background: token.colorFillAlter,
                border: `1px solid ${token.colorBorderSecondary}`,
                borderRadius: token.borderRadiusLG,
                padding: token.paddingSM,
                marginBottom: token.marginMD,
                boxShadow: token.boxShadowTertiary,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <Text
                  type="secondary"
                  style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em' }}
                >
                  Type
                </Text>
                <Tag
                  style={{
                    width: 'fit-content',
                    maxWidth: '100%',
                    borderColor: TYPE_COLOR[current.type],
                    color: TYPE_COLOR[current.type],
                    background: token.colorBgContainer,
                  }}
                >
                  {TYPE_LABEL[current.type]}
                </Tag>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <Text
                  type="secondary"
                  style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em' }}
                >
                  Priorité
                </Text>
                <Tag
                  style={{
                    width: 'fit-content',
                    maxWidth: '100%',
                    borderColor: PRIORITY_COLOR[current.priority],
                    color: PRIORITY_COLOR[current.priority],
                    background: token.colorBgContainer,
                  }}
                >
                  {PRIORITY_LABEL[current.priority]}
                </Tag>
              </div>
              {current.projectName && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 4,
                    minWidth: 0,
                    maxWidth: '100%',
                    gridColumn: '1 / -1',
                  }}
                >
                  <Text
                    type="secondary"
                    style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em' }}
                  >
                    Projet
                  </Text>
                  <Tag
                    color="geekblue"
                    title={current.projectName}
                    style={{
                      margin: 0,
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {current.projectName}
                  </Tag>
                </div>
              )}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <Text
                  type="secondary"
                  style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em' }}
                >
                  Assigné à
                </Text>
                {current.assignedTo ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      minWidth: 0,
                      maxWidth: '100%',
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        background: `linear-gradient(135deg, ${token.colorInfo} 0%, ${token.colorPrimary} 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 9,
                        fontWeight: 700,
                        flexShrink: 0,
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {current.assignedTo.slice(0, 2).toUpperCase()}
                    </div>
                    <Text
                      ellipsis={{ tooltip: current.assignedTo }}
                      style={{ fontSize: 12, fontWeight: 500, margin: 0, flex: 1, minWidth: 0 }}
                    >
                      {current.assignedTo}
                    </Text>
                  </div>
                ) : (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    —
                  </Text>
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
                <Text
                  type="secondary"
                  style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.04em' }}
                >
                  Création
                </Text>
                <Text style={{ fontSize: 12, lineHeight: 1.45 }}>
                  <span style={{ fontWeight: 500, wordBreak: 'break-word' }}>
                    {current.createdBy}
                  </span>
                  <br />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {formatDate(current.createdAt ?? '')}
                  </Text>
                </Text>
              </div>
            </div>

            <Card
              size="small"
              title={
                <Text style={{ fontSize: 12, fontWeight: 600, color: token.colorTextSecondary }}>
                  Description
                </Text>
              }
              styles={{ body: { paddingTop: 12 } }}
              style={{
                marginBottom: token.marginMD,
                borderColor: token.colorBorderSecondary,
                background: token.colorBgContainer,
                borderRadius: token.borderRadiusLG,
              }}
            >
              <Paragraph
                style={{
                  margin: 0,
                  whiteSpace: 'pre-wrap',
                  color: token.colorText,
                  fontSize: 14,
                  lineHeight: 1.65,
                }}
              >
                {current.description}
              </Paragraph>
            </Card>

            {editOpen && isAdminUser && (
              <Card
                size="small"
                title="Modifier le ticket"
                style={{
                  marginBottom: token.marginMD,
                  borderColor: token.colorBorderSecondary,
                  borderRadius: token.borderRadiusLG,
                }}
                extra={
                  <Button size="small" onClick={() => setEditOpen(false)}>
                    Annuler
                  </Button>
                }
              >
                <Form form={editForm} layout="vertical" size="small">
                  <Form.Item name="title" label="Titre" rules={[{ required: true }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item name="description" label="Description" rules={[{ required: true }]}>
                    <TextArea rows={3} />
                  </Form.Item>
                  <Row gutter={8}>
                    <Col span={8}>
                      <Form.Item name="type" label="Type">
                        <Select
                          options={Object.entries(TYPE_LABEL).map(([v, l]) => ({
                            value: v,
                            label: l,
                          }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="priority" label="Priorité">
                        <Select
                          options={Object.entries(PRIORITY_LABEL).map(([v, l]) => ({
                            value: v,
                            label: l,
                          }))}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item name="status" label="Statut">
                        <Select
                          options={COLUMNS.map(s => ({ value: s, label: STATUS_LABEL[s] }))}
                        />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.Item name="assignedTo" label="Assigné à">
                    <Input
                      placeholder="Nom d'utilisateur"
                      addonAfter={
                        me ? (
                          <span
                            style={{ cursor: 'pointer', color: '#1677ff' }}
                            onClick={() => editForm.setFieldValue('assignedTo', me.username)}
                          >
                            M'assigner
                          </span>
                        ) : null
                      }
                    />
                  </Form.Item>
                  <Button
                    type="primary"
                    size="small"
                    loading={isSaving}
                    onClick={() => {
                      void handleUpdate()
                    }}
                  >
                    Enregistrer
                  </Button>
                </Form>
              </Card>
            )}

            <Card
              size="small"
              title={
                <Space size={8}>
                  <CommentOutlined style={{ color: token.colorInfo }} />
                  <span style={{ fontWeight: 600 }}>Activité</span>
                  <Badge count={current.comments.length} showZero color={token.colorInfo} />
                </Space>
              }
              style={{
                borderColor: token.colorBorderSecondary,
                borderRadius: token.borderRadiusLG,
                background: token.colorBgContainer,
              }}
              styles={{ body: { paddingTop: 12 } }}
            >
              {current.comments.length === 0 ? (
                current.status === 'CLOSED' ? (
                  <Alert
                    message="Ticket fermé — ouvrez une nouvelle demande si nécessaire."
                    type="warning"
                    showIcon
                    style={{ marginBottom: 0, border: 'none', background: token.colorWarningBg }}
                  />
                ) : (
                  <Alert
                    message="Aucun commentaire pour l’instant — répondez ci-dessous."
                    type="info"
                    showIcon
                    style={{ marginBottom: 0, border: 'none', background: token.colorInfoBg }}
                  />
                )
              ) : (
                <Timeline
                  style={{ marginBottom: 0 }}
                  items={current.comments.map(c => ({
                    key: c.id,
                    color: token.colorInfo,
                    children: (
                      <div
                        style={{
                          padding: `${token.paddingXS}px 0 ${token.paddingXS}px`,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'baseline',
                            gap: 8,
                            marginBottom: 6,
                          }}
                        >
                          <Text strong style={{ color: token.colorTextHeading, fontSize: 13 }}>
                            {c.createdBy ?? 'Inconnu'}
                          </Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {formatDate(c.createdAt ?? '')}
                          </Text>
                        </div>
                        <div
                          style={{
                            whiteSpace: 'pre-wrap',
                            fontSize: 13,
                            lineHeight: 1.6,
                            color: token.colorText,
                            padding: `${token.paddingXS}px ${token.paddingSM}px`,
                            background: token.colorFillTertiary,
                            borderRadius: token.borderRadius,
                            border: `1px solid ${token.colorBorderSecondary}`,
                          }}
                        >
                          {c.content}
                        </div>
                      </div>
                    ),
                  }))}
                />
              )}

              {current.status !== 'CLOSED' && (
                <>
                  <Divider
                    style={{
                      margin: `${token.marginSM}px 0`,
                      borderColor: token.colorBorderSecondary,
                    }}
                  />
                  <Text
                    type="secondary"
                    style={{ fontSize: 12, display: 'block', marginBottom: 8, fontWeight: 500 }}
                  >
                    Réponse
                  </Text>
                  <Space.Compact style={{ width: '100%' }} size="small">
                    <TextArea
                      className="erp-input-hint"
                      rows={3}
                      placeholder="Votre message — Entrée pour envoyer, Maj+Entrée pour un saut de ligne"
                      value={commentText}
                      onChange={e => setCommentText(e.target.value)}
                      onPressEnter={e => {
                        if (!e.shiftKey) {
                          e.preventDefault()
                          void handleComment()
                        }
                      }}
                      style={{
                        borderRadius: `${token.borderRadiusLG}px 0 0 ${token.borderRadiusLG}px`,
                      }}
                    />
                    <Button
                      type="primary"
                      icon={<SendOutlined />}
                      loading={commentLoading}
                      disabled={!commentText.trim()}
                      onClick={() => {
                        void handleComment()
                      }}
                      style={{
                        height: 'auto',
                        alignSelf: 'stretch',
                        minWidth: 48,
                        borderRadius: `0 ${token.borderRadiusLG}px ${token.borderRadiusLG}px 0`,
                      }}
                    />
                  </Space.Compact>
                </>
              )}

              {current.status === 'CLOSED' && current.comments.length > 0 && (
                <Alert
                  message="Ce ticket est fermé. Ouvrez une nouvelle demande si besoin."
                  type="warning"
                  showIcon
                  style={{
                    marginTop: token.margin,
                    border: 'none',
                    background: token.colorWarningBg,
                  }}
                />
              )}
            </Card>
          </>
        )}
      </Drawer>
    </>
  )
}

export default SupportPage
