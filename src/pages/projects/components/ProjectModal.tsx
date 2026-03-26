import React, { useEffect } from 'react'
import {
  Drawer,
  Form,
  Input,
  Select,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Button,
  Space,
  Card,
  Tag,
  Divider,
} from 'antd'
import {
  ProjectOutlined,
  DollarCircleOutlined,
  CalendarOutlined,
  SaveOutlined,
  FileTextOutlined,
  TagOutlined,
} from '@ant-design/icons'
import { useSelector } from 'react-redux'
import type { RootState } from '@redux/store'
import {
  type Project,
  type ProjectRequest,
  ProjectStatus,
} from '@redux/features/project/project.types'
import { useProjectActions } from '@pages/projects/hooks'
import { ClientSearchSelect } from '@/components/ClientSearchSelect'
import { PROJECT_STATUS_OPTIONS, getStatusColor } from '@pages/projects/utils'
import dayjs from 'dayjs'

const { TextArea } = Input
const { RangePicker } = DatePicker

interface ProjectModalProps {
  open: boolean
  onClose: () => void
  editProject?: Project | null
  onSuccess?: () => void
}

interface ProjectFormValues {
  name: string
  description?: string
  clientId: number
  status?: ProjectStatus
  budget?: number
  dateRange?: [dayjs.Dayjs, dayjs.Dayjs] | null
}

const ProjectModal: React.FC<ProjectModalProps> = ({ open, onClose, editProject, onSuccess }) => {
  const [form] = Form.useForm<ProjectFormValues>()
  const { handleCreate, handleUpdate } = useProjectActions()
  const { isSaving } = useSelector((state: RootState) => state.projects)

  const isEditMode = !!editProject
  const isClientChangeable = !isEditMode || editProject?.status === ProjectStatus.DRAFT

  useEffect(() => {
    if (open) {
      if (editProject?.client) {
        form.setFieldsValue({
          name: editProject.name,
          description: editProject.description ?? undefined,
          clientId: editProject.client.id,
          status: editProject.status,
          budget: editProject.budget ?? undefined,
          dateRange:
            editProject.startDate && editProject.expectedEndDate
              ? [dayjs(editProject.startDate), dayjs(editProject.expectedEndDate)]
              : undefined,
        })
      } else {
        form.resetFields()
      }
    }
  }, [open, editProject, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()

      const payload: ProjectRequest = {
        name: values.name,
        description: values.description,
        clientId: values.clientId,
        status: values.status ?? ProjectStatus.DRAFT,
        budget: values.budget,
        startDate: values.dateRange?.[0]?.toISOString(),
        expectedEndDate: values.dateRange?.[1]?.toISOString(),
      }

      const success = isEditMode
        ? await handleUpdate(editProject.id, payload)
        : await handleCreate(payload)

      if (success) {
        onClose()
        onSuccess?.()
      }
    } catch {
      console.error('error creating project form')
    }
  }

  return (
    <Drawer
      title={
        <Space>
          <div
            style={{
              background: isEditMode ? '#e6f7ff' : '#f6ffed',
              padding: 8,
              borderRadius: 8,
              display: 'flex',
            }}
          >
            <ProjectOutlined style={{ color: isEditMode ? '#1890ff' : '#52c41a', fontSize: 18 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 600, fontSize: 16 }}>
              {isEditMode ? editProject?.name : 'Nouveau Projet'}
            </span>
            <span style={{ fontSize: 12, color: '#8c8c8c', fontWeight: 'normal' }}>
              {isEditMode && editProject
                ? `#${editProject.id}...`
                : 'Remplissez les détails ci-dessous'}
            </span>
          </div>
        </Space>
      }
      open={open}
      onClose={onClose}
      width={650}
      maskClosable={false}
      extra={
        isEditMode &&
        editProject && <Tag color={getStatusColor(editProject.status)}>{editProject.status}</Tag>
      }
      footer={
        <Space style={{ float: 'right' }}>
          <Button onClick={onClose} size="large">
            Annuler
          </Button>
          <Button
            type="primary"
            onClick={() => void handleSubmit()}
            loading={isSaving}
            size="large"
            icon={<SaveOutlined />}
          >
            {isEditMode ? 'Enregistrer' : 'Créer'}
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical">
        <Card
          type="inner"
          title={
            <Space>
              <FileTextOutlined style={{ color: '#1890ff' }} />
              <span>Détails Généraux</span>
            </Space>
          }
          style={{ background: '#fafafa', marginBottom: 24 }}
        >
          <Form.Item
            name="name"
            label="Nom du projet"
            rules={[
              { required: true, message: 'Le nom du projet est requis' },
              { max: 200, message: 'Maximum 200 caractères' },
            ]}
          >
            <Input
              size="large"
              placeholder="Ex: Refonte Site E-commerce"
              prefix={<ProjectOutlined style={{ color: '#bfbfbf' }} />}
              autoFocus
              maxLength={200}
              showCount
            />
          </Form.Item>

          <Form.Item name="description" label="Objectifs & Description">
            <TextArea
              rows={4}
              placeholder="Décrivez les objectifs principaux et le contexte du projet..."
              style={{ resize: 'none' }}
              maxLength={500}
              showCount
            />
          </Form.Item>

          <Divider plain style={{ margin: '16px 0' }}>
            Client & Statut
          </Divider>

          <Row gutter={16}>
            <Col span={isEditMode ? 12 : 24}>
              <Form.Item
                name="clientId"
                label="Client associé"
                rules={[{ required: true, message: 'Veuillez sélectionner un client' }]}
                tooltip={
                  !isClientChangeable
                    ? 'Le client ne peut être modifié que lorsque le projet est en statut Brouillon'
                    : undefined
                }
              >
                <ClientSearchSelect
                  key={editProject?.id ?? 'create'}
                  size="large"
                  disabled={!isClientChangeable}
                  initialClient={editProject?.client ?? null}
                />
              </Form.Item>
            </Col>

            {isEditMode && (
              <Col span={12}>
                <Form.Item name="status" label="État actuel">
                  <Select
                    options={PROJECT_STATUS_OPTIONS}
                    size="large"
                    suffixIcon={<TagOutlined style={{ color: '#bfbfbf' }} />}
                  />
                </Form.Item>
              </Col>
            )}
          </Row>
        </Card>

        {}
        <Card
          type="inner"
          title={
            <Space>
              <DollarCircleOutlined style={{ color: '#faad14' }} />
              <span>Budget & Planning</span>
            </Space>
          }
          style={{ background: '#fafafa' }}
        >
          <Form.Item
            label="Budget Prévisionnel (MAD)"
            name="budget"
            rules={[{ type: 'number', min: 0, message: 'Le budget doit être positif' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              size="large"
              min={0}
              precision={2}
              prefix={<DollarCircleOutlined style={{ color: '#bfbfbf' }} />}
              addonAfter="MAD"
              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              placeholder="Ex: 150,000.00"
            />
          </Form.Item>

          <Divider plain style={{ margin: '16px 0' }}>
            Période du Projet
          </Divider>

          <Form.Item name="dateRange" label="Date de début et de fin">
            <RangePicker
              style={{ width: '100%' }}
              size="large"
              format="DD/MM/YYYY"
              placeholder={['Date de début', 'Date de fin']}
              suffixIcon={<CalendarOutlined style={{ color: '#bfbfbf' }} />}
            />
          </Form.Item>
        </Card>
      </Form>
    </Drawer>
  )
}

export default ProjectModal
