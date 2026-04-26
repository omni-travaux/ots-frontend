import * as Svgicons from './menusvg-icons'
import type { ReactNode } from 'react'

const BASE = import.meta.env.BASE_URL

export interface MenuItem {
  path?: string
  title?: string
  icon?: ReactNode
  type?: 'link' | 'sub' | 'empty'
  active?: boolean
  selected?: boolean
  dirchange?: boolean
  badgetxt?: ReactNode
  doublToggle?: boolean
  menusub?: boolean
  background?: string
  children?: MenuItem[]
  menutitle?: string
  class?: string
}

const link = (path: string, title: string, icon: ReactNode): MenuItem => ({
  type: 'link',
  path: `${BASE}${path.replace(/^\//, '')}`,
  title,
  icon,
  active: false,
  selected: false,
  dirchange: false,
})

export const MENUITEMS: MenuItem[] = [
  { menutitle: 'PRINCIPAL' },
  {
    title: 'Tableau de bord',
    icon: Svgicons.Dashboardicon,
    type: 'link',
    path: `${BASE}dashboard`,
    active: false,
    selected: false,
    dirchange: false,
  },

  { menutitle: 'OPÉRATIONS' },
  {
    title: 'Opérations',
    icon: Svgicons.Nestedmenuicon,
    type: 'sub',
    active: false,
    selected: false,
    dirchange: false,
    children: [
      link('projects', 'Projets', Svgicons.Projectsicon),
      link('clients', 'Clients', Svgicons.Crmicon),
      link('fournisseurs', 'Fournisseurs', Svgicons.Stockicon),
      link('produits', 'Produits', Svgicons.Ecommerceicon),
    ],
  },

  { menutitle: 'FINANCES' },
  {
    title: 'Finances',
    icon: Svgicons.Salesicon,
    type: 'sub',
    active: false,
    selected: false,
    dirchange: false,
    children: [
      link('devis', 'Devis', Svgicons.Fileicon),
      link('factures', 'Factures', Svgicons.Invoiceicon),
      link('depenses', 'Dépenses', Svgicons.Pricingicon),
    ],
  },

  { menutitle: 'ANALYSES' },
  {
    title: 'Rapports',
    icon: Svgicons.Chartsicon,
    type: 'link',
    path: `${BASE}rapports`,
    active: false,
    selected: false,
    dirchange: false,
  },

  { menutitle: 'SYSTÈME' },
  {
    title: 'Système',
    icon: Svgicons.Settingsicon,
    type: 'sub',
    active: false,
    selected: false,
    dirchange: false,
    children: [
      link('utilisateurs', 'Utilisateurs', Svgicons.Usersicon),
      link('parametres', 'Paramètres', Svgicons.Settingsicon),
      link('support', 'Support', Svgicons.Faqsicon),
    ],
  },
]
