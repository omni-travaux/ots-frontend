import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Drawer,
  Empty,
  Form,
  Input,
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
} from 'antd'
import {
  AppstoreOutlined,
  BarsOutlined,
  BugOutlined,
  CommentOutlined,
  DeleteOutlined,
  EditOutlined,
  HolderOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
  SearchOutlined,
  SendOutlined,
  ToolOutlined,
  UserOutlined,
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
import Pageheader from '@/shared/layouts-components/pageheader/pageheader'

const { Text, Paragraph } = Typography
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
}) => (
  <div
    onClick={() => !isDragging && onOpen(ticket.id)}
    style={{
      background: 'var(--custom-white)',
      border: '1px solid var(--default-border)',
      borderLeft: `3px solid ${PRIORITY_COLOR[ticket.priority]}`,
      borderRadius: 6,
      padding: '10px 12px',
      cursor: isDragging ? 'grabbing' : 'pointer',
      boxShadow: isDragging ? '0 8px 24px rgba(0,0,0,0.18)' : undefined,
      opacity: isDragging ? 0.95 : 1,
      userSelect: 'none',
    }}
  >
    {}
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 8 }}>
      <span style={{ color: TYPE_COLOR[ticket.type], fontSize: 13, marginTop: 2, flexShrink: 0 }}>
        {TYPE_ICON[ticket.type]}
      </span>
      <Text strong style={{ fontSize: 13, lineHeight: '18px', flex: 1 }}>
        {ticket.title}
      </Text>
      <span
        {...dragHandleProps}
        style={{ color: '#d9d9d9', cursor: 'grab', flexShrink: 0, fontSize: 14, marginTop: 2 }}
        onClick={e => e.stopPropagation()}
      >
        <HolderOutlined />
      </span>
    </div>

    {}
    <Space size={4} wrap style={{ marginBottom: 8 }}>
      <Tag
        style={{
          fontSize: 11,
          padding: '0 5px',
          margin: 0,
          borderColor: PRIORITY_COLOR[ticket.priority],
          color: PRIORITY_COLOR[ticket.priority],
          background: 'transparent',
        }}
      >
        {PRIORITY_LABEL[ticket.priority]}
      </Tag>
      {ticket.projectName && (
        <Tag color="geekblue" style={{ fontSize: 11, padding: '0 5px', margin: 0 }}>
          {ticket.projectName}
        </Tag>
      )}
    </Space>

    {}
    <div
      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
      onClick={e => e.stopPropagation()}
    >
      {ticket.assignedTo ? (
        <Tooltip title={`Assigné à ${ticket.assignedTo}`}>
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: STATUS_ACCENT.IN_PROGRESS,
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
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: '#f0f0f0',
              border: '1px dashed #d9d9d9',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#bbb',
              fontSize: 10,
              flexShrink: 0,
            }}
          >
            <UserOutlined />
          </div>
        </Tooltip>
      )}

      <Text type="secondary" style={{ fontSize: 11, flex: 1 }}>
        #{ticket.id} · {formatDate(ticket.createdAt ?? '')}
      </Text>

      {ticket.commentCount > 0 && (
        <Space size={2} style={{ color: '#8c8c8c', fontSize: 11 }}>
          <CommentOutlined />
          <span>{ticket.commentCount}</span>
        </Space>
      )}

      {isAdminUser && !isDragging && (
        <Space size={2}>
          <Popconfirm
            title="Supprimer ce ticket ?"
            onConfirm={e => {
              e?.stopPropagation()
              void onDelete(ticket.id)
            }}
          >
            <Button
              size="small"
              type="text"
              danger
              icon={<DeleteOutlined />}
              style={{ padding: '0 4px' }}
              onClick={e => e.stopPropagation()}
            />
          </Popconfirm>
        </Space>
      )}
    </div>
  </div>
)

interface DraggableCardProps extends Omit<CardContentProps, 'dragHandleProps' | 'isDragging'> {
  isDragActive: boolean
}

const DraggableCard: React.FC<DraggableCardProps> = ({ ticket, isDragActive, ...rest }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(ticket.id),
    data: { ticket },
  })

  return (
    <div
      ref={setNodeRef}
      style={{
        marginBottom: 8,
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
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div
      style={{
        flex: '0 0 280px',
        minHeight: 200,
        background: STATUS_BG[status],
        border: `1px solid ${isOver && isDragActive ? STATUS_ACCENT[status] : STATUS_BORDER[status]}`,
        borderRadius: 8,
        overflow: 'hidden',
        transition: 'border-color 0.15s',
        boxShadow: isOver && isDragActive ? `0 0 0 2px ${STATUS_ACCENT[status]}33` : undefined,
      }}
    >
      {}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '10px 14px',
          borderBottom: `1px solid ${STATUS_BORDER[status]}`,
          background: isOver && isDragActive ? `${STATUS_ACCENT[status]}10` : STATUS_BG[status],
          transition: 'background 0.15s',
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: STATUS_ACCENT[status],
            flexShrink: 0,
          }}
        />
        <Text strong style={{ fontSize: 13, color: STATUS_ACCENT[status], flex: 1 }}>
          {STATUS_LABEL[status]}
        </Text>
        <div
          style={{
            background: STATUS_ACCENT[status],
            color: '#fff',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 600,
            padding: '0 7px',
            lineHeight: '18px',
          }}
        >
          {tickets.length}
        </div>
      </div>

      {}
      <div
        ref={setNodeRef}
        style={{
          padding: 10,
          minHeight: 80,
          background: isOver && isDragActive ? `${STATUS_ACCENT[status]}08` : 'transparent',
          transition: 'background 0.15s',
        }}
      >
        {tickets.length === 0 && !isDragActive && (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#bfbfbf', fontSize: 12 }}>
            Aucun ticket
          </div>
        )}
        {isOver && isDragActive && tickets.length === 0 && (
          <div
            style={{
              border: `2px dashed ${STATUS_ACCENT[status]}`,
              borderRadius: 6,
              height: 60,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: STATUS_ACCENT[status],
              fontSize: 12,
            }}
          >
            Déposer ici
          </div>
        )}
        {tickets.map(ticket => (
          <DraggableCard key={ticket.id} ticket={ticket} isDragActive={isDragActive} {...rest} />
        ))}
      </div>
    </div>
  )
}

const SupportPage: React.FC = () => {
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
        title: '',
        key: 'actions',
        width: 60,
        render: (_: unknown, record: TicketSummaryDto) =>
          isAdminUser ? (
            <Popconfirm
              title="Supprimer ce ticket ?"
              onConfirm={() => {
                void handleDelete(record.id)
              }}
            >
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Popconfirm>
          ) : null,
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

  return (
    <>
      <Seo title="Support" />
      <Pageheader title="Support" currentPage="Support" activePage="Support" />
      <div className="container-fluid">
        {}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
            flexWrap: 'wrap',
          }}
        >
          <Input
            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="Rechercher un ticket…"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            allowClear
            style={{ width: 220 }}
          />
          <Select
            placeholder="Type"
            allowClear
            style={{ width: 130 }}
            value={filterType}
            onChange={setFilterType}
            options={Object.entries(TYPE_LABEL).map(([v, l]) => ({ value: v, label: l }))}
          />
          <Select
            placeholder="Priorité"
            allowClear
            style={{ width: 120 }}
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
          <div style={{ flex: 1 }} />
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
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            Nouvelle demande
          </Button>
        </div>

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
                  gap: 12,
                  alignItems: 'flex-start',
                  overflowX: 'auto',
                  paddingBottom: 16,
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
                  <div style={{ width: 280, filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.2))' }}>
                    <TicketCardContent ticket={activeTicket} isDragging {...cardProps} />
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          ))}

        {}
        {viewMode === 'list' && (
          <Card styles={{ body: { padding: 0 } }}>
            <Table
              rowKey="id"
              dataSource={filteredItems}
              columns={columns}
              loading={isLoading}
              size="small"
              pagination={{ pageSize: 20 }}
              locale={{ emptyText: <Empty description="Aucune demande" /> }}
              onRow={record => ({ onDoubleClick: () => openDetail(record.id) })}
            />
          </Card>
        )}
      </div>

      {}
      <Drawer
        title="Nouvelle demande"
        open={createOpen}
        onClose={() => {
          setCreateOpen(false)
          createForm.resetFields()
        }}
        width={520}
        destroyOnHidden
        footer={
          <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
            <Button
              onClick={() => {
                setCreateOpen(false)
                createForm.resetFields()
              }}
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
      >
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
      </Drawer>

      {}
      <Drawer
        title={
          current ? (
            <Space>
              <span style={{ color: TYPE_COLOR[current.type] }}>{TYPE_ICON[current.type]}</span>
              <Tag
                style={{
                  background: STATUS_BG[current.status],
                  borderColor: STATUS_BORDER[current.status],
                  color: STATUS_ACCENT[current.status],
                }}
              >
                {STATUS_LABEL[current.status]}
              </Tag>
              <span style={{ fontWeight: 600 }}>
                #{current.id} — {current.title}
              </span>
            </Space>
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
        width={620}
        destroyOnHidden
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
            {}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 8,
                background: 'var(--light)',
                border: '1px solid var(--default-border)',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 100 }}>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Type
                </Text>
                <Tag
                  style={{
                    width: 'fit-content',
                    borderColor: TYPE_COLOR[current.type],
                    color: TYPE_COLOR[current.type],
                    background: 'transparent',
                  }}
                >
                  {TYPE_LABEL[current.type]}
                </Tag>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 100 }}>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Priorité
                </Text>
                <Tag
                  style={{
                    width: 'fit-content',
                    borderColor: PRIORITY_COLOR[current.priority],
                    color: PRIORITY_COLOR[current.priority],
                    background: 'transparent',
                  }}
                >
                  {PRIORITY_LABEL[current.priority]}
                </Tag>
              </div>
              {current.projectName && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 100 }}>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Projet
                  </Text>
                  <Tag color="geekblue" style={{ width: 'fit-content' }}>
                    {current.projectName}
                  </Tag>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 100 }}>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Assigné à
                </Text>
                {current.assignedTo ? (
                  <Space size={4}>
                    <div
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: STATUS_ACCENT.IN_PROGRESS,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontSize: 9,
                        fontWeight: 600,
                      }}
                    >
                      {current.assignedTo.slice(0, 2).toUpperCase()}
                    </div>
                    <Text style={{ fontSize: 12 }}>{current.assignedTo}</Text>
                  </Space>
                ) : (
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    —
                  </Text>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 120 }}>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  Soumis par
                </Text>
                <Text style={{ fontSize: 12 }}>
                  {current.createdBy} · {formatDate(current.createdAt ?? '')}
                </Text>
              </div>
            </div>

            {/* Description */}
            <Card size="small" style={{ marginBottom: 16, background: 'var(--custom-white)' }}>
              <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                {current.description}
              </Paragraph>
            </Card>

            {}
            {editOpen && isAdminUser && (
              <Card
                size="small"
                title="Modifier le ticket"
                style={{ marginBottom: 16 }}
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

            {}
            <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 12 }}>
              Activité ({current.comments.length})
            </Text>
            {current.comments.length === 0 ? (
              <Alert
                message="Aucun commentaire pour l'instant."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            ) : (
              <Timeline
                style={{ marginBottom: 16 }}
                items={current.comments.map(c => ({
                  key: c.id,
                  color: 'blue',
                  children: (
                    <div>
                      <Space style={{ marginBottom: 4 }}>
                        <Text strong>{c.createdBy ?? 'Inconnu'}</Text>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {formatDate(c.createdAt ?? '')}
                        </Text>
                      </Space>
                      <div style={{ whiteSpace: 'pre-wrap', fontSize: 13 }}>{c.content}</div>
                    </div>
                  ),
                }))}
              />
            )}
            {current.status !== 'CLOSED' && (
              <Space.Compact style={{ width: '100%' }}>
                <TextArea
                  rows={2}
                  placeholder="Ajouter un commentaire…"
                  value={commentText}
                  onChange={e => setCommentText(e.target.value)}
                  onPressEnter={e => {
                    if (!e.shiftKey) {
                      e.preventDefault()
                      void handleComment()
                    }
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
                  style={{ height: 'auto' }}
                />
              </Space.Compact>
            )}
            {current.status === 'CLOSED' && (
              <Alert
                message="Ce ticket est fermé. Ouvrez-en un nouveau si nécessaire."
                type="warning"
                showIcon
              />
            )}
          </>
        )}
      </Drawer>
    </>
  )
}

export default SupportPage
