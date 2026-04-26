declare module 'frappe-gantt' {
  export default class Gantt {
    constructor(wrapper: string | HTMLElement, tasks: unknown[], options?: Record<string, unknown>)
    refresh(tasks: unknown[]): void
    change_view_mode(mode: string): void
  }
}
