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

function buildGanttTasks(phases: PhaseDto[]): GanttTask[] {
  const tasks: GanttTask[] = []
  phases.forEach(phase => {
    if (phase.tasks.length === 0) return
    phase.tasks.forEach((task: TaskDto) => {
      const start = toGanttDate(task.startDate)
      const end = toGanttDate(task.endDate ?? task.startDate)
      tasks.push({
        id: `task-${task.id}`,
        name: task.name,
        start,
        end: end < start ? start : end,
        progress: task.progress,
        dependencies: task.dependsOnTaskId ? `task-${task.dependsOnTaskId}` : '',
        custom_class: `phase-color-${phase.id}`,
      })
    })
  })
  return tasks
}

const GanttChart: React.FC<GanttChartProps> = ({ phases, viewMode = 'Week' }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const ganttRef = useRef<InstanceType<typeof Gantt> | null>(null)

  const tasks = buildGanttTasks(phases)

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

    // inject phase colors as CSS vars
    const style = document.createElement('style')
    style.innerHTML = phases
      .map(p => `.phase-color-${p.id} .bar { fill: ${p.color}; }`)
      .join('\n')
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
