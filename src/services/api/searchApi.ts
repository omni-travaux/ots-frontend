import axiosInstance from './axiosConfig'

export type SearchResultType = 'quote' | 'invoice' | 'client' | 'project' | 'expense'

export interface SearchResult {
  id: number
  type: SearchResultType
  title: string
  subtitle: string
  url: string
}

export interface GroupedSearchResults {
  quotes: SearchResult[]
  invoices: SearchResult[]
  clients: SearchResult[]
  projects: SearchResult[]
  expenses: SearchResult[]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const getContent = (res: PromiseSettledResult<any>): any[] =>
  res.status === 'fulfilled' ? ((res.value.data?.content as unknown[]) ?? []) : []

export const searchApi = {
  async search(q: string): Promise<GroupedSearchResults> {
    const [quotesRes, invoicesRes, clientsRes, projectsRes, expensesRes] =
      await Promise.allSettled([
        axiosInstance.get('/quotes', { params: { search: q, size: 5, page: 0 } }),
        axiosInstance.get('/invoices', { params: { search: q, size: 5, page: 0 } }),
        axiosInstance.get('/clients', { params: { search: q, size: 5, page: 0 } }),
        axiosInstance.get('/projects/search', { params: { search: q, size: 5 } }),
        axiosInstance.get('/expenses', { params: { search: q, size: 5, page: 0 } }),
      ])

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const quotes: SearchResult[] = getContent(quotesRes).map((q: any) => ({
      id: q.id as number,
      type: 'quote',
      title: q.number as string,
      subtitle: `${q.subject as string} — ${q.clientName as string ?? ''}`,
      url: `/devis/${q.id as number}`,
    }))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invoices: SearchResult[] = getContent(invoicesRes).map((i: any) => ({
      id: i.id as number,
      type: 'invoice',
      title: i.number as string,
      subtitle: `${i.clientName as string ?? i.subject as string ?? ''}`,
      url: `/factures/${i.id as number}`,
    }))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const clients: SearchResult[] = getContent(clientsRes).map((c: any) => ({
      id: c.id as number,
      type: 'client',
      title: c.name as string,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      subtitle: (c.email as string | undefined) ?? (c.company?.name as string | undefined) ?? '',
      url: `/clients/${c.id as number}`,
    }))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const projects: SearchResult[] = getContent(projectsRes).map((p: any) => ({
      id: p.id as number,
      type: 'project',
      title: p.name as string,
      subtitle: (p.clientName as string | undefined) ?? (p.status as string | undefined) ?? '',
      url: `/projects/${p.id as number}`,
    }))

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const expenses: SearchResult[] = getContent(expensesRes).map((e: any) => ({
      id: e.id as number,
      type: 'expense',
      title: (e.description as string | undefined) ?? (e.number as string | undefined) ?? `Dépense #${e.id as number}`,
      subtitle: (e.category as string | undefined) ?? '',
      url: `/depenses`,
    }))

    return { quotes, invoices, clients, projects, expenses }
  },
}
