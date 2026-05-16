# OTS ERP - Front-End

Enterprise Resource Planning (ERP) system for OTS company - Modern React front-end application.

## 📋 Table of Contents

- [Technologies](#technologies)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Features](#features)
- [Architecture](#architecture)
- [Development](#development)
- [Build & Deploy](#build--deploy)

## 🛠 Technologies

- **React** 19.1.0 - Modern UI library with hooks
- **TypeScript** 5.8.3 - Type-safe development
- **Vite** - Fast build tool and dev server
- **Ant Design** 5.28.0 - Enterprise UI component library
- **Redux Toolkit** 2.8.2 - State management
- **React Router** - Client-side routing
- **@dnd-kit** 6.3.1 - Drag-and-drop functionality
- **dayjs** - Date manipulation
- **Docker** - Containerization for deployment

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or 20+
- npm or yarn

### Installation

```bash
# Clone the repository
cd /Users/ae/Desktop/OTS/ots-erp/front-end

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8080/api/v1
```

## 📁 Project Structure

```
src/
├── pages/                      # Feature-based pages
│   ├── dashboard/              # Dashboard module
│   ├── clients/               # Client management (✅ Complete)
│   ├── products/              # Product catalog (✅ Complete)
│   ├── quotes/                # Quote management (✅ Complete)
│   ├── projects/              # Project management (✅ Complete)
│   ├── invoices/              # Invoicing
│   ├── suppliers/             # Supplier management
│   ├── finance/               # Financial management
│   └── settings/              # System settings (✅ Complete)
│
├── redux/                      # Redux state management
│   ├── store.tsx              # Store configuration
│   ├── features/              # Feature-based slices
│   │   ├── client/
│   │   ├── product/
│   │   ├── quote/
│   │   ├── project/
│   │   └── settings/
│   └── shared/                # Shared types
│
├── services/                   # API services
│   └── api/                   # API endpoints
│
├── shared/                     # Shared utilities & components
│   ├── layouts-components/    # Layout components
│   ├── data/                  # Static data & constants
│   └── @spk-reusable-components/  # Reusable UI components
│
└── assets/                     # Static assets
```

## ✨ Features

### Completed Modules ✅

**Client Management**
- Companies and contacts management
- Advanced search and filtering
- Client wizard with multi-step forms
- 18 utility functions + 3 custom hooks

**Product Catalog**
- Products and services management
- Card-based type selection UI
- Full-page navigation (create/edit/details)
- 20 utility functions + 3 custom hooks

**Quote Management**
- Create and manage quotes with multi-line support (PRODUCT, SERVICE, TEXT, SECTION)
- Drag-and-drop line items for easy reordering
- Automatic totals calculation (HT, tax, TTC) synced with backend
- Status workflow management (DRAFT → SENT → PENDING → ACCEPTED/REJECTED/INVOICED)
- Quote history timeline with status change tracking
- PDF generation and download (7-day presigned URLs)
- Quote duplication with new numbers
- Full-page details view with tabs (Details, Lines, History)
- Advanced filtering (client, project, status, search)
- Status-driven UI (actions adapt to current status)
- Reactivation workflow for rejected quotes
- 23 utility functions + 3 custom hooks
- See [Quote Status Workflow Guide](../QUOTE_STATUS_WORKFLOW.md) for complete workflow documentation

**Project Management**
- Project tracking with status workflow
- Client linking and budget management
- Statistics dashboard
- Enhanced Drawer UI with local state
- 10 utility functions + 2 custom hooks

**Settings**
- Company information management with icon-enhanced UI
- Logo upload with preview (MinIO integration)
- Nested form structure with 4 tabs (Company, Legal & Fiscal, Banking, Documents)
- Multi-select payment methods with custom tags
- Tax settings (defaultVat, currency, currencySymbol) - integrated with quote calculations
- Payment settings and document numbering (quote prefix, next number)
- Version history tracking
- Currency symbol display throughout application
- 12 utility functions + 3 custom hooks

### In Progress 🚧

- Invoicing module
- Supplier management
- Financial management

## 🏗 Architecture

This application follows a **clean architecture pattern** with feature-based organization.

### Key Principles

1. **Feature-Based Organization**: Each module is self-contained with its own components, utils, and hooks
2. **Separation of Concerns**: Clear separation between UI (components), logic (hooks), and utilities (pure functions)
3. **Type Safety**: Full TypeScript coverage with strict type checking
4. **Reusability**: Shared types and utilities across modules

### Module Structure Pattern

```
pages/{feature}/
├── {Feature}Page.tsx           # Main list/view component
├── components/                 # Feature-specific components
│   ├── {Feature}Modal.tsx
│   ├── {Feature}Form.tsx
│   └── index.ts
├── utils/                      # Pure utility functions
│   ├── formatters.ts          # Display formatting
│   ├── validators.ts          # Business rules
│   ├── calculations.ts        # Computation logic
│   └── index.ts
├── hooks/                      # Custom React hooks
│   ├── use{Feature}Actions.ts    # CRUD operations
│   ├── use{Feature}Filters.ts    # Filter/sort management
│   ├── use{Feature}Stats.ts      # Statistics
│   └── index.ts
└── index.ts
```

### Redux Organization

```
redux/features/{feature}/
├── {feature}.slice.ts          # Redux slice
├── {feature}.types.ts          # TypeScript types
└── index.ts                    # Barrel export
```

**For detailed architecture documentation, see [ARCHITECTURE.md](./ARCHITECTURE.md)**

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

### Code Style

This project uses ESLint and Prettier for code quality:

```bash
# Check linting errors
npm run lint

# Auto-fix linting issues
npm run lint:fix
```

### TypeScript

Full TypeScript support with strict mode enabled:

- Compile-time type checking
- IDE autocomplete and IntelliSense
- Refactoring safety

### Import Aliases

Configured path aliases for cleaner imports:

```typescript
import { useClientActions } from '@pages/clients/hooks'
import { formatCurrency } from '@pages/products/utils'
import { Card } from '@components/ui'
import { RootState } from '@redux/store'
```

## 📦 Build & Deploy

### Production Build

```bash
# Build optimized production bundle
npm run build

# Output directory: dist/
```

### Docker Build

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment Configuration

Different environments can use different `.env` files:

- `.env.development` - Development
- `.env.production` - Production
- `.env.staging` - Staging

## 🧪 Testing

### Future Testing Strategy

- **Unit Tests**: Jest + React Testing Library
- **Integration Tests**: Component interaction testing
- **E2E Tests**: Playwright or Cypress

```bash
# Run tests (to be implemented)
npm run test

# Run tests with coverage
npm run test:coverage
```

## 🔒 Security

- **Authentication**: Firebase Auth integration
- **Authorization**: Role-based access control
- **API Security**: Token-based authentication
- **XSS Protection**: React's built-in sanitization
- **HTTPS**: Enforced in production

## 🔧 Troubleshooting

### Common Issues

#### Quote Totals Not Updating
**Problem**: Totals show zero or incorrect values.

**Solution**: The backend automatically calculates totals. Never send `totals` in create/update requests. Ensure:
1. Company settings have `defaultVat` > 0
2. Line items use `PRODUCT` or `SERVICE` type (not `TEXT` or `SECTION`)
3. Each line has valid `quantity` and `unitPrice`

#### Status Actions Not Appearing
**Problem**: Expected buttons not showing in QuoteActions.

**Solution**: 
1. Verify quote status is UPPERCASE (e.g., `DRAFT` not `draft`)
2. Check status is one of the valid values: DRAFT, SENT, PENDING, ACCEPTED, REJECTED, CANCELLED, EXPIRED, INVOICED, ARCHIVED
3. See [QUOTE_STATUS_WORKFLOW.md](../QUOTE_STATUS_WORKFLOW.md) for status-specific actions

#### API Connection Failed
**Problem**: "Network Error" or 500 responses.

**Solution**:
1. Verify backend is running: `http://localhost:8080/actuator/health`
2. Check `VITE_API_URL` in `.env` file
3. Ensure CORS is configured in backend
4. Check browser console for specific error messages

#### Drag and Drop Not Working
**Problem**: Quote lines won't reorder.

**Solution**:
1. Ensure each line has unique `id` field
2. Check console for dnd-kit errors
3. Verify lines array is not empty
4. Make sure component is not in read-only mode

## 🎨 UI/UX

### Ant Design Theming

Customizable theme with:
- Primary colors
- Dark mode support
- RTL support
- Custom component styles

### Responsive Design

Mobile-first approach:
- Responsive grid system
- Adaptive layouts
- Touch-friendly interfaces

## 📚 Additional Resources

### Project Documentation
- [Architecture Documentation](./ARCHITECTURE.md) - Complete architecture guide
- [Quote Status Workflow Guide](../QUOTE_STATUS_WORKFLOW.md) - Quote lifecycle and status management
- [Backend API Documentation](../back-end/spec/README.md) - API endpoints and examples
- [Backend API Spec (OpenAPI)](../back-end/spec/api.yaml) - Complete OpenAPI 3.0 specification

### External Documentation
- [Ant Design Documentation](https://ant.design/) - UI component library
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/) - State management
- [Vite Documentation](https://vitejs.dev/) - Build tool
- [dnd-kit Documentation](https://docs.dndkit.com/) - Drag and drop library

## 🤝 Contributing

### Code Standards

1. Follow the established module pattern
2. Use TypeScript for type safety
3. Extract utilities and hooks
4. Write meaningful commit messages
5. Keep components focused and small

### Module Development Workflow

1. Create feature folder in `pages/`
2. Implement utils/ (pure functions)
3. Create hooks/ (React hooks using utils)
4. Build components/ (UI rendering)
5. Add Redux slice if needed
6. Update ARCHITECTURE.md

## 📝 License

Copyright © 2024 OTS. All rights reserved.

## 👥 Contributors

- Development Team @ OTS

## 📞 Support

For support and questions, please contact the development team.

---

**Last Updated**: December 4, 2025