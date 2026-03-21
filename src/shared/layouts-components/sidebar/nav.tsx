import * as Svgicons from './menusvg-icons'
import type React from 'react'

export interface MenuItem {
  path?: string
  title?: string
  icon?: React.ReactNode
  type?: 'link' | 'sub' | 'empty'
  active?: boolean
  selected?: boolean
  dirchange?: boolean
  badgetxt?: React.ReactNode
  doublToggle?: boolean
  menusub?: boolean
  background?: string
  children?: MenuItem[]
  menutitle?: string
}

export const MENUITEMS: MenuItem[] = [
  {
    menutitle: "VUE D'ENSEMBLE",
  },
  {
    title: 'Dashboard',
    icon: Svgicons.Dashboardicon,
    type: 'link',
    path: `${import.meta.env.BASE_URL}dashboard`,
    active: true,
    selected: false,
    dirchange: false,
  },

  {
    menutitle: 'CŒUR DE MÉTIER',
  },
  {
    title: 'General',
    icon: Svgicons.Generalicon,
    type: 'sub',
    active: false,
    dirchange: false,
    selected: false,
    children: [
      {
        title: 'Projects',
        icon: Svgicons.Projectsicon,
        type: 'link',
        path: `${import.meta.env.BASE_URL}projects`,
        active: false,
        selected: false,
        dirchange: false,
      },
      {
        title: 'Facturation',
        icon: Svgicons.Invoiceicon,
        type: 'sub',
        active: false,
        selected: false,
        dirchange: false,
        children: [
          {
            path: `${import.meta.env.BASE_URL}devis`,
            title: 'Devis',
            type: 'link',
            active: false,
            selected: false,
            dirchange: false,
          },
          {
            path: `${import.meta.env.BASE_URL}factures`,
            title: 'Factures',
            type: 'link',
            active: false,
            selected: false,
            dirchange: false,
          },
        ],
      },
      {
        title: 'Répertoire',
        icon: Svgicons.Hrmicon,
        type: 'sub',
        active: false,
        selected: false,
        dirchange: false,
        children: [
          {
            path: `${import.meta.env.BASE_URL}clients`,
            title: 'Clients',
            type: 'link',
            active: false,
            selected: false,
            dirchange: false,
          },
          {
            path: `${import.meta.env.BASE_URL}fournisseurs`,
            title: 'Fournisseurs',
            type: 'link',
            active: false,
            selected: false,
            dirchange: false,
          },
        ],
      },
      {
        title: 'Catalogue',
        icon: Svgicons.Ecommerceicon,
        type: 'link',
        path: `${import.meta.env.BASE_URL}produits`,
        active: false,
        selected: false,
        dirchange: false,
      },
    ],
  },
  {
    menutitle: 'FINANCES',
  },
  {
    title: 'Dépenses',
    icon: Svgicons.Pricingicon,
    type: 'link',
    path: `${import.meta.env.BASE_URL}depenses`,
    active: false,
    selected: false,
    dirchange: false,
  },
  {
    title: 'Rapports',
    icon: Svgicons.Chartsicon,
    type: 'link',
    path: `${import.meta.env.BASE_URL}rapports`,
    active: false,
    selected: false,
    dirchange: false,
  },

  {
    title: 'Support',
    icon: Svgicons.Chaticon,
    type: 'link',
    path: `${import.meta.env.BASE_URL}support`,
    active: false,
    selected: false,
    dirchange: false,
  },

  {
    menutitle: 'ADMINISTRATION',
  },
  {
    title: 'Utilisateurs',
    icon: Svgicons.Usersicon,
    type: 'link',
    path: `${import.meta.env.BASE_URL}utilisateurs`,
    active: false,
    selected: false,
    dirchange: false,
  },

  {
    menutitle: 'CONFIGURATION',
  },
  {
    title: 'Paramètres',
    icon: Svgicons.Settingsicon,
    type: 'link',
    path: `${import.meta.env.BASE_URL}parametres`,
    active: false,
    selected: false,
    dirchange: false,
  },
]
