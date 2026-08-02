import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider, createTheme, CssBaseline, Container } from '@mui/material'
import {
  ModelKitProvider, UiModel, GridBase, ModelPage, registerFieldType,
} from '../src/index.js'

// ─── 1. A model ───────────────────────────────────────────────────────────────
// One config = the grid, the form, the validation, the save payload.
const ProductsModel = new UiModel({
  api: 'products',
  title: 'Product',
  subtitle: 'Everything the catalogue sells',
  customFilters: [{ type: 'search', field: 'search', placeholder: 'Search products…' }],
  sectionSpan: { Basics: 8, Pricing: 4 },
  columns: [
    { field: 'id', headerName: 'ID', width: 70, hideInForm: true },
    { field: 'name', headerName: 'Name', flex: 1, required: true, minLength: 2, section: 'Basics' },
    { field: 'sku', headerName: 'SKU', width: 130, required: true, section: 'Basics' },
    {
      field: 'description', headerName: 'Description', type: 'textarea', rows: 4,
      formXs: 12, formSm: 12, hideInGrid: true, section: 'Basics',
    },
    {
      field: 'status', headerName: 'Status', type: 'select', width: 120, section: 'Basics',
      options: [{ value: 'draft', label: 'Draft' }, { value: 'live', label: 'Live' }],
    },
    { field: 'price', headerName: 'Price', type: 'number', width: 110, required: true, min: 0, section: 'Pricing' },
    { field: 'inStock', headerName: 'In stock', type: 'boolean', width: 110, section: 'Pricing' },
    // An app-specific type registered below — the framework knows nothing about it.
    { field: 'tags', headerName: 'Tags', type: 'chips', hideInGrid: true, formXs: 12, formSm: 12, section: 'Basics' },
  ],
})

// ─── 2. An app-specific field type ────────────────────────────────────────────
// registerFieldType is how a type that only your app needs gets into the form
// without the package having to know it exists.
registerFieldType('chips', {
  arrayValue: true,
  component: ({ value, onChange, col, label, disabled }) => (
    <label style={{ display: 'block', font: '12px system-ui', color: '#666' }}>
      {label}
      <input
        style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
        disabled={disabled}
        value={(value ?? []).join(', ')}
        onChange={(e) => onChange(col.field, e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
      />
    </label>
  ),
})

// ─── 3. A fake backend ────────────────────────────────────────────────────────
// Stands in for a real axios client so the example runs with no server. In a
// real app you would pass `client={createApiClient({ baseURL: '/api/admin' })}`
// and `connections={{ products: '/products' }}` instead of a custom `crud`.
const db = [
  { id: 1, name: 'Dog Collar', sku: 'DC-01', price: 499, status: 'live', inStock: true, tags: ['pet'], description: 'Adjustable.', createdAt: '2026-01-04T10:00:00Z', updatedAt: '2026-02-01T09:00:00Z' },
  { id: 2, name: 'Cat Tree', sku: 'CT-09', price: 3299, status: 'draft', inStock: false, tags: ['pet', 'furniture'], description: 'Three levels.', createdAt: '2026-01-11T10:00:00Z', updatedAt: '2026-01-11T10:00:00Z' },
]
const wait = (v) => new Promise((res) => setTimeout(() => res(v), 250))
const crud = {
  list: (_r, { page = 1, limit = 50, search = '' } = {}) => {
    const rows = db.filter((p) => p.name.toLowerCase().includes(String(search).toLowerCase()))
    return wait({ data: rows.slice((page - 1) * limit, page * limit), pagination: { total: rows.length } })
  },
  load: (_r, id) => wait({ data: db.find((p) => String(p.id) === String(id)) ?? {} }),
  save: (_r, { id, ...data }) => {
    if (id != null) Object.assign(db.find((p) => String(p.id) === String(id)), data, { updatedAt: new Date().toISOString() })
    else db.push({ id: Math.max(0, ...db.map((p) => p.id)) + 1, ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    return wait({ success: true })
  },
  deleteOne: (_r, id) => { db.splice(db.findIndex((p) => String(p.id) === String(id)), 1); return wait({ success: true }) },
}

// ─── 4. Mount ─────────────────────────────────────────────────────────────────
const qc = new QueryClient()
const theme = createTheme()

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={qc}>
        <ModelKitProvider crud={crud}>
          <BrowserRouter>
            <Container sx={{ py: 4 }} maxWidth="lg">
              <Routes>
                <Route path="/" element={<Navigate to="/products" replace />} />
                {/* GridBase navigates to /{api}/{id} and /{api}/new — ModelPage
                    serves both from the same route. */}
                <Route path="/products" element={<GridBase model={ProductsModel} />} />
                <Route path="/products/:id" element={<ModelPage model={ProductsModel} />} />
              </Routes>
            </Container>
          </BrowserRouter>
        </ModelKitProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
