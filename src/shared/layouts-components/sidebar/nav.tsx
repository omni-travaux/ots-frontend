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
    menutitle: 'VUE D\'ENSEMBLE',
  },
  {
    title: 'Dashboard',
    icon: Svgicons.Dashboardicon, // Main overview
    type: 'link',
    path: `${import.meta.env.BASE_URL}dashboard`,
    active: true,
    selected: false,
    dirchange: false,
  },

  {
    menutitle: 'CŒUR DE MÉTIER', // "Core Business" - where the daily work happens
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
        icon: Svgicons.Projectsicon, // A folder or hard-hat icon
        type: 'link',
        path: `${import.meta.env.BASE_URL}projects`, // Direct link to the project list
        active: false,
        selected: false,
        dirchange: false,
      },
      {
        title: 'Facturation',
        icon: Svgicons.Invoiceicon, // An invoice or document icon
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
          {
            path: `${import.meta.env.BASE_URL}paiements`,
            title: 'Paiements',
            type: 'link',
            active: false,
            selected: false,
            dirchange: false,
          },
        ],
      },
      {
        title: 'Répertoire',
        icon: Svgicons.Hrmicon, // An address book icon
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
        icon: Svgicons.Ecommerceicon, // A wrench or toolbox icon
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
    icon: Svgicons.Pricingicon, // A receipt or money-out icon
    type: 'link',
    path: `${import.meta.env.BASE_URL}depenses`,
    active: false,
    selected: false,
    dirchange: false,
  },
  {
    title: 'Rapports',
    icon: Svgicons.Chartsicon, // A chart icon
    type: 'link',
    path: `${import.meta.env.BASE_URL}rapports`,
    active: false,
    selected: false,
    dirchange: false,
  },

  {
    menutitle: 'CONFIGURATION',
  },
  {
    title: 'Paramètres',
    icon: Svgicons.Settingsicon, // A gear icon
    type: 'link',
    path: `${import.meta.env.BASE_URL}parametres`,
    active: false,
    selected: false,
    dirchange: false,
  },
]