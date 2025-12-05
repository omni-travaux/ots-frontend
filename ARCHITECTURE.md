# Architecture Documentation

## Project Structure

This project follows a **feature-based architecture** for better scalability, maintainability, and developer experience.

### Folder Organization

```
src/
├── pages/                      # Feature-based pages (NEW STRUCTURE)
│   ├── dashboard/
│   │   └── DashboardPage.tsx
│   ├── clients/               # Client module - COMPLETE ✅
│   │   ├── ClientListPage.tsx
│   │   ├── components/
│   │   │   ├── ClientModal.tsx
│   │   │   └── index.ts
│   │   ├── utils/            # Client utilities (18 functions)
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   ├── calculations.ts
│   │   │   └── index.ts
│   │   ├── hooks/            # Custom hooks (3 hooks)
│   │   │   ├── useClientActions.ts
│   │   │   ├── useClientFilters.ts
│   │   │   ├── useClientStats.ts
│   │   │   └── index.ts
│   │   ├── wizard/           # Client creation wizard
│   │   │   ├── FormStep.tsx
│   │   │   ├── contactTypes.ts
│   │   │   ├── formStepConfigs.ts
│   │   │   ├── steps/
│   │   │   └── parts/
│   │   └── index.ts
│   ├── suppliers/
│   │   └── SupplierListPage.tsx
│   ├── products/              # Product module - COMPLETE ✅
│   │   ├── ProductListPage.tsx       # Main list view
│   │   ├── ProductCreatePage.tsx     # Create page (full page)
│   │   ├── ProductEditPage.tsx       # Edit page (full page)
│   │   ├── ProductDetailsPage.tsx    # Details page (full page)
│   │   ├── components/
│   │   │   ├── ProductForm.tsx       # Form with card-based type selection
│   │   │   └── index.ts
│   │   ├── utils/            # Product utilities (20 functions)
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   ├── calculations.ts
│   │   │   └── index.ts
│   │   ├── hooks/            # Custom hooks (3 hooks)
│   │   │   ├── useProductActions.ts
│   │   │   ├── useProductFilters.ts
│   │   │   ├── useProductStats.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── quotes/                # Quote module - COMPLETE ✅
│   │   ├── QuoteListPage.tsx         # Main list view with filters, stats, actions
│   │   ├── QuoteCreatePage.tsx       # Create page with full form
│   │   ├── QuoteEditPage.tsx         # Edit page with pre-filled form
│   │   ├── QuoteDetailsPage.tsx      # Full-page details with tabs (Details, History)
│   │   ├── components/               # Quote-specific components
│   │   │   ├── QuoteForm.tsx         # Form with drag-and-drop line items (@dnd-kit)
│   │   │   ├── QuoteDetailsDrawer.tsx  # Legacy drawer (being phased out)
│   │   │   ├── QuoteHistoryDrawer.tsx  # Legacy drawer (being phased out)
│   │   │   └── index.ts
│   │   ├── utils/                    # Quote utilities (23 functions)
│   │   │   ├── formatters.ts         # Display formatting (money, dates, status labels)
│   │   │   ├── calculations.ts       # Totals, discounts, tax calculations
│   │   │   ├── validators.ts         # Business rules, status transitions
│   │   │   └── index.ts
│   │   ├── hooks/                    # Custom hooks (3 hooks)
│   │   │   ├── useQuoteActions.ts    # CRUD operations, status changes, PDF generation
│   │   │   ├── useQuoteCalculations.ts  # Real-time totals calculation
│   │   │   ├── useQuoteFilters.ts    # Filter management (status, client, project, search)
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── invoices/
│   │   └── InvoiceListPage.tsx
│   ├── projects/
│   │   ├── ProjectsPage.tsx
│   │   ├── components/
│   │   │   ├── ProjectModal.tsx
│   │   │   ├── StatusTag.tsx
│   │   │   └── index.ts
│   │   ├── utils/            # Project utilities (10 functions)
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   └── index.ts
│   │   ├── hooks/            # Custom hooks (2 hooks)
│   │   │   ├── useProjectActions.ts
│   │   │   ├── useProjectStats.ts
│   │   │   └── index.ts
│   │   └── index.ts
│   ├── finance/
│   │   └── FinanceListPage.tsx
│   ├── settings/              # Settings module - COMPLETE ✅
│   │   ├── SettingsPage.tsx
│   │   ├── components/
│   │   │   ├── SettingsForm.tsx      # Icon-enhanced form with 4 tabs
│   │   │   └── index.ts
│   │   ├── utils/            # Settings utilities (12 functions)
│   │   │   ├── formatters.ts
│   │   │   ├── validators.ts
│   │   │   └── index.ts
│   │   ├── hooks/            # Custom hooks (3 hooks)
│   │   │   ├── useSettingsActions.ts # CRUD with logo upload
│   │   │   ├── useSettingsForm.ts    # Form state + logo preview
│   │   │   └── index.ts
│   │   └── index.ts
│   └── error/
│       └── NotFoundPage.tsx
│
├── redux/                      # Feature-based Redux (NEW STRUCTURE)
│   ├── store.tsx
│   ├── types.ts
│   ├── features/
│   │   ├── client/            # Client feature
│   │   │   ├── client.slice.ts
│   │   │   ├── client.types.ts
│   │   │   └── index.ts       # Barrel export
│   │   ├── product/           # Product feature
│   │   │   ├── product.slice.ts
│   │   │   ├── product.types.ts
│   │   │   └── index.ts
│   │   ├── quote/             # Quote feature
│   │   │   ├── quote.slice.ts
│   │   │   ├── quote.types.ts
│   │   │   └── index.ts
│   │   ├── settings/          # Settings feature
│   │   │   ├── settings.slice.ts
│   │   │   ├── settings.types.ts
│   │   │   └── index.ts
│   │   └── cart/              # Cart feature
│   │       ├── cart.slice.ts
│   │       └── index.ts
│   └── shared/
│       ├── shared.types.ts    # Shared domain types
│       └── index.ts
│
├── components/                 # Reusable UI components
├── shared/                     # Shared utilities, layouts, data
├── services/                   # API services
└── assets/                     # Static assets
```

### Key Architecture Principles

1. **Feature-Based Organization**
   - Pages organized by business feature (clients, products, quotes)
   - Redux slices grouped by domain
   - Each feature is self-contained with its own types, actions, and reducers

2. **Naming Conventions**
   - Pages: `*Page.tsx` (e.g., `ClientListPage.tsx`, `QuoteDetailsPage.tsx`)
   - Redux slices: `*.slice.ts` (e.g., `client.slice.ts`)
   - Types: `*.types.ts` (e.g., `client.types.ts`)
   - Barrel exports: `index.ts` in each feature folder

3. **Import Aliases**
   - `@pages/*` → `src/pages/*`
   - `@redux/*` → `src/redux/*`
   - `@components/*` → `src/components/*`
   - `@shared/*` → `src/shared/*`
   - `@/*` → `src/*`

4. **Benefits**
   - ✅ Easy to locate files by feature
   - ✅ Reduced coupling between features
   - ✅ Easier to scale and add new features
   - ✅ Clear separation of concerns
   - ✅ Better IDE autocomplete and navigation

## Type System Optimization

### Shared Domain Types (`sharedTypes.ts`)

Created reusable domain types that are used across multiple modules:

#### Core Financial Types
- **`Money`**: Represents monetary amounts with currency
  - `amount: number`
  - `currency: string` ('MAD', 'EUR', 'USD')
  - Helpers: `create()`, `add()`, `subtract()`, `multiply()`, `format()`

- **`Quantity`**: Represents quantities with units
  - `value: number`
  - `unit: string` ('piece', 'hour', 'day', 'meter', 'kilogram', etc.)
  - Helpers: `create()`, `getUnitLabel()`, `format()`

- **`Discount`**: Represents discount calculations
  - `type: 'percentage' | 'amount'`
  - `value: number`

- **`TaxRate`**: Represents tax information
  - `rate: number`
  - `label?: string`

#### Business Entity Types
- **`Address`**: Physical address structure
  - `ligne1`, `ligne2?`, `ville`, `code_postal?`, `pays`

- **`BankingInfo`**: Banking details
  - `bank_name`, `bank_agency?`, `rib?`, `iban`, `swift_bic`

- **`LegalIdentifiers`**: Legal identification (Morocco specific)
  - `ice`, `rc?`, `if?`, `tp?`, `cnss?`

### Settings Module (`settingsTypes.ts`)

**Structured format with nested objects** - Better organization and scalability:
```typescript
CompanySettings {
  info: CompanyInfo           // nom_entreprise, forme_juridique, capital_social, logo_url
  contact: CompanyContact     // telephone, email, site_web, fax, telephone_mobile
  address: Address            // ligne1, ligne2, ville, code_postal, pays (from sharedTypes)
  legal: LegalIdentifiers     // ice, rc, if, tp, cnss (from sharedTypes)
  banking: BankingInfo        // bank_name, iban, swift_bic, rib, bank_agency (from sharedTypes)
  tax: TaxSettings           // tva_par_defaut, devise, devise_symbole
  payment: PaymentSettings    // conditions_paiement, modalites_paiement
  documents: DocumentSettings // prefixe_devis, numero_devis_suivant, mention_legale, etc.
  display: DisplaySettings    // afficher_logo, afficher_tva, format_date, langue_defaut
}
```

**Ant Design Form integration with nested paths:**
Ant Design Forms support nested field paths using array notation:
```typescript
// Instead of: name="nom_entreprise"
<Form.Item name={['info', 'nom_entreprise']} label="Company Name">

// Instead of: name="adresse_ligne1"  
<Form.Item name={['address', 'ligne1']} label="Address Line 1">

// Access nested values:
form.getFieldValue(['info', 'logo_url'])
form.setFieldValue(['contact', 'email'], 'new@email.com')
```

**Benefits of nested structure:**
- ✅ Logical grouping of related fields
- ✅ Easy to extend without cluttering main interface
- ✅ Reuses shared types (Address, BankingInfo, LegalIdentifiers)
- ✅ Better type safety and autocomplete
- ✅ Scalable - add new sections without affecting existing code

**Backward compatibility:**
- `CompanySettingsFlat` interface available if needed for legacy integration

### Quote Module (`QuoteTypes.ts`)

**Optimization principles:**
1. **Reuse existing types** - Import `Product`, `Contact`, `Company` instead of duplicating
2. **Structured amounts** - Use nested objects for clarity
3. **Type-safe references** - Reference existing entities instead of duplicating data

**Key types:**
- `DevisLigne` - Quote line item
  - Uses `ProductReference` (lightweight Pick from Product)
  - Uses `Quantity` and `Money` from sharedTypes
  - Structured `LineAmounts` (unit_price, discount, subtotal, tax, total)

- `Devis` - Main quote entity
  - References `ClientReference` (Contact or Company)
  - Structured `QuoteTotals` (subtotal, discount, tax, total)
  - Nested `QuoteDates`, `PaymentTerms`, `ExecutionDetails`

**Compatibility layer** (`QuoteTypesCompat.ts`):
- `LegacyDevis` - Old flat structure
- `legacyDevisToNew()` - Convert old → new format
- `newToLegacyDevis()` - Convert new → old format
- Enables gradual migration

## API Layer Architecture

### Separation of Concerns

**API Layer** (`src/services/api/`):
- Pure data access functions
- Mocks current backend
- Typed return values
- No Redux dependencies

**Redux Layer** (`src/redux/slices/`):
- State management
- Async thunks call API functions
- Loading/error states
- Normalized data

**Component Layer** (`src/components/`):
- UI rendering
- Ant Design integration
- Redux hooks (useAppDispatch, useAppSelector)

### Product Module (COMPLETE ✅)

**Full page-based navigation with modern card-style type selection**

#### Module Structure

```text
src/pages/products/
├── ProductListPage.tsx         # Main list view with filters
├── ProductCreatePage.tsx       # Full-page create form
├── ProductEditPage.tsx         # Full-page edit form
├── ProductDetailsPage.tsx      # Full-page details view (NEW)
├── components/
│   ├── ProductForm.tsx         # Dual-mode form (drawer/page) with card-based type selection
│   └── index.ts
├── utils/
│   ├── formatters.ts           # 7 functions (price, labels, colors)
│   ├── validators.ts           # 7 functions (validation, permissions)
│   ├── calculations.ts         # 6 functions (TTC, margins, stock value)
│   └── index.ts
├── hooks/
│   ├── useProductActions.ts    # CRUD operations
│   ├── useProductFilters.ts    # Filter management
│   ├── useProductStats.ts      # Statistics
│   └── index.ts
└── index.ts
```

#### Key Features

- **Card-Based Type Selection**: Redesigned with large visual cards (32px icons), responsive Row/Col grid (xs={24}, sm={8}), border highlighting, and smooth transitions for better UX
- **Full-Page Navigation**: No drawers for create/edit/details. Dedicated pages with Seo and Pageheader. Browser back button works correctly
- **Dual-Mode Form**: ProductForm supports both `asPage={true}` (full page) and `asPage={false}` (drawer) for backward compatibility
- **Type-Safe**: Full TypeScript coverage with proper null checks and type guards
- **Clean Architecture**: 20 utility functions, 3 custom hooks, components focus on rendering

#### Navigation Flow

```text
ProductListPage → (+ Create) → /produits/create → ProductCreatePage
               → (Edit) → /produits/edit/:id → ProductEditPage
               → (View) → /produits/details/:id → ProductDetailsPage

ProductDetailsPage → (Edit) → ProductEditPage → (Save) → ProductListPage
                  → (Back) → ProductListPage
```

#### Redux Integration

- **API**: `productApi.ts` - CRUD operations
- **Slice**: `product.slice.ts` - Redux state management
- **Types**: `product.types.ts` - Product, ProductKind, ProductMeta
- **Actions**: fetchProducts, createProduct, updateProduct, deleteProduct

#### Build Status

- ✅ Build: `✓ built in 9.22s`
- ✅ 0 TypeScript errors
- ✅ All pages render correctly
- ✅ Navigation tested
- ✅ Card-based type selection responsive

### Settings Module (COMPLETE ✅)

**Icon-enhanced UI with logo upload and multi-select payment methods**

#### Module Structure

```text
src/pages/settings/
├── SettingsPage.tsx            # Main settings page
├── components/
│   ├── SettingsForm.tsx        # 4-tab form with 20+ icons
│   └── index.ts
├── utils/
│   ├── formatters.ts           # 6 functions (display formatting)
│   ├── validators.ts           # 6 functions (validation rules)
│   └── index.ts
├── hooks/
│   ├── useSettingsActions.ts   # CRUD with logo upload (multipart)
│   ├── useSettingsForm.ts      # Form state + logo preview URL
│   └── index.ts
└── index.ts
```

#### Key Features

- **Icon-Enhanced UI**: 20+ Ant Design icons for visual hierarchy (BankOutlined, PhoneOutlined, MailOutlined, etc.)
- **Logo Upload**: Picture card upload with preview, fetches presigned URL from backend
- **Multi-Select Payment Methods**: Custom tag renderer with predefined options (Virement, Chèque, Espèces, Carte bancaire, etc.)
- **4-Tab Structure**: Company, Legal & Fiscal, Banking, Documents
- **Color-Coded Sections**: Blue (company), Green (address), Orange (legal), Cyan (banking), Purple (logo)
- **Nested Form Paths**: Uses Ant Design array notation `name={['info', 'companyName']}`
- **Version History**: Backend tracks all settings changes
- **Large Input Fields**: Enhanced UX with `size="large"` inputs

#### API Integration

- **settingsApi.ts**: 
  - `fetchSettings()` - GET current settings
  - `createSettings(data, logo)` - POST with multipart/form-data
  - `updateSettings(data, logo)` - PUT with multipart/form-data
  - `fetchLogoUrl(logoPath)` - GET presigned URL for logo display
  - `fetchSettingsHistory()` - GET version history
  - `checkSettingsExist()` - GET existence check

- **settingsSlice.ts**: Redux state with loading/error handling

#### Form Structure

**Tab 1: Company (Entreprise)**
- Company Info Card: Name, legal form, share capital, email, phone, mobile, website, currency
- Address Card: Line 1, Line 2, city, postal code, country
- Logo Card: Picture card upload with preview

**Tab 2: Legal & Fiscal**
- Legal Identifiers Card: Tax ID (IF), Patent (TP), Social Security (CNSS), VAT percentage

**Tab 3: Banking (Bancaire)**
- Banking Info Card: Bank name, account number, RIB, SWIFT/BIC

**Tab 4: Documents**
- Document Numbering Card: Quote/Invoice/Delivery prefixes and next numbers
- Payment Conditions Card: Payment terms (textarea), Payment methods (multi-select)
- Legal Notice Card: Legal text (textarea)

#### Logo Upload Workflow

1. User selects image file → `handleLogoUpload()` stores File object
2. Creates local preview URL with `URL.createObjectURL()`
3. On save → Sends multipart/form-data with logo file
4. Backend stores in MinIO → Returns `logoUrl` path
5. On load → Fetches presigned URL from backend → Displays preview

#### Payment Methods Multi-Select

- **Component**: `Select mode="multiple"` with custom tag renderer
- **Options**: Virement bancaire, Chèque, Espèces, Carte bancaire, Prélèvement automatique, Traite, Lettre de change
- **Tags**: Blue colored tags with close functionality
- **Storage**: Array of strings in `payment.paymentMethods`

#### Build Status

- ✅ Build: No TypeScript errors
- ✅ Icon imports: 20+ icons from @ant-design/icons
- ✅ Form validation: Required fields enforced
- ✅ File upload: Multipart support working
- ✅ Logo preview: Presigned URL fetching working
- ✅ Responsive: Mobile-friendly with Col breakpoints

- **settingsApi.ts** - Fetch/update with format conversion and logo upload
- **settingsSlice.ts** - Redux state management
- **SettingsForm.tsx** - Responsive 4-tab form with icons and logo upload
- Uses both structured and flat formats internally

### Quote Module (COMPLETE ✅)

**Full-featured quote management with drag-and-drop, status workflow, and PDF generation**

#### Module Structure

```text
src/pages/quotes/
├── QuoteListPage.tsx           # Main list view with filters and stats
├── QuoteCreatePage.tsx         # Full-page create form
├── QuoteEditPage.tsx           # Full-page edit form
├── QuoteDetailsPage.tsx        # Full-page details with tabs (NEW)
├── components/
│   ├── QuoteForm.tsx           # Form with drag-and-drop line items
│   ├── QuoteDetailsDrawer.tsx  # Legacy drawer (being phased out)
│   ├── QuoteHistoryDrawer.tsx  # Legacy drawer (being phased out)
│   └── index.ts
├── utils/
│   ├── formatters.ts           # 8 functions (money, dates, labels)
│   ├── calculations.ts         # 8 functions (totals, discounts, taxes)
│   ├── validators.ts           # 7 functions (validation, transitions)
│   └── index.ts
├── hooks/
│   ├── useQuoteActions.ts      # CRUD operations
│   ├── useQuoteCalculations.ts # Real-time calculations
│   ├── useQuoteFilters.ts      # Filter management
│   └── index.ts
└── index.ts
```

#### Key Features

- **Multi-Line Support**: PRODUCT, SERVICE, TEXT, and SECTION line types
- **Drag-and-Drop**: Reorder line items with @dnd-kit library
- **Automatic Calculations**: Backend calculates totals (HT, tax, TTC) - never send totals in requests
- **Status Workflow**: DRAFT → SENT → PENDING → ACCEPTED/REJECTED/INVOICED
- **History Timeline**: Track all status changes with user attribution
- **PDF Generation**: Generate and download PDFs with 7-day presigned URLs
- **Quote Duplication**: Create copies with new quote numbers
- **Advanced Filtering**: By client, project, status, or search term
- **Full-Page Details**: Dedicated page with tabs (Details, History) instead of drawers
- **Type-Safe**: Complete TypeScript coverage with enums and helpers

#### Quote Status Workflow

**Available Statuses:**
- `DRAFT` - Initial creation, editable
- `SENT` - Sent to client, awaiting response
- `PENDING` - Under client review
- `ACCEPTED` - Client accepted, can invoice
- `REJECTED` - Client rejected, can reactivate
- `CANCELLED` - Manually cancelled
- `EXPIRED` - Validity period passed
- `INVOICED` - Converted to invoice
- `ARCHIVED` - Historical record

**Allowed Transitions:**
- DRAFT → SENT, CANCELLED
- SENT → PENDING, CANCELLED
- PENDING → ACCEPTED, REJECTED, EXPIRED
- ACCEPTED → INVOICED
- REJECTED → DRAFT (reactivation)
- EXPIRED → DRAFT (reactivation)

**See [Quote Status Workflow Guide](../QUOTE_STATUS_WORKFLOW.md) for complete workflow documentation.**

#### Line Item Types

- **PRODUCT**: Physical products with quantity, unit price, discount
- **SERVICE**: Services with hourly/daily rates
- **TEXT**: Informational text (no calculation)
- **SECTION**: Visual separator with heading

**Important**: Only PRODUCT and SERVICE lines calculate totals. TEXT and SECTION are display-only.

#### API Integration

- **quoteApi.ts**: Complete CRUD operations
  - `fetchQuotes()` - GET /api/v1/quotes with filters
  - `createQuote()` - POST /api/v1/quotes
  - `updateQuote()` - PUT /api/v1/quotes/{id}
  - `deleteQuote()` - DELETE /api/v1/quotes/{id}
  - `updateQuoteStatus()` - PUT /api/v1/quotes/{id}/status
  - `duplicateQuote()` - POST /api/v1/quotes/{id}/duplicate
  - `generateQuotePDF()` - POST /api/v1/quotes/{id}/pdf
  - `fetchQuoteHistory()` - GET /api/v1/quotes/{id}/history

- **quote.slice.ts**: Redux state management
  - State: quotes list, current quote, loading, error
  - Async thunks for all API operations
  - Selectors for filtered data and statistics

- **quote.types.ts**: Type definitions
  - `Quote` - Main quote entity with nested objects
  - `QuoteLine` - Line item with product details
  - `QuoteTotals` - Financial totals (HT, tax, TTC)
  - `QuoteDates` - Date tracking (created, valid, sent)
  - `QuoteHistory` - Status change timeline

#### Navigation Flow

```text
QuoteListPage → (Create) → QuoteCreatePage → (Save) → QuoteListPage
             → (Edit) → QuoteEditPage → (Save) → QuoteListPage
             → (View) → QuoteDetailsPage

QuoteDetailsPage → (Edit) → QuoteEditPage
                → (Back) → QuoteListPage
                → (Duplicate) → New quote created
                → (Delete) → Confirms, returns to list
```

#### Enums & Helper Functions

**Centralized constants** in `quote.enums.ts` for type-safe UI rendering:

```typescript
// Status Helpers
QuoteStatus.DRAFT, SENT, PENDING, ACCEPTED, REJECTED, etc.
getQuoteStatusLabel(status)       // 'Brouillon', 'Envoyé'
getQuoteStatusColor(status)       // 'default', 'processing'
getQuoteStatusDescription(status) // Full description

// Line Type Helpers
LineType.PRODUCT, SERVICE, TEXT, SECTION
getLineTypeLabel(type)   // 'Produit', 'Service'
getLineTypeColor(type)   // 'blue', 'green'

// History Action Helpers
HistoryAction.CREATION, MODIFICATION, STATUS_CHANGE, etc.
getHistoryActionLabel(action)  // 'Création', 'Modification'
getHistoryActionIcon(action)   // Icon component name
getHistoryActionColor(action)  // Hex color code

// Status Transition Helpers
canTransitionTo(current, new)     // Validate transition
getAvailableTransitions(status)   // Get valid next statuses
```

#### Calculation Logic

**Backend-Driven Totals** (Never send totals in requests):
```typescript
// Backend calculates on create/update:
lineTotal = (quantity × unitPrice) - discount  // HT only
taxTotal = totalHt × (defaultVat / 100)
totalTtc = totalHt + taxTotal

// Frontend displays backend-calculated values
// Settings.tax.defaultVat determines tax rate
```

#### Redux Integration

- **State**: `@redux/features/quote/quote.slice.ts`
- **Types**: `@redux/features/quote/quote.types.ts`
- **Enums**: `@redux/features/quote/quote.enums.ts`
- **API**: `@services/api/quoteApi.ts`

#### Build Status

- ✅ Complete CRUD operations
- ✅ Drag-and-drop line items
- ✅ Status workflow with validation
- ✅ PDF generation and download
- ✅ History timeline
- ✅ Advanced filtering
- ✅ Full-page details view
- ✅ Type-safe enums and helpers
- ✅ 23 utility functions
- ✅ 3 custom hooks
- ✅ 0 TypeScript errors

## Migration Strategy

### For Settings
1. ✅ Using nested structured format (CompanySettings)
2. ✅ Forms work with nested paths using array notation: `name={['info', 'nom_entreprise']}`
3. ✅ Redux slice uses structured format
4. ✅ Better organization and scalability for future extensions

### For Quotes
1. ✅ New types created with reusable entities
2. ✅ Compatibility layer provides bidirectional adapters
3. ⏳ Update components gradually to use new types
4. ⏳ Use adapters during transition
5. ⏳ Remove compatibility layer once migration complete

## Benefits

### Type Reusability
- Product changes automatically affect Quote line items
- Contact/Company changes automatically reflect in quotes
- Money/Quantity types ensure consistency across modules

### Maintainability
- Single source of truth for entities
- Nested structure groups related fields
- Clear separation API/Redux/Components

### Type Safety
- Compile-time validation
- Autocomplete for nested properties
- Refactoring safety (rename propagates)

### Scalability
- Easy to add new shared types
- Module independence
- Clear migration path for changes

## Redux Slices Organization

### Feature-Based Structure ✅

All Redux slices are now organized by feature with barrel exports for clean imports:

**File Structure:**
```text
src/redux/
├── store.tsx              - Redux store configuration
├── types.ts               - Root state types
├── features/              - Feature-based organization
│   ├── cart/
│   │   ├── cart.slice.ts  - Shopping cart state
│   │   └── index.ts       - Barrel export
│   ├── client/
│   │   ├── client.slice.ts    - Client/Contact management
│   │   ├── client.types.ts    - Client type definitions
│   │   └── index.ts           - Barrel export
│   ├── product/
│   │   ├── product.slice.ts   - Product/Service catalog
│   │   ├── product.types.ts   - Product type definitions
│   │   └── index.ts           - Barrel export
│   ├── quote/
│   │   ├── quote.slice.ts     - Quote management
│   │   ├── quote.types.ts     - Quote type definitions
│   │   └── index.ts           - Barrel export
│   └── settings/
│       ├── settings.slice.ts  - Company settings
│       ├── settings.types.ts  - Settings type definitions
│       └── index.ts           - Barrel export
└── shared/
    ├── shared.types.ts    - Shared domain types (Money, Quantity, etc.)
    └── index.ts           - Barrel export
```

**Benefits:**
- ✅ Feature-based organization (all related files together)
- ✅ Barrel exports for clean imports
- ✅ Easy to add new features
- ✅ Clear separation of concerns
- ✅ Scalable architecture

### Import Patterns

**From Components (using barrel exports):**
```typescript
// Slice actions
import { fetchQuotes, createQuote } from '@redux/features/quote'
// Types
import type { Devis, QuoteStatus } from '@redux/features/quote'
// Multiple imports from same feature
import { fetchClients, type Client } from '@redux/features/client'
```

**Within Features (relative imports):**
```typescript
// In quote.slice.ts
import type { Devis, QuoteState } from './quote.types'
```

**Cross-feature dependencies:**
```typescript
// In quote.types.ts - importing from other features
import type { Contact, Company } from '../client/client.types'
import type { Product } from '../product/product.types'
import type { Money, Quantity } from '../../shared/shared.types'
```

## Quote Module - COMPLETE ✅

### Module Structure

**Organized feature-based folder structure:**

```text
src/pages/quotes/
├── components/
│   ├── QuoteForm.tsx           - Main form with drag-and-drop line items
│   ├── QuoteDetailsDrawer.tsx  - Legacy drawer component
│   ├── QuoteHistoryDrawer.tsx  - Legacy drawer component
│   └── index.ts                - Barrel exports
├── QuoteListPage.tsx           - Table with resizable columns, filters, stats
├── QuoteCreatePage.tsx         - Create page with form
├── QuoteEditPage.tsx           - Edit page with pre-filled form
├── QuoteDetailsPage.tsx        - Full-page details with tabs (NEW)
├── hooks/                      - Custom hooks (future)
└── utils/                      - Utility functions (future)
```

### Components Overview

**QuoteForm** - Complete form for creating/editing quotes:
- Client selection and details
- Multiple line items with drag-and-drop reordering (@dnd-kit)
- Automatic calculations (subtotals, discounts, taxes)
- Support for sections, products, services, and text types
- Payment terms and work location fields
- Notes and conditions

**DevisDetailsDrawer (Legacy)** - Read-only drawer (being phased out)

**DevisHistoryDrawer (Legacy)** - Timeline drawer (now integrated in DevisDetailsPage)

### Pages Overview

**DevisListComponent** - Main list view:
- Table with resizable columns (ResizableTableTitle component)
- Advanced filtering (status, date range, search)
- Statistics cards (total, draft, sent, accepted)
- Quick actions (view, edit, delete, duplicate)
- Navigation to full-page details view

**DevisCreatePage** - Create new devis:
- DevisForm integration
- Redux state management
- Navigation after successful creation

**DevisEditPage** - Edit existing devis:
- DevisForm with pre-filled data
- Redux state management
- Navigation after successful update

### DevisDetailsPage - Full-Page View (NEW)

**Replaced drawer-based UX with dedicated page for better flexibility.**

**Details Tab:**
- Client information card (ClientReference: Company or Contact)
- Quote information card (dates nested in `QuoteDates`)
- Execution details card (ExecutionDetails with planned dates)
- Work location card (WorkLocation with full address)
- Line items table (9 columns with type-safe rendering)
- Totals card (QuoteTotals: subtotal, discount, tax, total)
- Payment terms card (PaymentTerms with deposit info)
- Internal notes card

**History Tab:**
- Timeline component with sorted history entries
- Color-coded action icons (8 action types)
- Relative timestamps using dayjs ("2 hours ago")
- User attribution and detailed action info

**Features:**
- Header with devis number and status tag
- Action buttons: Back, Edit, Duplicate, Delete (with confirmation)
- Responsive layout optimized for full-screen viewing
- All utility functions integrated inline (formatMoney, status helpers, action helpers)
- Type-safe with proper nested object structures

### Navigation Flow

```text
DevisListComponent → (View) → DevisDetailsPage
                  → (Edit) → DevisEditPage → (Save) → DevisListComponent
                  → (Create) → DevisCreatePage → (Save) → DevisListComponent

DevisDetailsPage → (Edit) → DevisEditPage
                → (Back) → DevisListComponent
                → (Duplicate) → Creates copy, returns to list
                → (Delete) → Confirms, returns to list
```

### Redux Integration

**State Management:**
- **Slice**: `@redux/features/quote/quote.slice.ts`
- **Types**: `@redux/features/quote/quote.types.ts`
- **Enums**: `@redux/features/quote/quote.enums.ts`
- **API**: `@services/api/quoteApi.ts`

**Available Actions:**
- `fetchQuotes` - Load list with filters
- `fetchQuoteById` - Load single quote
- `createQuote` - Create new quote
- `updateQuote` - Update existing quote
- `deleteQuote` - Delete quote
- `duplicateQuote` - Duplicate existing quote
- `updateQuoteStatus` - Change status
- `sendQuoteEmail` - Send via email
- `generateQuotePDF` - Generate PDF

### Enums & Helper Functions ✨

**Centralized constants and helpers for type-safe, consistent UI rendering:**

**File**: `@redux/features/quote/quote.enums.ts`

**Available Constants:**

```typescript
// Quote Status Constants
QuoteStatus.DRAFT      // 'draft'
QuoteStatus.SENT       // 'sent'
QuoteStatus.PENDING    // 'pending'
QuoteStatus.ACCEPTED   // 'accepted'
QuoteStatus.REJECTED   // 'rejected'
QuoteStatus.EXPIRED    // 'expired'
QuoteStatus.CANCELLED  // 'cancelled'

// Line Type Constants
LineType.PRODUCT   // 'product'
LineType.SERVICE   // 'service'
LineType.TEXT      // 'text'
LineType.SUBTOTAL  // 'subtotal'
LineType.SECTION   // 'section'

// History Action Constants
HistoryAction.CREATION       // 'creation'
HistoryAction.MODIFICATION   // 'modification'
HistoryAction.EMAIL_SENT     // 'emailSent'
HistoryAction.STATUS_CHANGE  // 'statusChange'
HistoryAction.ACCEPTANCE     // 'acceptance'
HistoryAction.REJECTION      // 'rejection'
HistoryAction.DUPLICATION    // 'duplication'
HistoryAction.CANCELLATION   // 'cancellation'
```

**Helper Functions:**

```typescript
// Status Helpers
getQuoteStatusLabel(status)       // 'Brouillon', 'Envoyé', etc.
getQuoteStatusColor(status)       // 'default', 'processing', 'success', etc.
getQuoteStatusDescription(status) // Full description text

// Line Type Helpers
getLineTypeLabel(type)   // 'Produit', 'Service', etc.
getLineTypeColor(type)   // 'blue', 'green', etc.

// History Action Helpers
getHistoryActionLabel(action)  // 'Création', 'Modification', etc.
getHistoryActionIcon(action)   // 'FileTextOutlined', 'EditOutlined', etc.
getHistoryActionColor(action)  // '#1890ff', '#faad14', etc.

// Validation Helpers
isValidQuoteStatus(status)    // Type guard
isValidLineType(type)         // Type guard
isValidHistoryAction(action)  // Type guard

// Status Transition Helpers
canTransitionTo(currentStatus, newStatus)  // Check if transition allowed
getAvailableTransitions(currentStatus)     // Get valid next statuses
ALLOWED_STATUS_TRANSITIONS                 // Full transition map
```

**Usage in Components:**

```typescript
import { 
  QuoteStatus,
  getQuoteStatusLabel,
  getQuoteStatusColor 
} from '@redux/features/quote'

// Render status tag
<Tag color={getQuoteStatusColor(quote.status)}>
  {getQuoteStatusLabel(quote.status)}
</Tag>

// Check valid transitions
const canSend = canTransitionTo(quote.status, QuoteStatus.SENT)

// Backend communication
await updateQuoteStatus(id, QuoteStatus.ACCEPTED)
```

**Benefits:**
- ✅ Single source of truth for labels, colors, and icons
- ✅ Type-safe constants for backend communication
- ✅ Consistent UI rendering across all components
- ✅ Easy to update labels/colors in one place
- ✅ Built-in validation and business logic
- ✅ Status transition rules enforcement
- ✅ Ready for i18n integration

**Documentation**: See `src/redux/features/quote/ENUMS_USAGE.md` for complete examples

### Naming Standards & Code Quality ✨

**Completed Clean-up (November 2025):**

All quote-related code has been standardized with consistent English naming and camelCase properties:

**Type Names:**
- ✅ `Devis` → `Quote`
- ✅ `DevisLigne` → `QuoteLine`
- ✅ `DevisStatut` → `QuoteStatus`
- ✅ `DevisHistoryEntry` → `QuoteHistoryEntry`

**Property Naming (snake_case → camelCase):**
- ✅ `numero` → `number`
- ✅ `objet` → `subject`
- ✅ `statut` → `status`
- ✅ `lignes` → `lines`
- ✅ `historique` → `history`
- ✅ `client_id` → `clientId`
- ✅ `projet_id` → `projectId`
- ✅ `work_location` → `workLocation`
- ✅ `payment_terms` → `paymentTerms`
- ✅ `notes_internes` → `internalNotes`
- ✅ `type_ligne` → `lineType`
- ✅ `unit_price` → `unitPrice`
- ✅ And 25+ more properties

**Status Values (French → English):**
- ✅ `brouillon` → `draft`
- ✅ `envoye` → `sent`
- ✅ `en_attente` → `pending`
- ✅ `accepte` → `accepted`
- ✅ `refuse` → `rejected`
- ✅ `expire` → `expired`
- ✅ `annule` → `cancelled`

**Line Types (French → English):**
- ✅ `produit` → `product`
- ✅ `service` → `service`
- ✅ `texte` → `text`

**Benefits:**
- ✅ Consistent English naming throughout codebase
- ✅ JavaScript/TypeScript standard camelCase
- ✅ Easier for international team collaboration
- ✅ Better alignment with backend API conventions
- ✅ Improved code maintainability

### Type Architecture

**Nested object structures from `quote.types.ts`:**
- `Quote.dates`: QuoteDates (created, validity, accepted, rejected, etc.)
- `Quote.totals`: QuoteTotals (subtotal, discount, tax, total)
- `Quote.paymentTerms`: PaymentTerms (conditions, deposit, methods)
- `Quote.workLocation`: WorkLocation (address, city, postalCode, coordinates)
- `Quote.execution`: ExecutionDetails (delayDays, start/end dates, estimatedHours)
- `Quote.client`: ClientReference (company or contact)
- `QuoteLine.amounts`: LineAmounts (unitPrice, discount, subtotal, tax, total)

**All monetary values use `Money` type**: `{ amount: number, currency: string }`

### Usage Examples

**Importing Components:**

```typescript
import { QuoteForm, QuoteHistoryDrawer } from '@pages/quotes/components'
import { 
  QuoteListPage, 
  QuoteCreatePage, 
  QuoteEditPage, 
  QuoteDetailsPage 
} from '@pages/quotes'
```

**Using QuoteForm:**

```typescript
<QuoteForm
  quote={existingQuote} // Optional for edit mode
  onSave={handleSave}
  onCancel={handleCancel}
  loading={isSaving}
/>
```

**Navigation to Details:**

```typescript
// From list component
const handleView = (quote: Quote) => {
  navigate(`/quotes/${quote.id}`)
}

// Route configuration
{ path: '/quotes/:id', element: <QuoteDetailsPage /> }
```

### Future Enhancements

**Planned hooks/ folder:**
- `useDevisCalculations` - Extract calculation logic
- `useDevisValidation` - Form validation hooks
- `useDevisFilters` - Filter state management
- `useDevisFormatters` - Centralized formatting

**Planned utils/ folder:**
- `devisCalculations.ts` - Pure calculation functions
- `devisFormatters.ts` - Formatting utilities (formatMoney, status labels)
- `devisPdfGenerator.ts` - PDF export functionality
- `devisValidators.ts` - Validation rules
- `historyHelpers.ts` - History action helpers

## Shared Reusable Components

### ResizableTableTitle

**Location**: `@shared/@spk-reusable-components/general-reusable/reusable-table-components`

**Purpose**: Enables column resizing in Ant Design tables

**Features:**
- Wraps table header cells with react-resizable
- Provides visual drag handle for width adjustment
- Seamless integration with Ant Design Table columns
- Used in DevisListComponent for user-customizable column widths

**Usage:**
```typescript
import { ResizableTableTitle } from '@shared/@spk-reusable-components/general-reusable/reusable-table-components'

const columns = [
  {
    title: 'Column Name',
    dataIndex: 'field',
    width: 150,
    onHeaderCell: (column) => ({
      width: column.width,
      onResize: handleResize(column.dataIndex),
    }),
  },
]

<Table
  components={{
    header: {
      cell: ResizableTableTitle,
    },
  }}
  columns={columns}
/>
```

## Technical Stack Summary

### Frontend Framework
- **React 19.1.0** - Hooks, Context API, lazy loading, Suspense
- **TypeScript 5.8.3** - Strict type checking, comprehensive interfaces
- **Vite** - Fast build tool and dev server

### UI Library
- **Ant Design 5.28.0** - Complete UI component library
  - Table, Form, Card, Tabs, Descriptions, Timeline
  - Modal, Drawer, Popconfirm, message notifications
  - Consistent theming and responsive design

### State Management
- **Redux Toolkit 2.8.2** - State management with:
  - Async thunks for API calls
  - Normalized state structure
  - TypeScript integration
  - DevTools support

### Routing & Navigation
- **react-router-dom** - Client-side routing
  - Nested routes
  - Lazy loading with Suspense
  - URL parameters
  - Navigation hooks (useNavigate, useParams)

### Form Handling
- **Ant Design Forms** - Form management with:
  - Nested field paths support
  - Built-in validation
  - Automatic value collection
  - TypeScript-friendly API

### Drag & Drop
- **@dnd-kit v6.3.1** - Accessible drag-and-drop
  - SortableContext for list reordering
  - Touch support
  - Keyboard navigation

### Additional Libraries
- **react-resizable** - Column resizing in tables
- **dayjs** - Date formatting and manipulation
  - relativeTime plugin ("2 hours ago")
  - French locale support
  - Lightweight alternative to moment.js

## File Naming Conventions

### Current Standard (Recommended)
- **Slices**: `*.slice.ts` (e.g., `product.slice.ts`, `quote.slice.ts`, `settings.slice.ts`)
- **Types**: `*.types.ts` (e.g., `product.types.ts`, `quote.types.ts`, `shared.types.ts`)
- **API**: `*Api.ts` (e.g., `productApi.ts`, `quoteApi.ts`, `settingsApi.ts`)
- **Components**: PascalCase (e.g., `DevisForm.tsx`, `ProductForm.tsx`)

### Benefits of `.slice.ts` / `.types.ts` Pattern
- ✅ Clear distinction between slices and types
- ✅ Easy to filter in IDE (search `*.slice.ts`)
- ✅ Consistent with industry conventions
- ✅ Groups related files alphabetically
- ✅ Prevents naming conflicts

### Migration Plan
```text
Current               →  New Standard
────────────────────────────────────────
ClientSlice.ts        →  client.slice.ts
clientTypes.ts        →  client.types.ts
productSlice.ts       →  product.slice.ts
productTypes.ts       →  product.types.ts
QuoteSlice.ts         →  quote.slice.ts
QuoteTypes.ts         →  quote.types.ts
settingsSlice.ts      →  settings.slice.ts
settingsTypes.ts      →  settings.types.ts
cartSlice.ts          →  cart.slice.ts
sharedTypes.ts        →  shared.types.ts
```

## Working with Ant Design Forms

### Nested Object Support

Ant Design Form component fully supports nested object structures using array notation for field names. This allows for well-organized data models while maintaining clean form code.

#### Basic Syntax

**Flat Structure (Old Way):**
```typescript
interface FlatSettings {
  nom_entreprise: string
  adresse_ligne1: string
  ice: string
}

<Form.Item name="nom_entreprise" label="Company Name">
  <Input />
</Form.Item>
```

**Nested Structure (Recommended):**
```typescript
interface StructuredSettings {
  info: {
    nom_entreprise: string
  }
  address: {
    ligne1: string
  }
  legal: {
    ice: string
  }
}

<Form.Item name={['info', 'nom_entreprise']} label="Company Name">
  <Input />
</Form.Item>

<Form.Item name={['address', 'ligne1']} label="Address">
  <Input />
</Form.Item>
```

#### Form Operations

**Setting Values:**
```typescript
// Set initial values
<Form initialValues={settings}>

// Set field value programmatically
form.setFieldValue(['info', 'nom_entreprise'], 'New Company Name')
form.setFieldValue(['address', 'ville'], 'Casablanca')

// Set multiple values
form.setFieldsValue({
  info: { nom_entreprise: 'Company' },
  address: { ville: 'Casablanca' }
})
```

**Getting Values:**
```typescript
// Get single field value
const companyName = form.getFieldValue(['info', 'nom_entreprise'])

// Get all values (automatically nested)
const allValues = form.getFieldsValue()
// Returns: { info: {...}, address: {...}, legal: {...} }
```

**Form Submission:**
```typescript
const handleSubmit = (values: CompanySettings) => {
  // values is already structured correctly
  dispatch(updateSettings(values))
}

<Form onFinish={handleSubmit}>
```

#### Validation with Nested Paths

```typescript
<Form.Item
  name={['info', 'nom_entreprise']}
  label="Company Name"
  rules={[
    { required: true, message: 'Company name is required' },
    { min: 3, message: 'Must be at least 3 characters' }
  ]}
>
  <Input />
</Form.Item>

<Form.Item
  name={['contact', 'email']}
  label="Email"
  rules={[
    { required: true, message: 'Email is required' },
    { type: 'email', message: 'Please enter a valid email' }
  ]}
>
  <Input />
</Form.Item>
```

#### Dynamic Fields with Nested Paths

```typescript
<Form.List name={['documents', 'lignes']}>
  {(fields, { add, remove }) => (
    <>
      {fields.map(field => (
        <Space key={field.key}>
          <Form.Item
            name={[field.name, 'designation']}
            rules={[{ required: true }]}
          >
            <Input placeholder="Item name" />
          </Form.Item>
          
          <Form.Item name={[field.name, 'quantite']}>
            <InputNumber />
          </Form.Item>
          
          <Button onClick={() => remove(field.name)}>Remove</Button>
        </Space>
      ))}
      
      <Button onClick={() => add()}>Add Item</Button>
    </>
  )}
</Form.List>
```

### Benefits of Nested Forms

1. **Better Organization**
   - Clear sections instead of 50+ flat fields
   - Logical grouping: `info`, `contact`, `address`, `legal`, `banking`

2. **Easy to Extend**
   - Add fields without cluttering main interface
   - New fields naturally grouped with related data

3. **Type Safety**
   - TypeScript autocomplete for nested paths
   - Compile-time errors for invalid field access

4. **Reusable Types**
   - Share types like `Address` across multiple interfaces
   - Consistent data structures throughout app

### Common Patterns

**Conditional Rendering:**
```typescript
const showAdvanced = form.getFieldValue(['display', 'show_advanced'])

{showAdvanced && (
  <Form.Item name={['info', 'siret']} label="SIRET">
    <Input />
  </Form.Item>
)}
```

**Dependent Fields:**
```typescript
const country = form.getFieldValue(['address', 'pays'])

<Form.Item name={['address', 'pays']} label="Country">
  <Select onChange={() => form.setFieldValue(['address', 'ville'], '')} />
</Form.Item>

{country === 'Maroc' && (
  <Form.Item name={['legal', 'ice']} label="ICE (Morocco)">
    <Input />
  </Form.Item>
)}
```

### Troubleshooting

**Form not populating?**
```typescript
// Ensure initialValues matches nested structure
<Form initialValues={settings}>

// Or set values after load
useEffect(() => {
  if (settings) {
    form.setFieldsValue(settings)
  }
}, [settings])
```

**Validation not working?**
```typescript
// ✅ Use array for name
<Form.Item name={['info', 'email']} rules={[{ required: true }]}>

// ❌ Don't use dot notation
<Form.Item name="info.email" rules={[{ required: true }]}>
```

**Can't access field value?**
```typescript
// ✅ Use array path
form.getFieldValue(['info', 'nom_entreprise'])

// ❌ Don't use dot notation
form.getFieldValue('info.nom_entreprise')
```

### Theme Integration

The application uses a dynamic theming system that connects `InitialState` with Ant Design's ConfigProvider. Theme properties (colors, dark mode, RTL, backgrounds, borders) are automatically synced from global state to Ant Design components.

**See**: `src/shared/layouts-components/services/STATE_INTEGRATION_GUIDE.md` for complete theme integration details including:
- State property mappings (colorPrimaryRgb, dataThemeMode, dir, bodyBg, etc.)
- How each property affects components
- Example state changes and their effects
- Best practices for theme customization
- Testing integration checklist

## Clean Architecture Pattern - Feature Modules ✨

### Pattern Overview

A consistent, scalable architecture for all feature modules with clear separation of concerns:

```
pages/{feature}/
├── {Feature}ListPage.tsx       # Main list/table view
├── components/                 # Feature-specific components
│   ├── {Feature}Modal.tsx
│   ├── {Feature}Form.tsx
│   └── index.ts               # Barrel export
├── utils/                      # Pure utility functions
│   ├── formatters.ts          # Display formatting (dates, prices, labels, colors)
│   ├── validators.ts          # Business rules validation
│   ├── calculations.ts        # Computation logic (totals, stats, filters)
│   └── index.ts               # Barrel export
├── hooks/                      # Custom React hooks
│   ├── use{Feature}Actions.ts    # CRUD operations (create, update, delete)
│   ├── use{Feature}Filters.ts    # Filter/sort state management
│   ├── use{Feature}Stats.ts      # Memoized statistics/metrics
│   └── index.ts                  # Barrel export
└── index.ts                    # Module barrel export
```

### Implemented Modules

**✅ Quotes Module** (November 2025)
- 23 utility functions (formatters, calculations, validators)
- 3 custom hooks (useQuoteActions, useQuoteCalculations, useQuoteFilters)
- QuoteForm with drag-and-drop line items
- QuoteListPage with advanced filtering
- QuoteDetailsPage with tabs and history
- **Build**: ✅ 0 errors

**✅ Products Module** (November 2025)
- 20 utility functions across 3 files
- 3 custom hooks for actions, filters, stats
- ProductForm with multi-step wizard
- ProductListPage refactored to use hooks
- **Build**: ✅ 0 errors

**✅ Clients Module** (November 2025)
- 18 utility functions (formatters, validators, calculations)
- 3 custom hooks (useClientActions, useClientFilters, useClientStats)
- ClientModal with wizard steps
- ClientListPage refactored to use utilities/hooks
- Removed duplicate CRM components
- **Build**: ✅ 0 errors

**✅ Projects Module** (November 2025)
- 10 utility functions (formatters, validators)
- 2 custom hooks (useProjectActions, useProjectStats)
- ProjectModal with Drawer UI and enhanced inputs
- ProjectsPage with statistics cards and filters
- Clean architecture with local state management
- **Build**: ✅ 0 errors

**✅ Settings Module** (November 2025)
- 12 utility functions (formatters, validators)
- 2 custom hooks (useSettingsActions, useSettingsForm)
- SettingsForm refactored to use hooks
- Clean organization with components/ folder
- **Build**: ✅ 0 errors

### Benefits

**Code Quality:**
- ✅ Single Responsibility Principle (utilities, hooks, components)
- ✅ DRY - Reusable functions across module
- ✅ Testable - Pure functions and isolated hooks
- ✅ Type-safe - Full TypeScript coverage

**Developer Experience:**
- ✅ Easy to locate code (formatters in formatters.ts)
- ✅ Consistent patterns across all modules
- ✅ Clean imports with barrel exports
- ✅ IDE autocomplete support

**Maintainability:**
- ✅ Logic extracted from components (easier to modify)
- ✅ Changes isolated to specific files
- ✅ Clear dependencies (utils → hooks → components)
- ✅ Scalable - add new modules following same pattern

### Pattern Details

**utils/formatters.ts** - Display formatting:
```typescript
// Date/time formatting
formatDate(date: string): string
formatDateTime(date: string): string

// Currency formatting  
formatPrice(amount: number, currency?: string): string
formatMoney(money: Money): string

// Status/type labels and colors
get{Entity}StatusLabel(status: Status): string
get{Entity}StatusColor(status: Status): string
get{Entity}TypeLabel(type: Type): string
get{Entity}TypeColor(type: Type): string

// Other formatting
getInitials(name: string): string
formatPhone(phone: string): string
formatAddress(address: Address): string
```

**utils/validators.ts** - Business rules:
```typescript
// Field validation
isValidEmail(email: string): boolean
isValidPhone(phone: string): boolean
isValid{Field}(value: any): boolean

// Entity validation
validate{Entity}Data(data: Entity): ValidationResult
isComplete{Entity}(entity: Entity): boolean

// Business rules
canDelete{Entity}(entity: Entity): boolean
canEdit{Entity}(entity: Entity): boolean
has{Condition}(entity: Entity): boolean
```

**utils/calculations.ts** - Computation logic:
```typescript
// Aggregations
calculate{Entity}Total(items: Entity[]): number
calculate{Metric}(entities: Entity[]): number

// Grouping/filtering
calculate{Entity}By{Criteria}(entities: Entity[]): Record<string, number>
get{Entities}NeedingAction(entities: Entity[]): Entity[]

// Value calculations
calculatePriceTTC(priceHT: number, tva: number): number
calculateDiscount(amount: number, discount: Discount): number
calculateTax(amount: number, rate: TaxRate): number
```

**hooks/use{Feature}Actions.ts** - CRUD operations:
```typescript
export function use{Feature}Actions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleCreate = async (payload: CreateInput) => { /* ... */ }
  const handleUpdate = async (id: number, payload: UpdateInput) => { /* ... */ }
  const handleDelete = async (id: number) => { /* ... */ }
  const handleView = (id: number) => { navigate(`/path/${id}`) }

  return { handleCreate, handleUpdate, handleDelete, handleView }
}
```

**hooks/use{Feature}Filters.ts** - Filter state:
```typescript
export function use{Feature}Filters(items: Entity[], initial?: Filters) {
  const [filters, setFilters] = useState(initial)
  const [sortKey, setSortKey] = useState('recent')

  const updateFilter = (key, value) => { /* ... */ }
  const clearFilters = () => { /* ... */ }
  const sortedAndFiltered{Entities} = useMemo(() => { /* ... */ }, [items, filters, sortKey])

  return {
    filters, sortKey, setSortKey,
    updateFilter, clearFilters,
    sortedAndFiltered{Entities}
  }
}
```

**hooks/use{Feature}Stats.ts** - Memoized metrics:
```typescript
export function use{Feature}Stats(entities: Entity[]) {
  const stats = useMemo(() => {
    const total = entities.length
    const byType = calculate{Entity}ByType(entities)
    const recentCount = calculate{Recent}(entities)
    
    return { total, byType, recentCount, /* ... */ }
  }, [entities])

  return stats
}
```

### Migration Guide

**Step 1: Create Utils** (Pure functions, no React)
```typescript
// utils/formatters.ts
export function formatDate(date: string): string { /* ... */ }

// utils/validators.ts  
export function isValidEmail(email: string): boolean { /* ... */ }

// utils/calculations.ts
export function calculateTotal(items: Item[]): number { /* ... */ }

// utils/index.ts
export * from './formatters'
export * from './validators'
export * from './calculations'
```

**Step 2: Create Hooks** (React hooks using utils)
```typescript
// hooks/use{Feature}Actions.ts
import { create{Entity}, update{Entity} } from '@redux/features/{feature}'

// hooks/use{Feature}Filters.ts
import { useState, useMemo } from 'react'

// hooks/index.ts
export * from './use{Feature}Actions'
export * from './use{Feature}Filters'
```

**Step 3: Organize Components**
```typescript
// Move feature-specific components to components/ folder
// Create barrel export: components/index.ts
```

**Step 4: Refactor List/Form Components**
```typescript
// Replace inline logic with hooks/utils
import { formatDate, isValidEmail } from './utils'
import { use{Feature}Actions, use{Feature}Filters } from './hooks'

const { handleCreate, handleUpdate } = use{Feature}Actions()
const { sortedAndFiltered{Entities} } = use{Feature}Filters(data)
```

**Step 5: Create Module Barrel Export**
```typescript
// index.ts
export { default as {Feature}ListPage } from './{Feature}ListPage'
export * from './components'
export * from './utils'
export * from './hooks'
```

### Next Modules to Refactor

**Pending:**
- ⏳ Invoices module (follow same pattern)
- ⏳ Suppliers module (follow same pattern)
- ⏳ Finance module (basic structure, needs refactoring)

**Note**: Each module refactoring takes ~30-45 minutes following this established pattern.

### Module Status Summary

**Fully Refactored (Clean Architecture Pattern):**
- ✅ Quotes Module - 23 utilities, 3 hooks, fully refactored
- ✅ Products Module - 20 utilities, 3 hooks, fully refactored
- ✅ Clients Module - 18 utilities, 3 hooks, fully refactored
- ✅ Projects Module - 10 utilities, 2 hooks, fully refactored
- ✅ Settings Module - 12 utilities, 2 hooks, fully refactored

**Basic Structure (Ready for Refactoring):**
- 📦 Finance Module - Basic page created, needs utils/hooks/components
- 📦 Invoices Module - Basic page exists, needs refactoring
- 📦 Suppliers Module - Basic page exists, needs refactoring

**Cleanup Complete:**
- ✅ All legacy components removed from `src/components/pages/`
- ✅ All modules now properly located in `src/pages/`
- ✅ No duplicate components remaining
- ✅ Consistent naming convention across all modules

## Next Steps

### Completed ✅

1. ✅ Devis UI components completed with full-page details view
2. ✅ Organized folder structure with barrel exports
3. ✅ Renamed slice files to follow `*.slice.ts` / `*.types.ts` convention
4. ✅ Updated all imports after renaming (30+ files)
5. ✅ Consolidated documentation into single ARCHITECTURE.md
6. ✅ Quotes module: Created utils/ and hooks/, refactored components (23 functions, 3 hooks)
7. ✅ Products module: Applied same pattern (20 functions, 3 hooks)
8. ✅ Clients module: Applied same pattern (18 functions, 3 hooks)
9. ✅ Removed duplicate CRM components from components/pages/core/crm/
10. ✅ Updated ARCHITECTURE.md with Clean Architecture Pattern section
11. ✅ Cleaned up components/pages/ folder - moved Finance to pages/finance/
12. ✅ Removed all duplicate/legacy components (settings, core, dashboard, error from components/pages/)
13. ✅ Settings module: Applied clean pattern (12 utilities, 2 hooks)
14. ✅ Projects module: Applied clean pattern (10 utilities, 2 hooks)
### Build Status ✅

**Final Verification** (November 2025):
- ✅ All 5 modules (Quotes, Products, Clients, Projects, Settings) refactored
- ✅ Build successful: `✓ built in 7.03s`
- ✅ 0 TypeScript errors
- ✅ 0 import errors
- ✅ Old CRM folder removed completely
- ✅ components/pages/ folder cleaned up
- ✅ components/pages/ folder cleaned up

### Immediate Priorities

1. **Testing Phase** ✅
   - ✅ Verify all client functionality works (list, create, edit)
   - ✅ Test filter/sort using new hooks
   - ✅ Validate form submission
   - ✅ Confirm navigation flow
   - ✅ Verify all project functionality works (list, create, edit)
   - ✅ Test statistics cards and filters
   - ✅ Validate ProjectModal Drawer UI
   - ✅ Confirm local state management for client search

2. **Testing Phase**
   - Test all devis functionality (list, create, edit, details)
   - Verify column resizing works in DevisListComponent
   - Test history timeline rendering and formatting
   - Validate form submission and data persistence
   - Check navigation flow between pages

3. **Documentation Maintenance**
   - Keep ARCHITECTURE.md as single source of truth
   - Document any new components in appropriate sections
   - Update Redux Slices section when adding new slices
   - Add usage examples for complex patterns

### Future Enhancements

1. **Code Organization** ✅ **COMPLETED**
   - ✅ Extract utility functions to quotes/utils/ folder (`formatMoney`, `calculateQuoteTotals`, validators)
   - ✅ Create custom hooks in quotes/hooks/ folder (`useQuoteActions`, `useQuoteCalculations`, `useQuoteFilters`)
   - ✅ Create shared constants file for status mappings (quote.enums.ts with 30+ helpers)
   - ✅ Centralize date formatting utilities (formatters.ts)
   - ✅ Refactor all components to use utilities and hooks

2. **Module Development**
   - Create Invoice module following quotes structure
   - Implement similar patterns for other finance modules
   - Extract more shared types (ContactInfo, DocumentConfig, etc.)

3. **Performance Optimization**
   - Implement React.memo for expensive components
   - Add useMemo/useCallback for computed values (✅ useQuoteCalculations uses useMemo)
   - Consider virtualization for long tables
   - Lazy load heavy components

4. **Developer Experience**
   - Add ESLint rules for import ordering
   - Create component templates with generate-react-cli
   - Add pre-commit hooks for type checking
   - Document common patterns and anti-patterns

5. **Feature Development**
   - Implement bulk operations in QuoteListComponent
---

**Last Updated**: November 30, 2025 - Projects module refactoring complete:

- Projects module: 10 utility functions (formatters, validators) + 2 hooks (useProjectActions, useProjectStats)
- ProjectModal enhanced with Drawer UI, local client state management, RangePicker, icons
- ProjectsPage with statistics cards, advanced filters, and clean hook integration
- All 5 core modules now follow clean architecture pattern (Quotes, Products, Clients, Projects, Settings)
- Build successful with 0 errors

Previous: November 2025 - Complete code organization implementation for Quotes/Products/Clients/Settings modules
- All inline logic extracted to reusable, testable modules
- Build successful with 0 errors

Previous: January 2025 - Major refactoring: Redux file naming convention (`*.slice.ts` / `*.types.ts`), documentation consolidation into single ARCHITECTURE.md, DevisDetailsPage full implementation with Details/History tabs

---

## 🔧 Troubleshooting

### Quote Module Issues

#### Quote Totals Show Zero or Incorrect Values

**Problem**: Quote totals (HT, tax, TTC) are not calculating correctly.

**Solution**:
1. **Never send `totals` in create/update requests** - Backend calculates automatically
2. Check company settings have `defaultVat` > 0 (e.g., 20 for 20% VAT)
3. Ensure line items are `PRODUCT` or `SERVICE` type (not `TEXT` or `SECTION`)
4. Verify each line has valid `quantity` and `unitPrice`
5. Backend recalculates totals on every update - frontend displays backend values

**Backend Formula**:
```
lineTotal = (quantity × unitPrice) - discount  // HT only, per line
totalHt = sum of all lineTotal values
taxTotal = totalHt × (defaultVat / 100)
totalTtc = totalHt + taxTotal
```

#### Status Actions Not Appearing

**Problem**: Expected action buttons not showing in quote actions.

**Solution**:
1. Verify quote status is UPPERCASE (e.g., `DRAFT` not `draft`)
2. Check status is valid: DRAFT, SENT, PENDING, ACCEPTED, REJECTED, CANCELLED, EXPIRED, INVOICED, ARCHIVED
3. Use `canTransitionTo(currentStatus, newStatus)` to validate transitions
4. See [QUOTE_STATUS_WORKFLOW.md](../QUOTE_STATUS_WORKFLOW.md) for complete status rules

#### Drag and Drop Not Working

**Problem**: Unable to reorder quote line items.

**Solution**:
1. Ensure each line has unique `id` field
2. Check browser console for @dnd-kit errors
3. Verify lines array is not empty
4. Make sure component is not in read-only mode
5. Check `DndContext` wrapper is present

#### PDF Generation Fails

**Problem**: "Generate PDF" button doesn't work or returns error.

**Solution**:
1. Verify backend is running and accessible
2. Check quote has all required fields (client, lines, totals)
3. Ensure PDF template is configured in backend
4. Check backend logs for template rendering errors
5. Presigned URLs expire after 7 days - regenerate if needed

### General Frontend Issues

#### API Connection Failed

**Problem**: "Network Error" or 500 responses.

**Solution**:
1. Verify backend is running: `http://localhost:8080/actuator/health`
2. Check `VITE_API_URL` in `.env` file
3. Ensure CORS is configured in backend
4. Check browser console for specific error messages
5. Verify network connectivity

#### State Not Updating

**Problem**: UI doesn't reflect changes after API calls.

**Solution**:
1. Check Redux DevTools for action dispatch
2. Verify async thunks are handling success/error cases
3. Ensure component is using correct selector
4. Check for race conditions in parallel requests
5. Verify Redux store is properly configured

---

**Last Updated**: December 4, 2025
