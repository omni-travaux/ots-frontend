import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Card,
  Space,
  Button,
  Table,
  Input,
  Select,
  Statistic,
  Row,
  Col,
  Modal,
  Dropdown,
  message,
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
import { fetchClients } from '@redux/features/client/client.slice'
import { useProjectActions } from './hooks'
import { useProjectStats } from '@pages/projects/hooks'
import { formatCurrency, formatDate } from './utils'
import { ProjectModal, StatusTag } from './components'
import { ProjectDeleteModal } from './components/ProjectDeleteModal'
import { projectApi } from '@/services/api/projectApi'
import Seo from '@/shared/layouts-components/seo/seo'
import Pageheader from '@/shared/layouts-components/pageheader/pageheader'

const ProjectsPage: React.FC = () => {
  const navigate = useNavigate()
  const dispatch: AppDispatch = useDispatch()
  const {
    data: projects,
    isLoading,
    pagination,
  } = useSelector((state: RootState) => state.projects)
  const { data: clients } = useSelector((state: RootState) => state.clients)
  const { handleFetchProjects, handleSearchProjects, handleUpdateStatus } =
    useProjectActions()
  const stats = useProjectStats(projects)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    status: undefined as string | undefined,
    clientId: undefined as string | undefined,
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
        clientId: filters.clientId ? Number(filters.clientId) : undefined,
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
        clientId: filters.clientId ? Number(filters.clientId) : undefined,
      })
    }
  }

  const handleFilterChange = (key: string, value: string | undefined) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    void handleFetchProjects({
      page: 0,
      size: 10,
      status: newFilters.status as ProjectStatus | undefined,
      clientId: newFilters.clientId ? Number(newFilters.clientId) : undefined,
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
      render: (text: string, record: Project) => (
        <a onClick={() => navigate(`/projects/${record.id}`)} style={{ fontWeight: 600 }}>
          {text}
        </a>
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
          return <StatusTag status={status} />
        }

        return (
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
            <div style={{ cursor: 'pointer' }}>
              <StatusTag status={status} />
            </div>
          </Dropdown>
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
          <Space>
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              size="small"
              title="Modifier"
            />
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
                <Button
                  type="link"
                  icon={<SwapOutlined />}
                  size="small"
                  title="Changer le statut"
                />
              </Dropdown>
            )}
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => void handleDeleteConfirm(record)}
              size="small"
              title="Supprimer"
            />
          </Space>
        )
      },
    },
  ]

  return (
    <>
      <Seo title="Projets - Liste" />
      <Pageheader
        title="Tableaux de bord"
        subtitle="Projets"
        currentPage="Liste des projets"
        activePage="Liste des projets"
      />

      {}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Projets"
              value={stats.total}
              prefix={<ProjectOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="En cours"
              value={stats.inProgress}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Terminés"
              value={stats.completed}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="En pause"
              value={stats.onHold}
              prefix={<PauseCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
      </Row>

      {}
      <Card>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {}
          <Space wrap style={{ width: '100%', justifyContent: 'space-between' }}>
            <Space wrap>
              <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
                Nouveau projet
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
                Actualiser
              </Button>
              <Select
                placeholder="Filtrer par statut"
                style={{ width: 180 }}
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
              <Select
                placeholder="Filtrer par client"
                style={{ width: 200 }}
                allowClear
                showSearch
                value={filters.clientId}
                onChange={value => handleFilterChange('clientId', value)}
                onSearch={value => {
                  if (value.trim()) {
                    void dispatch(fetchClients({ page: 0, size: 20, search: value }))
                  }
                }}
                filterOption={false}
                notFoundContent={
                  clients.length === 0 ? 'Tapez pour rechercher...' : 'Aucun client trouvé'
                }
                options={clients.map(client => ({
                  label: client.name,
                  value: client.id.toString(),
                }))}
              />
            </Space>
            <Input.Search
              placeholder="Rechercher un projet..."
              allowClear
              onSearch={handleSearch}
              style={{ width: 300 }}
              enterButton
            />
          </Space>

          {}
          <Table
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
          />
        </Space>
      </Card>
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
    </>
  )
}

export default ProjectsPage
