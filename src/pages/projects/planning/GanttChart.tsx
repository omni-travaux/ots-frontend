import React, { useEffect, useRef } from 'react'
import Gantt from 'frappe-gantt'
import type { PhaseDto, TaskDto } from '@/redux/features/planning/planning.types'

interface GanttTask {
  id: string
  name: string
  start: string
  end: string
  progress: number
  dependencies?: string
  custom_class?: string
}

interface GanttChartProps {
  phases: PhaseDto[]
  viewMode?: 'Day' | 'Week' | 'Month'
}

function toGanttDate(date: string | null | undefined): string {
  if (!date) return new Date().toISOString().slice(0, 10)
  return date
}

interface TaskMeta {
  taskId: string
  phaseId: number
  taskStatus: string
}

function buildGanttTasks(phases: PhaseDto[]): { tasks: GanttTask[]; meta: TaskMeta[] } {
  const tasks: GanttTask[] = []
  const meta: TaskMeta[] = []
  phases.forEach(phase => {
    if (phase.tasks.length === 0) return
    phase.tasks.forEach((task: TaskDto) => {
      const start = toGanttDate(task.startDate)
      const end = toGanttDate(task.endDate ?? task.startDate)
      const taskId = `task-${task.id}`
      tasks.push({
        id: taskId,
        name: task.name,
        start,
        end: end < start ? start : end,
        progress: task.progress,
        dependencies: task.dependsOnTaskId ? `task-${task.dependsOnTaskId}` : '',
        custom_class: `phase-color-${phase.id}`,
      })
      meta.push({ taskId, phaseId: phase.id, taskStatus: task.taskStatus ?? 'NOT_STARTED' })
    })
  })
  return { tasks, meta }
}

const GanttChart: React.FC<GanttChartProps> = ({ phases, viewMode = 'Week' }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const ganttRef = useRef<InstanceType<typeof Gantt> | null>(null)

  const { tasks, meta } = buildGanttTasks(phases)

  useEffect(() => {
    if (!containerRef.current || tasks.length === 0) return

    containerRef.current.innerHTML = ''
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    containerRef.current.appendChild(svg)

    ganttRef.current = new Gantt(svg, tasks, {
      view_mode: viewMode,
      date_format: 'YYYY-MM-DD',
      language: 'fr',
      popup_trigger: 'mouseover',
    })

    // Add status class to each bar-wrapper via data-id (can't use custom_class with spaces)
    meta.forEach(({ taskId, taskStatus }) => {
      const el = containerRef.current?.querySelector(`[data-id="${taskId}"]`)
      if (el) el.classList.add(`task-status-${taskStatus}`)
    })

    // inject phase colors + status overrides
    const style = document.createElement('style')
    style.innerHTML = [
      ...phases.map(p => `.phase-color-${p.id} .bar { fill: ${p.color}; }`),
      '.task-status-COMPLETED .bar { opacity: 0.5; }',
      '.task-status-BLOCKED .bar { fill: #ff4d4f !important; }',
      '.task-status-IN_PROGRESS .bar-progress { fill: #1677ff; }',
    ].join('\n')
    containerRef.current.appendChild(style)

    return () => {
      containerRef.current?.replaceChildren()
    }
  }, [tasks, viewMode, phases])

  useEffect(() => {
    if (ganttRef.current) {
      ganttRef.current.change_view_mode(viewMode)
    }
  }, [viewMode])

  if (tasks.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '40px 0',
          color: 'var(--text-muted)',
          fontSize: 14,
        }}
      >
        Aucune tâche avec des dates à afficher dans le Gantt.
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      style={{ overflowX: 'auto', overflowY: 'hidden', minHeight: 200 }}
    />
  )
}

export default GanttChart
