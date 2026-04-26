import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Space,
  Button,
  Table,
  Input,
  Select,
  Row,
  Col,
  theme,
  Modal,
  Dropdown,
  message,
  Tooltip,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  ProjectOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  SwapOutlined,
  SearchOutlined,
} from '@ant-design/icons'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import {
  type Project,
  type ProjectStatus,
  ProjectStatus as ProjectStatusEnum,
} from '@redux/features/project/project.types'
import type { ProjectDeletionCheck } from '@redux/features/project/project.types'
import { deleteProject } from '@redux/features/project'
import { ClientSearchSelect } from '@/components/ClientSearchSelect'
import { useProjectActions } from './hooks'
import { useProjectStats } from '@pages/projects/hooks'
import { formatCurrency, formatDate } from './utils'
import { ProjectModal, StatusTag } from './components'
import { ProjectDeleteModal } from './components/ProjectDeleteModal'
import { projectApi } from '@/services/api/projectApi'
import Seo from '@/shared/layouts-components/seo/seo'
import { KpiCard, PageHero } from '@/components/ui'

const ProjectsPage: React.FC = () => {
  const { token } = theme.useToken()
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()
  const {
    data: projects,
    isLoading,
    pagination,
  } = useSelector((state: RootState) => state.projects)
  const { handleFetchProjects, handleSearchProjects, handleUpdateStatus } = useProjectActions()
  const stats = useProjectStats(projects)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    status: undefined as string | undefined,
    clientId: undefined as number | undefined,
  })
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [deletionCheck, setDeletionCheck] = useState<ProjectDeletionCheck | null>(null)
  const [deletionCheckLoading, setDeletionCheckLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    void handleFetchProjects({
      page: 0,
      size: 10,
    })
  }, [dispatch])

  const handleTableChange = (paginationConfig: TablePaginationConfig) => {
    const page = (paginationConfig.current ?? 1) - 1
    const size = paginationConfig.pageSize ?? 10

    if (searchQuery) {
      void handleSearchProjects({ query: searchQuery, page, size })
    } else {
      void handleFetchProjects({
        page,
        size,
        status: filters.status as ProjectStatus | undefined,
        clientId: filters.clientId,
      })
    }
  }

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    if (value.trim()) {
      void handleSearchProjects({ query: value, page: 0, size: 10 })
    } else {
      void handleFetchProjects({
        page: 0,
        size: 10,
        status: filters.status as ProjectStatus | undefined,
        clientId: filters.clientId,
      })
    }
  }

  const handleFilterChange = (key: string, value: string | number | undefined) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters as typeof filters)
    void handleFetchProjects({
      page: 0,
      size: 10,
      status: newFilters.status as ProjectStatus | undefined,
      clientId: newFilters.clientId,
    })
  }

  const handleCreate = () => {
    setEditingProject(null)
    setModalOpen(true)
  }

  const handleEdit = (project: Project) => {
    setEditingProject(project)
    setModalOpen(true)
  }

  const handleDeleteConfirm = async (project: Project) => {
    setSelectedProject(project)
    setDeletionCheck(null)
    setDeleteModalOpen(true)
    setDeletionCheckLoading(true)
    try {
      const check = await projectApi.checkDeletion(project.id)
      setDeletionCheck(check)
    } catch {
      message.error('Impossible de vérifier les données liées')
      setDeleteModalOpen(false)
    } finally {
      setDeletionCheckLoading(false)
    }
  }

  const handleDeleteExecute = async () => {
    if (!selectedProject) return
    setDeleting(true)
    try {
      await dispatch(deleteProject(selectedProject.id)).unwrap()
      message.success('Projet supprimé')
      setDeleteModalOpen(false)
      void handleFetchProjects({ page: pagination.currentPage, size: pagination.pageSize })
    } catch {
      message.error('Erreur lors de la suppression du projet')
    } finally {
      setDeleting(false)
    }
  }

  const handleModalClose = () => {
    setModalOpen(false)
    setEditingProject(null)
  }

  const handleModalSuccess = () => {
    void handleFetchProjects({ page: pagination.currentPage, size: pagination.pageSize })
  }

  const handleRefresh = () => {
    setSearchQuery('')
    setFilters({ status: undefined, clientId: undefined })
    void handleFetchProjects({ page: 0, size: pagination.pageSize })
  }

  const getAvailableStatusTransitions = (currentStatus: ProjectStatus): ProjectStatus[] => {
    const transitions: Record<ProjectStatus, ProjectStatus[]> = {
      DRAFT: [ProjectStatusEnum.IN_PROGRESS, ProjectStatusEnum.CANCELLED],
      IN_PROGRESS: [
        ProjectStatusEnum.COMPLETED,
        ProjectStatusEnum.ON_HOLD,
        ProjectStatusEnum.CANCELLED,
      ],
      ON_HOLD: [ProjectStatusEnum.IN_PROGRESS, ProjectStatusEnum.CANCELLED],
      COMPLETED: [],
      CANCELLED: [],
    }
    return transitions[currentStatus] ?? []
  }

  const handleStatusChange = (project: Project, newStatus: ProjectStatus) => {
    Modal.confirm({
      title: 'Changer le statut du projet',
      icon: <ExclamationCircleOutlined />,
      content: `Êtes-vous sûr de vouloir changer le statut de "${project.name}" en ${newStatus} ?`,
      okText: 'Changer',
      okType: 'primary',
      cancelText: 'Annuler',
      onOk: async () => {
        await handleUpdateStatus(project, newStatus)
      },
    })
  }

  const columns: ColumnsType<Project> = [
    {
      title: 'Nom du projet',
      dataIndex: 'name',
      key: 'name',
      width: 250,
      ellipsis: true,
      render: (text: string) => (
        <span style={{ fontWeight: 600, color: token.colorText }}>{text}</span>
      ),
    },
    {
      title: 'Client',
      dataIndex: ['client', 'name'],
      key: 'clientName',
      width: 200,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: ProjectStatus, record: Project) => {
        const availableTransitions = getAvailableStatusTransitions(status)
        if (availableTransitions.length === 0) {
          return (
            <div role="presentation" onClick={e => e.stopPropagation()}>
              <StatusTag status={status} />
            </div>
          )
        }

        return (
          <div role="presentation" onClick={e => e.stopPropagation()}>
            <Dropdown
              menu={{
                items: availableTransitions.map(newStatus => ({
                  key: newStatus,
                  label: newStatus,
                  onClick: () => void handleStatusChange(record, newStatus),
                })),
              }}
              trigger={['click']}
            >
              <div style={{ cursor: 'pointer', display: 'inline-block' }}>
                <StatusTag status={status} />
              </div>
            </Dropdown>
          </div>
        )
      },
    },
    {
      title: 'Budget',
      dataIndex: 'budget',
      key: 'budget',
      width: 150,
      align: 'right',
      render: (budget: number | null) => (budget ? formatCurrency(budget) : '-'),
    },
    {
      title: 'Date de début',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 120,
      render: (date: string | null) => (date ? formatDate(date) : '-'),
    },
    {
      title: 'Date de fin',
      dataIndex: 'expectedEndDate',
      key: 'expectedEndDate',
      width: 120,
      render: (date: string | null) => (date ? formatDate(date) : '-'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      fixed: 'right',
      render: (_: unknown, record: Project) => {
        const availableTransitions = getAvailableStatusTransitions(record.status)
        return (
          <div role="presentation" onClick={e => e.stopPropagation()}>
            <Space size={4} className="erp-table-row-actions">
              <Tooltip title="Modifier">
                <Button
                  type="text"
                  variant="text"
                  color="orange"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                  size="small"
                />
              </Tooltip>
              {availableTransitions.length > 0 && (
                <Dropdown
                  menu={{
                    items: availableTransitions.map(newStatus => ({
                      key: newStatus,
                      label: newStatus,
                      onClick: () => void handleStatusChange(record, newStatus),
                    })),
                  }}
                  trigger={['click']}
                >
                  <Tooltip title="Changer le statut">
                    <Button
                      type="text"
                      variant="text"
                      color="green"
                      icon={<SwapOutlined />}
                      size="small"
                    />
                  </Tooltip>
                </Dropdown>
              )}
              <Tooltip title="Supprimer">
                <Button
                  type="text"
                  variant="text"
                  color="danger"
                  icon={<DeleteOutlined />}
                  onClick={() => void handleDeleteConfirm(record)}
                  size="small"
                />
              </Tooltip>
            </Space>
          </div>
        )
      },
    },
  ]

  return (
    <div className="erp-page-shell">
      <Seo title="Projets - Liste" />
      <PageHero
        eyebrow="OPÉRATIONS"
        title="Projets"
        subtitle="Liste des chantiers et suivi de statut"
      />
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard tone="primary" title="Total" value={stats.total} icon={<ProjectOutlined />} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="success"
            title="En cours"
            value={stats.inProgress}
            icon={<ClockCircleOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="default"
            title="Terminés"
            value={stats.completed}
            icon={<CheckCircleOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <KpiCard
            tone="warning"
            title="En pause"
            value={stats.onHold}
            icon={<PauseCircleOutlined />}
          />
        </Col>
      </Row>

      <Card
        style={{
          borderRadius: token.borderRadiusLG,
          borderColor: token.colorBorderSecondary,
          boxShadow: token.boxShadowTertiary,
        }}
        title={<span style={{ fontWeight: 600 }}>Liste des projets</span>}
        extra={
          <Space wrap className="erp-list-toolbar">
            <Button type="primary" size="large" icon={<PlusOutlined />} onClick={handleCreate}>
              Nouveau projet
            </Button>
            <Button
              variant="outlined"
              size="large"
              icon={<ReloadOutlined />}
              onClick={handleRefresh}
            >
              Actualiser
            </Button>
          </Space>
        }
      >
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Row gutter={[12, 12]} align="middle" style={{ width: '100%', minWidth: 0 }} wrap>
            <Col xs={24} lg={15} xl={16} style={{ minWidth: 0 }}>
              <Space wrap className="erp-list-toolbar" style={{ width: '100%' }}>
                <Select
                  placeholder="Filtrer par statut"
                  style={{ width: 180, maxWidth: '100%' }}
                  allowClear
                  value={filters.status}
                  onChange={value => handleFilterChange('status', value)}
                  options={[
                    { label: 'Brouillon', value: 'DRAFT' },
                    { label: 'En cours', value: 'IN_PROGRESS' },
                    { label: 'Terminé', value: 'COMPLETED' },
                    { label: 'En pause', value: 'ON_HOLD' },
                    { label: 'Annulé', value: 'CANCELLED' },
                  ]}
                />
                <ClientSearchSelect
                  placeholder="Filtrer par client"
                  style={{ width: 200, maxWidth: '100%' }}
                  value={filters.clientId}
                  onChange={value => handleFilterChange('clientId', value as number | undefined)}
                />
              </Space>
            </Col>
            <Col xs={24} lg={9} xl={8} style={{ minWidth: 0 }}>
              <Input.Search
                placeholder="Rechercher un projet..."
                allowClear
                size="large"
                onSearch={handleSearch}
                style={{ width: '100%' }}
                className="erp-list-search erp-app-search"
                enterButton={
                  <Button variant="outlined" color="primary" size="large" icon={<SearchOutlined />}>
                    Rechercher
                  </Button>
                }
              />
            </Col>
          </Row>

          <Table
            className="erp-projects-list-table"
            columns={columns}
            dataSource={projects}
            loading={isLoading}
            rowKey="id"
            pagination={{
              current: pagination.currentPage + 1,
              pageSize: pagination.pageSize,
              total: pagination.totalElements,
              showSizeChanger: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} sur ${total} projets`,
            }}
            onChange={handleTableChange}
            scroll={{ x: 1200 }}
            onRow={record => ({
              onClick: () => void navigate(`/projects/${record.id}`),
              style: { cursor: 'pointer' },
            })}
          />
        </Space>
      </Card>

      <style>{`
        .erp-projects-list-table .ant-table-thead > tr > th {
          font-weight: 600;
          color: ${token.colorTextSecondary};
          background: ${token.colorFillAlter};
        }
        .erp-projects-list-table .ant-table-tbody > tr:nth-child(even) > td {
          background: ${token.colorFillAlter};
        }
        .erp-projects-list-table .ant-table-tbody > tr:hover > td {
          background: ${token.colorPrimaryBg} !important;
        }
        .erp-projects-list-table .ant-table-row {
          transition: background 0.15s ease;
        }
      `}</style>
      <ProjectModal
        open={modalOpen}
        onClose={handleModalClose}
        editProject={editingProject}
        onSuccess={handleModalSuccess}
      />

      <ProjectDeleteModal
        open={deleteModalOpen}
        projectName={selectedProject?.name ?? ''}
        check={deletionCheck}
        loading={deletionCheckLoading}
        deleting={deleting}
        onConfirm={handleDeleteExecute}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  )
}

export default ProjectsPage
