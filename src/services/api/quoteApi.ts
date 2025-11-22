import type { Quote, QuoteFilters } from '@/redux/features/quote'

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

const nowIso = () => new Date().toISOString()

const generateId = () => Math.floor(Math.random() * 100000) + 1

let quoteStore: Quote[] = [
  {
    id: 1,
    number: 'DV-2024-001',
    clientId: 1,
    projectId: 1,
    dates: {
      created: '2024-01-15',
      validity: '2024-02-15',
      accepted: '2024-01-20',
    },
    subject: 'Rénovation complète appartement 3 pièces',
    description:
      'Travaux de rénovation incluant peinture, électricité, plomberie et sols. Projet situé au 2ème étage, appartement de 85m².',
    workLocation: {
      address: '15 Avenue des Champs-Élysées, 75008 Paris',
    },
    execution: {
      delayDays: 42,
      startDate: '2024-02-01',
      endDate: '2024-03-15',
    },
    totals: {
      subtotal: { amount: 24500, currency: 'EUR' },
      discount: { amount: 1225, currency: 'EUR' },
      subtotalAfterDiscount: { amount: 23275, currency: 'EUR' },
      tax: { amount: 4655, currency: 'EUR' },
      total: { amount: 27930, currency: 'EUR' },
    },
    paymentTerms: {
      conditions: 'Paiement en 3 fois : 40% à la commande, 30% à mi-parcours, 30% à la livraison',
      methods: ['virement', 'cheque'],
      deposit: {
        percentage: 40,
        amount: { amount: 11172, currency: 'EUR' },
        required: true,
      },
    },
    status: 'accepted',
    version: 1,
    specificConditions:
      'Garantie décennale incluse. Nettoyage du chantier inclus. Évacuation des gravats comprise.',
    internalNotes: 'Client prioritaire. Projet à fort enjeu commercial.',
    history: [
      {
        date: '2024-01-15T09:30:00.000Z',
        action: 'creation',
        user: { id: 1, name: 'Jean Dupont', email: 'j.dupont@company.com' },
        comment: 'Quote créé suite à la visite du 14/01',
      },
      {
        date: '2024-01-15T14:20:00.000Z',
        action: 'emailSent',
        oldStatus: 'draft',
        newStatus: 'sent',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Envoyé à contact@client1.com',
      },
      {
        date: '2024-01-18T10:15:00.000Z',
        action: 'modification',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Ajustement tarifs après négociation téléphonique',
      },
      {
        date: '2024-01-20T16:45:00.000Z',
        action: 'statusChange',
        oldStatus: 'sent',
        newStatus: 'accepted',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Acceptation verbale confirmée par email',
      },
    ],
    lines: [
      {
        order: 0,
        lineType: 'section',
        designation: 'PEINTURE ET REVÊTEMENTS',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 1,
        lineType: 'product',
        designation: 'Peinture murs et plafonds - Salon/Séjour',
        description:
          'Peinture acrylique mate blanc cassé, 2 couches. Préparation des supports incluse.',
        quantity: { value: 45, unit: 'm²' },
        amounts: {
          unitPrice: { amount: 28, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 63, currency: 'EUR' } },
          priceAfterDiscount: { amount: 26.6, currency: 'EUR' },
          subtotal: { amount: 1197, currency: 'EUR' },
          tax: { amount: 239.4, currency: 'EUR' },
          total: { amount: 1436.4, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 2,
        lineType: 'product',
        designation: 'Peinture chambres et couloir',
        description: 'Peinture acrylique satinée lessivable, 2 couches',
        quantity: { value: 65, unit: 'm²' },
        amounts: {
          unitPrice: { amount: 26, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 84.5, currency: 'EUR' } },
          priceAfterDiscount: { amount: 24.7, currency: 'EUR' },
          subtotal: { amount: 1605.5, currency: 'EUR' },
          tax: { amount: 321.1, currency: 'EUR' },
          total: { amount: 1926.6, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 3,
        lineType: 'section',
        designation: 'ÉLECTRICITÉ',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 4,
        lineType: 'product',
        designation: 'Remplacement tableau électrique',
        description:
          'Tableau 4 rangées 13 modules, disjoncteurs différentiels 30mA, disjoncteurs divisionnaires',
        quantity: { value: 1, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 1850, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 92.5, currency: 'EUR' } },
          priceAfterDiscount: { amount: 1757.5, currency: 'EUR' },
          subtotal: { amount: 1757.5, currency: 'EUR' },
          tax: { amount: 351.5, currency: 'EUR' },
          total: { amount: 2109, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 5,
        lineType: 'product',
        designation: 'Points lumineux LED',
        description: 'Installation spots LED encastrés avec transformateurs',
        quantity: { value: 18, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 95, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 85.5, currency: 'EUR' } },
          priceAfterDiscount: { amount: 90.25, currency: 'EUR' },
          subtotal: { amount: 1624.5, currency: 'EUR' },
          tax: { amount: 324.9, currency: 'EUR' },
          total: { amount: 1949.4, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 6,
        lineType: 'section',
        designation: 'PLOMBERIE',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 7,
        lineType: 'product',
        designation: 'Remplacement robinetterie cuisine',
        description: 'Mitigeur évier avec douchette extractible chromé',
        quantity: { value: 1, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 380, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 19, currency: 'EUR' } },
          priceAfterDiscount: { amount: 361, currency: 'EUR' },
          subtotal: { amount: 361, currency: 'EUR' },
          tax: { amount: 72.2, currency: 'EUR' },
          total: { amount: 433.2, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 8,
        lineType: 'section',
        designation: 'SOLS',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 9,
        lineType: 'product',
        designation: 'Parquet flottant chêne massif',
        description: 'Parquet contrecollé chêne 14mm épaisseur, finition huilée naturelle',
        quantity: { value: 55, unit: 'm²' },
        amounts: {
          unitPrice: { amount: 75, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 206.25, currency: 'EUR' } },
          priceAfterDiscount: { amount: 71.25, currency: 'EUR' },
          subtotal: { amount: 3918.75, currency: 'EUR' },
          tax: { amount: 783.75, currency: 'EUR' },
          total: { amount: 4702.5, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 10,
        lineType: 'section',
        designation: "MAIN D'ŒUVRE",
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 11,
        lineType: 'service',
        designation: 'Coordination de chantier',
        description:
          'Chef de chantier présent 2 jours par semaine pendant toute la durée des travaux',
        quantity: { value: 12, unit: 'jours' },
        amounts: {
          unitPrice: { amount: 450, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 270, currency: 'EUR' } },
          priceAfterDiscount: { amount: 427.5, currency: 'EUR' },
          subtotal: { amount: 5130, currency: 'EUR' },
          tax: { amount: 1026, currency: 'EUR' },
          total: { amount: 6156, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 12,
        lineType: 'text',
        designation:
          'Les tarifs incluent la fourniture et la pose. Garantie 2 ans sur tous les travaux.',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
    ],
    createdAt: '2024-01-15T09:30:00.000Z',
    updatedAt: '2024-01-20T16:45:00.000Z',
  },
  {
    id: 2,
    number: 'DV-2024-002',
    clientId: 2,
    dates: {
      created: '2024-01-20',
      validity: '2024-02-20',
    },
    subject: 'Installation électrique complète bureau professionnel',
    description:
      'Mise aux normes électriques pour locaux professionnels de 120m². Comprend tableau électrique, câblage complet, prises, éclairage et système de sécurité.',
    workLocation: {
      address: '42 Rue de la République, 69002 Lyon',
    },
    execution: {
      delayDays: 21,
      startDate: '2024-03-01',
      endDate: '2024-03-22',
    },
    totals: {
      subtotal: { amount: 12800, currency: 'EUR' },
      discount: { amount: 0, currency: 'EUR' },
      subtotalAfterDiscount: { amount: 12800, currency: 'EUR' },
      tax: { amount: 2560, currency: 'EUR' },
      total: { amount: 15360, currency: 'EUR' },
    },
    paymentTerms: {
      conditions: 'Paiement à 30 jours fin de mois',
      methods: ['virement'],
      deposit: {
        percentage: 30,
        amount: { amount: 4608, currency: 'EUR' },
        required: true,
      },
    },
    status: 'sent',
    version: 1,
    specificConditions:
      "Travaux à réaliser en dehors des heures d'ouverture (18h-22h). Conformité NFC 15-100 assurée.",
    internalNotes: 'Client sensible aux délais. Prévoir planning détaillé.',
    history: [
      {
        date: '2024-01-20T11:00:00.000Z',
        action: 'creation',
        user: { id: 2, name: 'Marie Durand', email: 'm.durand@company.com' },
        comment: 'Quote suite à audit électrique du 18/01',
      },
      {
        date: '2024-01-22T15:30:00.000Z',
        action: 'modification',
        user: { id: 2, name: 'Marie Durand' },
        comment: 'Ajout système de sécurité sur demande client',
      },
      {
        date: '2024-01-23T09:00:00.000Z',
        action: 'emailSent',
        oldStatus: 'draft',
        newStatus: 'sent',
        user: { id: 2, name: 'Marie Durand' },
        comment: 'Envoyé à direction@client2.com',
      },
    ],
    lines: [
      {
        order: 0,
        lineType: 'section',
        designation: 'TABLEAU ÉLECTRIQUE ET DISTRIBUTION',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 1,
        lineType: 'product',
        designation: 'Tableau électrique professionnel',
        description:
          'Coffret 6 rangées avec porte, 18 modules par rangée, équipé disjoncteurs différentiels et divisionnaires',
        quantity: { value: 1, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 3200, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 3200, currency: 'EUR' },
          subtotal: { amount: 3200, currency: 'EUR' },
          tax: { amount: 640, currency: 'EUR' },
          total: { amount: 3840, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 2,
        lineType: 'product',
        designation: 'Chemins de câbles métalliques',
        description: 'Installation chemin de câbles 100x50mm avec couvercle',
        quantity: { value: 45, unit: 'ml' },
        amounts: {
          unitPrice: { amount: 35, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 35, currency: 'EUR' },
          subtotal: { amount: 1575, currency: 'EUR' },
          tax: { amount: 315, currency: 'EUR' },
          total: { amount: 1890, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 3,
        lineType: 'section',
        designation: 'PRISES ET CIRCUITS',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 4,
        lineType: 'product',
        designation: 'Prises de courant doubles 16A',
        description: 'Prises doubles avec terre, montage apparent ou encastré selon zones',
        quantity: { value: 32, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 45, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 45, currency: 'EUR' },
          subtotal: { amount: 1440, currency: 'EUR' },
          tax: { amount: 288, currency: 'EUR' },
          total: { amount: 1728, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 5,
        lineType: 'product',
        designation: 'Prises informatiques RJ45 Cat 6',
        description: 'Prises réseau double avec câblage structuré',
        quantity: { value: 18, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 65, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 65, currency: 'EUR' },
          subtotal: { amount: 1170, currency: 'EUR' },
          tax: { amount: 234, currency: 'EUR' },
          total: { amount: 1404, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 6,
        lineType: 'section',
        designation: 'ÉCLAIRAGE',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 7,
        lineType: 'product',
        designation: 'Réglettes LED bureau 120cm',
        description: 'Éclairage LED 40W blanc neutre 4000K avec détecteur de présence',
        quantity: { value: 24, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 125, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 125, currency: 'EUR' },
          subtotal: { amount: 3000, currency: 'EUR' },
          tax: { amount: 600, currency: 'EUR' },
          total: { amount: 3600, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 8,
        lineType: 'section',
        designation: 'SÉCURITÉ',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 9,
        lineType: 'product',
        designation: 'Détecteurs de fumée interconnectés',
        description: 'Système de détection incendie avec alarme centrale',
        quantity: { value: 6, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 180, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 180, currency: 'EUR' },
          subtotal: { amount: 1080, currency: 'EUR' },
          tax: { amount: 216, currency: 'EUR' },
          total: { amount: 1296, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 10,
        lineType: 'service',
        designation: 'Mise en service et tests de conformité',
        description: 'Tests électriques complets, mesures de terre, rapport de conformité CONSUEL',
        quantity: { value: 1, unit: 'forfait' },
        amounts: {
          unitPrice: { amount: 1335, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 1335, currency: 'EUR' },
          subtotal: { amount: 1335, currency: 'EUR' },
          tax: { amount: 267, currency: 'EUR' },
          total: { amount: 1602, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 11,
        lineType: 'text',
        designation:
          'Attestation CONSUEL incluse. Garantie décennale. Intervention en soirée sans supplément.',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
    ],
    createdAt: '2024-01-20T11:00:00.000Z',
    updatedAt: '2024-01-23T09:00:00.000Z',
  },
  {
    id: 3,
    number: 'DV-2024-003',
    clientId: 1,
    projectId: 2,
    dates: {
      created: '2024-11-15',
      validity: '2024-12-15',
      rejected: '2024-11-18',
    },
    subject: 'Extension maison individuelle - Structure bois',
    description:
      'Construction extension ossature bois 25m² comprenant fondations, structure, isolation, menuiseries et raccordements.',
    workLocation: {
      address: '8 Rue du Parc, 33000 Bordeaux',
    },
    execution: {
      delayDays: 56,
    },
    totals: {
      subtotal: { amount: 42000, currency: 'EUR' },
      discount: { amount: 2100, currency: 'EUR' },
      subtotalAfterDiscount: { amount: 39900, currency: 'EUR' },
      tax: { amount: 7980, currency: 'EUR' },
      total: { amount: 47880, currency: 'EUR' },
    },
    paymentTerms: {
      conditions: 'Paiement en 4 fois selon avancement',
      methods: ['virement', 'cheque'],
      deposit: {
        percentage: 25,
        amount: { amount: 11970, currency: 'EUR' },
        required: true,
      },
    },
    status: 'rejected',
    version: 1,
    specificConditions:
      'Déclaration préalable de travaux à la charge du client. Assurance dommage-ouvrage recommandée.',
    internalNotes: 'Budget trop élevé pour le client. Refusé après négociation infructueuse.',
    history: [
      {
        date: '2024-11-15T14:00:00.000Z',
        action: 'creation',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Quote extension suite à étude technique',
      },
      {
        date: '2024-11-16T10:30:00.000Z',
        action: 'emailSent',
        oldStatus: 'draft',
        newStatus: 'sent',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Envoyé avec plans 3D',
      },
      {
        date: '2024-11-17T16:00:00.000Z',
        action: 'modification',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Tentative réduction - proposition remise 5%',
      },
      {
        date: '2024-11-18T11:20:00.000Z',
        action: 'statusChange',
        oldStatus: 'sent',
        newStatus: 'rejected',
        user: { id: 1, name: 'Jean Dupont' },
        comment: 'Client refuse - budget insuffisant, reporte le projet à 2025',
      },
    ],
    lines: [
      {
        order: 0,
        lineType: 'section',
        designation: 'GROS ŒUVRE',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 1,
        lineType: 'product',
        designation: 'Fondations béton armé',
        description: 'Semelles filantes 40x25cm avec ferraillage',
        quantity: { value: 15, unit: 'ml' },
        amounts: {
          unitPrice: { amount: 180, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 135, currency: 'EUR' } },
          priceAfterDiscount: { amount: 171, currency: 'EUR' },
          subtotal: { amount: 2565, currency: 'EUR' },
          tax: { amount: 513, currency: 'EUR' },
          total: { amount: 3078, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 2,
        lineType: 'section',
        designation: 'STRUCTURE',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 3,
        lineType: 'product',
        designation: 'Ossature bois douglas',
        description: 'Structure complète en douglas traité classe 3',
        quantity: { value: 25, unit: 'm²' },
        amounts: {
          unitPrice: { amount: 850, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 1062.5, currency: 'EUR' } },
          priceAfterDiscount: { amount: 807.5, currency: 'EUR' },
          subtotal: { amount: 20187.5, currency: 'EUR' },
          tax: { amount: 4037.5, currency: 'EUR' },
          total: { amount: 24225, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 4,
        lineType: 'text',
        designation: 'Quote détaillé complet disponible sur demande.',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
    ],
    createdAt: '2024-11-15T14:00:00.000Z',
    updatedAt: '2024-11-18T11:20:00.000Z',
  },
  {
    id: 4,
    number: 'DV-2024-004',
    clientId: 3,
    dates: {
      created: '2024-11-18',
      validity: '2024-12-18',
    },
    subject: 'Climatisation réversible immeuble tertiaire',
    description:
      'Installation système de climatisation réversible multi-split pour bureaux et salles de réunion.',
    workLocation: {
      address: '125 Boulevard Haussmann, 75008 Paris',
    },
    execution: {
      delayDays: 14,
    },
    totals: {
      subtotal: { amount: 18500, currency: 'EUR' },
      discount: { amount: 925, currency: 'EUR' },
      subtotalAfterDiscount: { amount: 17575, currency: 'EUR' },
      tax: { amount: 3515, currency: 'EUR' },
      total: { amount: 21090, currency: 'EUR' },
    },
    paymentTerms: {
      conditions: 'Paiement comptant à la livraison',
      methods: ['virement'],
    },
    status: 'draft',
    version: 1,
    internalNotes:
      "En attente de validation technique par le bureau d'études. À relancer semaine prochaine.",
    history: [
      {
        date: '2024-11-18T09:15:00.000Z',
        action: 'creation',
        user: { id: 3, name: 'Sophie Martin', email: 's.martin@company.com' },
        comment: 'Premier chiffrage suite à visite technique',
      },
      {
        date: '2024-11-19T15:45:00.000Z',
        action: 'modification',
        user: { id: 3, name: 'Sophie Martin' },
        comment: 'Ajustement puissance unités après calcul thermique',
      },
    ],
    lines: [
      {
        order: 0,
        lineType: 'section',
        designation: 'UNITÉS DE CLIMATISATION',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
      {
        order: 1,
        lineType: 'product',
        designation: 'Unité extérieure multi-split 14kW',
        description: 'Groupe extérieur Inverter classe A+++',
        quantity: { value: 2, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 3200, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 320, currency: 'EUR' } },
          priceAfterDiscount: { amount: 3040, currency: 'EUR' },
          subtotal: { amount: 6080, currency: 'EUR' },
          tax: { amount: 1216, currency: 'EUR' },
          total: { amount: 7296, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 2,
        lineType: 'product',
        designation: 'Unités intérieures murales 3.5kW',
        description: 'Splits muraux design blanc',
        quantity: { value: 6, unit: 'unité' },
        amounts: {
          unitPrice: { amount: 850, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 255, currency: 'EUR' } },
          priceAfterDiscount: { amount: 807.5, currency: 'EUR' },
          subtotal: { amount: 4845, currency: 'EUR' },
          tax: { amount: 969, currency: 'EUR' },
          total: { amount: 5814, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 3,
        lineType: 'service',
        designation: 'Installation et mise en service',
        description: 'Pose, raccordements frigorifiques, électriques, mise en service et formation',
        quantity: { value: 1, unit: 'forfait' },
        amounts: {
          unitPrice: { amount: 7575, currency: 'EUR' },
          discount: { percentage: 5, amount: { amount: 378.75, currency: 'EUR' } },
          priceAfterDiscount: { amount: 7196.25, currency: 'EUR' },
          subtotal: { amount: 7196.25, currency: 'EUR' },
          tax: { amount: 1439.25, currency: 'EUR' },
          total: { amount: 8635.5, currency: 'EUR' },
        },
        taxRate: 20,
      },
      {
        order: 4,
        lineType: 'text',
        designation: 'Garantie constructeur 5 ans. Contrat de maintenance disponible.',
        quantity: { value: 0, unit: '' },
        amounts: {
          unitPrice: { amount: 0, currency: 'EUR' },
          discount: { percentage: 0, amount: { amount: 0, currency: 'EUR' } },
          priceAfterDiscount: { amount: 0, currency: 'EUR' },
          subtotal: { amount: 0, currency: 'EUR' },
          tax: { amount: 0, currency: 'EUR' },
          total: { amount: 0, currency: 'EUR' },
        },
        taxRate: 0,
      },
    ],
    createdAt: '2024-11-18T09:15:00.000Z',
    updatedAt: '2024-11-19T15:45:00.000Z',
  },
]

interface FetchQuotesResponse {
  data: Quote[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

interface SendEmailPayload {
  email: string
  message?: string
}

export const quoteApi = {
  async fetchQuotes(filters?: QuoteFilters, page = 1, limit = 20): Promise<FetchQuotesResponse> {
    await wait(400)

    let filtered = [...quoteStore]

    if (filters?.status && filters.status.length > 0) {
      filtered = filtered.filter(d => filters.status?.includes(d.status))
    }

    if (filters?.clientId) {
      filtered = filtered.filter(d => d.clientId === filters.clientId)
    }

    if (filters?.projectId) {
      filtered = filtered.filter(d => d.projectId === filters.projectId)
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase()
      filtered = filtered.filter(
        d => d.number.toLowerCase().includes(search) || d.subject?.toLowerCase().includes(search)
      )
    }

    if (filters?.startDate) {
      filtered = filtered.filter(d => (d.dates?.created ?? '') >= filters.startDate!)
    }

    if (filters?.endDate) {
      filtered = filtered.filter(d => (d.dates?.created ?? '') <= filters.endDate!)
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => {
      const dateA = new Date(a.dates?.created ?? '').getTime()
      const dateB = new Date(b.dates?.created ?? '').getTime()
      return dateB - dateA
    })

    // Pagination
    const total = filtered.length
    const pages = Math.ceil(total / limit)
    const start = (page - 1) * limit
    const end = start + limit
    const data = filtered.slice(start, end)

    return {
      data: JSON.parse(JSON.stringify(data)) as Quote[],
      pagination: {
        page,
        limit,
        total,
        pages,
      },
    }
  },

  async fetchQuoteById(id: number): Promise<Quote> {
    await wait(300)

    const quote = quoteStore.find(d => d.id === id)
    if (!quote) {
      throw new Error('Quote non trouvé')
    }

    return JSON.parse(JSON.stringify(quote)) as Quote
  },

  async createQuote(quoteData: Partial<Quote>): Promise<Quote> {
    await wait(500)

    const now = nowIso()
    const newId = generateId()
    const year = new Date().getFullYear()
    const nextNumber = quoteStore.length + 1
    const number = `DV-${year}-${String(nextNumber).padStart(3, '0')}`

    const newQuote: Quote = {
      id: newId,
      number: number,
      version: 1,
      status: 'draft',
      clientId: quoteData.clientId,
      projectId: quoteData.projectId,
      dates: {
        created: quoteData.dates?.created ?? now.split('T')[0],
        validity: quoteData.dates?.validity ?? '',
        accepted: quoteData.dates?.accepted,
        rejected: quoteData.dates?.rejected,
      },
      subject: quoteData.subject ?? '',
      description: quoteData.description,
      workLocation: {
        address: quoteData.workLocation?.address ?? '',
        city: quoteData.workLocation?.city,
        postalCode: quoteData.workLocation?.postalCode,
        country: quoteData.workLocation?.country,
      },
      execution: {
        delayDays: quoteData.execution?.delayDays ?? 0,
        startDate: quoteData.execution?.startDate,
        endDate: quoteData.execution?.endDate,
        complexity: quoteData.execution?.complexity ?? 'simple',
      },
      totals: {
        subtotal: quoteData.totals?.subtotal ?? { amount: 0, currency: 'EUR' },
        discount: quoteData.totals?.discount ?? { amount: 0, currency: 'EUR' },
        subtotalAfterDiscount: quoteData.totals?.subtotalAfterDiscount ?? {
          amount: 0,
          currency: 'EUR',
        },
        tax: quoteData.totals?.tax ?? { amount: 0, currency: 'EUR' },
        total: quoteData.totals?.total ?? { amount: 0, currency: 'EUR' },
      },
      paymentTerms: {
        conditions: quoteData.paymentTerms?.conditions ?? '',
        methods: quoteData.paymentTerms?.methods ?? [],
        deposit: {
          percentage: quoteData.paymentTerms?.deposit?.percentage ?? 0,
          amount: quoteData.paymentTerms?.deposit?.amount ?? { amount: 0, currency: 'EUR' },
          required: quoteData.paymentTerms?.deposit?.required ?? false,
        },
      },
      specificConditions: quoteData.specificConditions ?? '',
      internalNotes: quoteData.internalNotes,
      history: [
        {
          date: now,
          action: 'creation',
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
        },
      ],
      lines: quoteData.lines ?? [],
      createdAt: now,
      updatedAt: now,
    }

    quoteStore = [newQuote, ...quoteStore]
    return JSON.parse(JSON.stringify(newQuote)) as Quote
  },

  async updateQuote(id: number, updates: Partial<Quote>): Promise<Quote> {
    await wait(500)

    const index = quoteStore.findIndex(d => d.id === id)
    if (index === -1) {
      throw new Error('Quote non trouvé')
    }

    const now = nowIso()
    const updatedQuote: Quote = {
      ...quoteStore[index],
      ...updates,
      id, // Ensure ID doesn't change
      updatedAt: now,
    }

    quoteStore[index] = updatedQuote
    return JSON.parse(JSON.stringify(updatedQuote)) as Quote
  },

  async updateQuoteStatus(id: number, status: Quote['status'], reason?: string): Promise<Quote> {
    await wait(400)

    const index = quoteStore.findIndex(d => d.id === id)
    if (index === -1) {
      throw new Error('Quote non trouvé')
    }

    const now = nowIso()
    const oldStatus = quoteStore[index].status
    const updatedQuote: Quote = {
      ...quoteStore[index],
      status,
      updatedAt: now,
      history: [
        ...quoteStore[index].history,
        {
          date: now,
          action: 'statusChange',
          oldStatus: oldStatus,
          newStatus: status,
          comment: reason,
          user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
        },
      ],
    }

    // Set dates based on status
    if (status === 'accepted' && !updatedQuote.dates.accepted) {
      updatedQuote.dates = { ...updatedQuote.dates, accepted: now.split('T')[0] }
    } else if (status === 'rejected' && !updatedQuote.dates.rejected) {
      updatedQuote.dates = { ...updatedQuote.dates, rejected: now.split('T')[0] }
    }

    quoteStore[index] = updatedQuote
    return JSON.parse(JSON.stringify(updatedQuote)) as Quote
  },

  async duplicateQuote(id: number): Promise<Quote> {
    await wait(500)

    const original = quoteStore.find(d => d.id === id)
    if (!original) {
      throw new Error('Quote non trouvé')
    }

    const now = nowIso()
    const today = now.split('T')[0]
    const validityDate = new Date()
    validityDate.setDate(validityDate.getDate() + 30)

    const newId = generateId()
    const year = new Date().getFullYear()
    const nextNumber = quoteStore.length + 1
    const number = `DV-${year}-${String(nextNumber).padStart(3, '0')}`

    const duplicatedQuote: Quote = {
      ...original,
      id: newId,
      number: number,
      dates: {
        created: today,
        validity: validityDate.toISOString().split('T')[0],
      },
      status: 'draft',
      version: 1,
      history: [
        {
          date: now,
          action: 'duplication',
          comment: `Dupliqué depuis ${original.number}`,
          user: { id: 1, name: 'User' },
        },
      ],
      lines: original.lines.map(ligne => ({
        ...ligne,
        id: undefined,
        quoteId: undefined,
      })),
      createdAt: now,
      updatedAt: now,
    }

    quoteStore = [duplicatedQuote, ...quoteStore]
    return JSON.parse(JSON.stringify(duplicatedQuote)) as Quote
  },

  async deleteQuote(id: number): Promise<void> {
    await wait(300)

    const index = quoteStore.findIndex(d => d.id === id)
    if (index === -1) {
      throw new Error('Quote non trouvé')
    }

    quoteStore = quoteStore.filter(d => d.id !== id)
  },

  async generateQuotePDF(id: number): Promise<string> {
    await wait(800)

    const quote = quoteStore.find(d => d.id === id)
    if (!quote) {
      throw new Error('Quote non trouvé')
    }

    // In a real application, this would generate a PDF blob
    // For now, we'll return a mock blob URL
    const mockBlob = new Blob(['Mock PDF content'], { type: 'application/pdf' })
    return URL.createObjectURL(mockBlob)
  },

  async sendQuoteEmail(
    id: number,
    payload: SendEmailPayload
  ): Promise<{ success: boolean; message: string }> {
    await wait(600)

    const quote = quoteStore.find(d => d.id === id)
    if (!quote) {
      throw new Error('Quote non trouvé')
    }

    // Update status to 'sent' if it was 'draft'
    if (quote.status === 'draft') {
      const index = quoteStore.findIndex(d => d.id === id)
      if (index !== -1) {
        const now = nowIso()
        quoteStore[index] = {
          ...quote,
          status: 'sent',
          updatedAt: now,
          history: [
            ...quote.history,
            {
              date: now,
              action: 'emailSent',
              newStatus: 'sent',
              comment: `Envoyé à ${payload.email}`,
              user: { id: 1, name: 'Ahmed Bennani', email: 'ahmed@example.com' },
            },
          ],
        }
      }
    }

    return {
      success: true,
      message: `Quote envoyé avec succès à ${payload.email}`,
    }
  },
}
