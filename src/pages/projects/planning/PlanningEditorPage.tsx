import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Col,
  ColorPicker,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Progress,
  Row,
  Segmented,
  Select,
  Space,
  Spin,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd'
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  EyeOutlined,
  PlusOutlined,
  SaveOutlined,
} from '@ant-design/icons'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from '@redux/store'
import {
  fetchPlanning,
  createPlanning,
  updatePlanning,
  clearCurrentPlanning,
} from '@redux/features/planning'
import type {
  CreatePhaseRequest,
  CreatePlanningRequest,
  CreateTaskRequest,
  PhaseDto,
  TaskDto,
} from '@redux/features/planning/planning.types'
import dayjs from 'dayjs'
import GanttChart from './GanttChart'
import Seo from '@/shared/layouts-components/seo/seo'
import Pageheader from '@/shared/layouts-components/pageheader/pageheader'

const { Title, Text } = Typography
const { TextArea } = Input

type ViewMode = 'Day' | 'Week' | 'Month'

// Local mutable state shapes (before saving to API)
interface LocalTask {
  id?: number
  name: string
  description?: string
  startDate?: string
  endDate?: string
  progress: number
  responsible?: string
  dependsOnTaskId?: number
  position: number
}

interface LocalPhase {
  id?: number
  name: string
  color: string
  position: number
  startDate?: string
  endDate?: string
  tasks: LocalTask[]
}

function toLocalPhases(phases: PhaseDto[]): LocalPhase[] {
  return phases.map(p => ({
    id: p.id,
    name: p.name,
    color: p.color,
    position: p.position,
    startDate: p.startDate ?? undefined,
    endDate: p.endDate ?? undefined,
    tasks: p.tasks.map((t: TaskDto) => ({
      id: t.id,
      name: t.name,
      description: t.description ?? undefined,
      startDate: t.startDate ?? undefined,
      endDate: t.endDate ?? undefined,
      progress: t.progress,
      responsible: t.responsible ?? undefined,
      dependsOnTaskId: t.dependsOnTaskId ?? undefined,
      position: t.position,
    })),
  }))
}

function toPreviewPhases(phases: LocalPhase[]): PhaseDto[] {
  return phases.map((p, pi) => ({
    id: p.id ?? -(pi + 1),
    name: p.name,
    color: p.color,
    position: p.position,
    startDate: p.startDate ?? null,
    endDate: p.endDate ?? null,
    tasks: p.tasks.map((t, ti) => ({
      id: t.id ?? -(ti + 1),
      name: t.name,
      description: t.description ?? null,
      startDate: t.startDate ?? null,
      endDate: t.endDate ?? null,
      durationDays: null,
      progress: t.progress,
      responsible: t.responsible ?? null,
      dependsOnTaskId: t.dependsOnTaskId ?? null,
      position: t.position,
    })),
  }))
}

const DEFAULT_COLORS = [
  '#1677ff',
  '#52c41a',
  '#fa8c16',
  '#eb2f96',
  '#722ed1',
  '#13c2c2',
  '#f5222d',
  '#2f54eb',
]

const PlanningEditorPage: React.FC = () => {
  const { projectId, planningId } = useParams<{ projectId: string; planningId: string }>()
  const navigate = useNavigate()
  const dispatch = useDispatch<AppDispatch>()
  const [form] = Form.useForm<{ name: string; notes?: string; startDate?: dayjs.Dayjs; endDate?: dayjs.Dayjs }>()

  const { current, isSaving, isLoading } = useSelector((s: RootState) => s.plannings)
  const currentProject = useSelector((s: RootState) => s.projects.currentProject)
  const projectStart = currentProject?.startDate ? dayjs(currentProject.startDate) : null
  const projectEnd = currentProject?.expectedEndDate ? dayjs(currentProject.expectedEndDate) : null

  const disabledDate = (d: dayjs.Dayjs) => {
    if (projectStart && d.isBefore(projectStart, 'day')) return true
    if (projectEnd && d.isAfter(projectEnd, 'day')) return true
    return false
  }
  const isNew = planningId === 'new'

  const [phases, setPhases] = useState<LocalPhase[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>('Week')
  const [expandedPhase, setExpandedPhase] = useState<number | null>(0)

  // Load existing planning
  useEffect(() => {
    if (!isNew && projectId && planningId) {
      void dispatch(fetchPlanning({ projectId: Number(projectId), planningId: Number(planningId) }))
    }
    return () => {
      dispatch(clearCurrentPlanning())
    }
  }, [dispatch, projectId, planningId, isNew])

  useEffect(() => {
    if (current && !isNew) {
      form.setFieldsValue({
        name: current.name,
        notes: current.notes ?? undefined,
        startDate: current.startDate ? dayjs(current.startDate) : undefined,
        endDate: current.endDate ? dayjs(current.endDate) : undefined,
      })
      setPhases(toLocalPhases(current.phases))
    }
  }, [current, isNew, form])

  // ─── Phase helpers ───────────────────────────────────────────────────────

  const addPhase = useCallback(() => {
    const colorIdx = phases.length % DEFAULT_COLORS.length
    const newPhase: LocalPhase = {
      name: `Phase ${phases.length + 1}`,
      color: DEFAULT_COLORS[colorIdx],
      position: phases.length,
      tasks: [],
    }
    setPhases(prev => [...prev, newPhase])
    setExpandedPhase(phases.length)
  }, [phases.length])

  const updatePhase = useCallback((idx: number, updates: Partial<LocalPhase>) => {
    setPhases(prev => prev.map((p, i) => (i === idx ? { ...p, ...updates } : p)))
  }, [])

  const removePhase = useCallback((idx: number) => {
    setPhases(prev => prev.filter((_, i) => i !== idx))
    setExpandedPhase(null)
  }, [])

  // ─── Task helpers ─────────────────────────────────────────────────────────

  const addTask = useCallback((phaseIdx: number) => {
    const newTask: LocalTask = {
      name: 'Nouvelle tâche',
      progress: 0,
      position: phases[phaseIdx]?.tasks.length ?? 0,
    }
    setPhases(prev =>
      prev.map((p, i) => (i === phaseIdx ? { ...p, tasks: [...p.tasks, newTask] } : p))
    )
  }, [phases])

  const updateTask = useCallback(
    (phaseIdx: number, taskIdx: number, updates: Partial<LocalTask>) => {
      setPhases(prev =>
        prev.map((p, i) =>
          i === phaseIdx
            ? { ...p, tasks: p.tasks.map((t, j) => (j === taskIdx ? { ...t, ...updates } : t)) }
            : p
        )
      )
    },
    []
  )

  const removeTask = useCallback((phaseIdx: number, taskIdx: number) => {
    setPhases(prev =>
      prev.map((p, i) =>
        i === phaseIdx ? { ...p, tasks: p.tasks.filter((_, j) => j !== taskIdx) } : p
      )
    )
  }, [])

  // ─── Save ─────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    const values = await form.validateFields()
    const payload: CreatePlanningRequest = {
      name: values.name,
      notes: values.notes ?? null,
      startDate: values.startDate ? values.startDate.format('YYYY-MM-DD') : null,
      endDate: values.endDate ? values.endDate.format('YYYY-MM-DD') : null,
      phases: phases.map(
        (p, pi): CreatePhaseRequest => ({
          name: p.name,
          color: p.color,
          position: pi,
          startDate: p.startDate ?? null,
          endDate: p.endDate ?? null,
          tasks: p.tasks.map(
            (t, ti): CreateTaskRequest => ({
              name: t.name,
              description: t.description ?? null,
              startDate: t.startDate ?? null,
              endDate: t.endDate ?? null,
              progress: t.progress,
              responsible: t.responsible ?? null,
              dependsOnTaskId: t.dependsOnTaskId ?? null,
              position: ti,
            })
          ),
        })
      ),
    }

    try {
      if (isNew) {
        const result = await dispatch(
          createPlanning({ projectId: Number(projectId), payload })
        ).unwrap()
        void message.success('Planning créé avec succès')
        navigate(`/projects/${projectId}/planning/${result.id}/edit`, { replace: true })
      } else {
        await dispatch(
          updatePlanning({ projectId: Number(projectId), planningId: Number(planningId), payload })
        ).unwrap()
        void message.success('Planning enregistré')
      }
    } catch {
      void message.error('Erreur lors de l\'enregistrement')
    }
  }

  const previewPhases = toPreviewPhases(phases)
  const overallProgress =
    phases.flatMap(p => p.tasks).length === 0
      ? 0
      : Math.round(
          phases.flatMap(p => p.tasks).reduce((sum, t) => sum + t.progress, 0) /
            phases.flatMap(p => p.tasks).length
        )

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <>
      <Seo title={isNew ? 'Nouveau Planning' : 'Modifier Planning'} />
      <Pageheader
        title="Projets"
        currentPage={isNew ? 'Nouveau Planning' : 'Modifier Planning'}
        activePage="Projets"
      />
      <div className="container-fluid">
        {/* Header bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
            Retour
          </Button>
          <Title level={4} style={{ margin: 0, flex: 1 }}>
            {isNew ? 'Nouveau Planning' : `Modifier : ${current?.name ?? ''}`}
          </Title>
          {!isNew && current?.status && (
            <Tag
              color={
                current.status === 'ACTIVE'
                  ? 'green'
                  : current.status === 'ARCHIVED'
                    ? 'default'
                    : 'blue'
              }
            >
              {current.status}
            </Tag>
          )}
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={isSaving}
            onClick={() => { void handleSave() }}
          >
            Enregistrer
          </Button>
        </div>

        {current?.status === 'ARCHIVED' && (
          <Alert
            message="Ce planning est archivé. Dupliquez-le pour créer une nouvelle version modifiable."
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <Row gutter={16}>
          {/* ── LEFT: Editor ── */}
          <Col xs={24} lg={10}>
            <Card title="Informations générales" style={{ marginBottom: 16 }}>
              <Form form={form} layout="vertical">
                <Form.Item
                  name="name"
                  label="Nom du planning"
                  rules={[{ required: true, message: 'Requis' }]}
                >
                  <Input placeholder="ex: Planning Initial, Révision 1…" />
                </Form.Item>
                <Row gutter={8}>
                  <Col span={12}>
                    <Form.Item name="startDate" label="Date de début">
                      <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabledDate={disabledDate} />
                    </Form.Item>
                  </Col>
                  <Col span={12}>
                    <Form.Item name="endDate" label="Date de fin">
                      <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" disabledDate={disabledDate} />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item name="notes" label="Notes">
                  <TextArea rows={3} placeholder="Notes générales sur ce planning…" />
                </Form.Item>
              </Form>
            </Card>

            {/* Phases */}
            <Card
              title={
                <Space>
                  <span>Phases & Tâches</span>
                  <Tag>{phases.length} phase{phases.length > 1 ? 's' : ''}</Tag>
                  <Tag>
                    {phases.flatMap(p => p.tasks).length} tâche
                    {phases.flatMap(p => p.tasks).length > 1 ? 's' : ''}
                  </Tag>
                </Space>
              }
              extra={
                <Button size="small" icon={<PlusOutlined />} onClick={addPhase}>
                  Phase
                </Button>
              }
            >
              {phases.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px 0' }}>
                  Aucune phase — cliquez sur &quot;Phase&quot; pour commencer
                </div>
              )}
              {phases.map((phase, pi) => (
                <Card
                  key={pi}
                  size="small"
                  style={{ marginBottom: 8, borderLeft: `4px solid ${phase.color}` }}
                  title={
                    <Space>
                      <ColorPicker
                        size="small"
                        value={phase.color}
                        onChange={color => updatePhase(pi, { color: color.toHexString() })}
                        presets={[{ label: 'Couleurs', colors: DEFAULT_COLORS }]}
                      />
                      <Input
                        size="small"
                        value={phase.name}
                        onChange={e => updatePhase(pi, { name: e.target.value })}
                        style={{ width: 160, fontWeight: 600 }}
                      />
                    </Space>
                  }
                  extra={
                    <Space>
                      <Tooltip title={expandedPhase === pi ? 'Réduire' : 'Développer'}>
                        <Button
                          size="small"
                          icon={<EyeOutlined />}
                          onClick={() => setExpandedPhase(expandedPhase === pi ? null : pi)}
                        />
                      </Tooltip>
                      <Popconfirm
                        title="Supprimer cette phase ?"
                        onConfirm={() => removePhase(pi)}
                      >
                        <Button size="small" danger icon={<DeleteOutlined />} />
                      </Popconfirm>
                    </Space>
                  }
                >
                  {expandedPhase === pi && (
                    <>
                      <Row gutter={8} style={{ marginBottom: 8 }}>
                        <Col span={12}>
                          <DatePicker
                            size="small"
                            style={{ width: '100%' }}
                            placeholder="Début phase"
                            format="DD/MM/YYYY"
                            disabledDate={disabledDate}
                            value={phase.startDate ? dayjs(phase.startDate) : null}
                            onChange={d => updatePhase(pi, { startDate: d?.format('YYYY-MM-DD') })}
                          />
                        </Col>
                        <Col span={12}>
                          <DatePicker
                            size="small"
                            style={{ width: '100%' }}
                            placeholder="Fin phase"
                            format="DD/MM/YYYY"
                            disabledDate={disabledDate}
                            value={phase.endDate ? dayjs(phase.endDate) : null}
                            onChange={d => updatePhase(pi, { endDate: d?.format('YYYY-MM-DD') })}
                          />
                        </Col>
                      </Row>

                      {phase.tasks.map((task, ti) => (
                        <Card
                          key={ti}
                          size="small"
                          style={{ marginBottom: 6, background: 'var(--custom-white)' }}
                        >
                          <Row gutter={[8, 8]} align="middle">
                            <Col span={20}>
                              <Input
                                size="small"
                                value={task.name}
                                onChange={e => updateTask(pi, ti, { name: e.target.value })}
                                placeholder="Nom de la tâche"
                              />
                            </Col>
                            <Col span={4} style={{ textAlign: 'right' }}>
                              <Popconfirm
                                title="Supprimer ?"
                                onConfirm={() => removeTask(pi, ti)}
                              >
                                <Button size="small" danger icon={<DeleteOutlined />} />
                              </Popconfirm>
                            </Col>
                            <Col span={12}>
                              <DatePicker
                                size="small"
                                style={{ width: '100%' }}
                                placeholder="Début"
                                format="DD/MM/YYYY"
                                disabledDate={disabledDate}
                                value={task.startDate ? dayjs(task.startDate) : null}
                                onChange={d =>
                                  updateTask(pi, ti, { startDate: d?.format('YYYY-MM-DD') })
                                }
                              />
                            </Col>
                            <Col span={12}>
                              <DatePicker
                                size="small"
                                style={{ width: '100%' }}
                                placeholder="Fin"
                                format="DD/MM/YYYY"
                                disabledDate={disabledDate}
                                value={task.endDate ? dayjs(task.endDate) : null}
                                onChange={d =>
                                  updateTask(pi, ti, { endDate: d?.format('YYYY-MM-DD') })
                                }
                              />
                            </Col>
                            <Col span={12}>
                              <Input
                                size="small"
                                value={task.responsible ?? ''}
                                onChange={e =>
                                  updateTask(pi, ti, { responsible: e.target.value || undefined })
                                }
                                placeholder="Responsable"
                              />
                            </Col>
                            <Col span={12}>
                              <Select
                                size="small"
                                style={{ width: '100%' }}
                                placeholder="Dépend de…"
                                allowClear
                                value={task.dependsOnTaskId ?? undefined}
                                onChange={val => updateTask(pi, ti, { dependsOnTaskId: val })}
                              >
                                {phases.flatMap((ph, phi) =>
                                  ph.tasks
                                    .filter((_, tji) => !(phi === pi && tji === ti))
                                    .map((t, tji) => (
                                      <Select.Option
                                        key={`${phi}-${tji}`}
                                        value={t.id ?? -(phi * 1000 + tji)}
                                      >
                                        {ph.name} → {t.name}
                                      </Select.Option>
                                    ))
                                )}
                              </Select>
                            </Col>
                            <Col span={24}>
                              <Space style={{ width: '100%' }}>
                                <Text style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                                  Avancement :
                                </Text>
                                <InputNumber
                                  size="small"
                                  min={0}
                                  max={100}
                                  value={task.progress}
                                  onChange={val => updateTask(pi, ti, { progress: val ?? 0 })}
                                  formatter={v => `${v}%`}
                                  style={{ width: 80 }}
                                />
                                <Progress
                                  percent={task.progress}
                                  size="small"
                                  style={{ flex: 1, margin: 0 }}
                                  showInfo={false}
                                />
                              </Space>
                            </Col>
                          </Row>
                        </Card>
                      ))}

                      <Button
                        size="small"
                        icon={<PlusOutlined />}
                        type="dashed"
                        style={{ width: '100%', marginTop: 4 }}
                        onClick={() => addTask(pi)}
                      >
                        Ajouter une tâche
                      </Button>
                    </>
                  )}

                  {expandedPhase !== pi && (
                    <Text style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {phase.tasks.length} tâche{phase.tasks.length > 1 ? 's' : ''}
                    </Text>
                  )}
                </Card>
              ))}
            </Card>
          </Col>

          {/* ── RIGHT: Live Gantt Preview ── */}
          <Col xs={24} lg={14}>
            <Card
              title={
                <Space>
                  <span>Aperçu Gantt</span>
                  <Tag color="blue">{overallProgress}% global</Tag>
                </Space>
              }
              extra={
                <Segmented
                  size="small"
                  value={viewMode}
                  onChange={v => setViewMode(v as ViewMode)}
                  options={['Day', 'Week', 'Month']}
                />
              }
              style={{ position: 'sticky', top: 16 }}
            >
              <Progress
                percent={overallProgress}
                size="small"
                style={{ marginBottom: 12 }}
                strokeColor={overallProgress === 100 ? '#52c41a' : '#1677ff'}
              />
              <GanttChart phases={previewPhases} viewMode={viewMode} />
            </Card>
          </Col>
        </Row>
      </div>
    </>
  )
}

export default PlanningEditorPage
