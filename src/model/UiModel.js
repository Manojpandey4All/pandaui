import * as yup from 'yup'
import { dateTime } from '../utils/format.js'
import { isArrayFieldType, isValidatedFieldType, isSerializedFieldType } from '../fields/registry.js'

// ─── UiModel ──────────────────────────────────────────────────────────────────
// One config drives the DataGrid, the form dialog, Yup validation, and Formik
// state. Pages become trivial:   <GridBase model={UsersModel} />
//
// ─── Column def extras (on top of MUI DataGrid ColDef) ────────────────────────
//   type?          'string'(default)|'email'|'number'|'boolean'|'date'|'datetime'|
//                  'time'|'select'|'textarea'|'lookup'|'multilookup'|'image'|
//                  'gallery'|'collection'|'imageUpload'|'preview'|
//                  any type added with registerFieldType()
//   readOnly?      boolean        shown in form but disabled
//   required?      boolean        Yup required
//   minLength/maxLength/min/max/pattern/patternMessage  → Yup rules
//   options?       {value,label}[] for type 'select'
//   rows?          number         for 'textarea'
//   hideInForm?    boolean        skip in the form dialog
//   hideInGrid?    boolean        skip in the DataGrid (form-only field)
//   formLabel?     string         override form label
//   formXs/formSm? number         MUI Grid sizing
//   formValue?     (row)=>any     override display value in dialog
//   defaultValue?  any            seed value for new records
//
// ─── Top-level config extras ──────────────────────────────────────────────────
//   api            resource key from the `connections` map on ModelKitProvider
//   title/subtitle strings
//   gridActions?   Component ({ onRefresh }) — extra header buttons
//   formActions?   Component ({ row, onClose, onRefresh }) — extra dialog buttons
//   rowActions?    Component ({ row, onRefresh }) — rendered in each row's action cell
//   dialogTitle?   (row)=>string
//   editable?      boolean  show Save in the dialog / allow edit (default true)
//   creatable?     boolean  show the "New" button (default = editable)
//   deletable?     boolean  show the row delete icon (default = editable)
//   combos?        string[] lookup keys to request alongside the list, for
//                  customFilter dropdowns (sent as ?combos=A,B)
//   labelFields?   string[] row fields tried in order for the dialog/page title
//                  (default ['name','title','subject','label'])
//   save?          (values, { isNew }) => Promise   custom persistence for
//                  non-REST endpoints (e.g. users/block, providers/profile).
//                  Falls back to the provider's crud.save() when omitted.
//   loadDetail?    boolean  fetch full record by id before opening dialog (default false)
//   validateFn?    (values)=>Record<string,string>  cross-field validation
//   timestamps?    boolean  append "Created On" / "Modified On" grid columns
//                  (default true; a model declaring the field keeps its own)
//   limit?/height? numbers

export class UiModel {
  constructor(config) {
    const {
      api, title = '', subtitle = '', columns = [], customFilters = [],
      gridActions = null, formActions = null, rowActions = null, dialogTitle = null,
      editable = true, creatable, loadDetail = false, validateFn = null,
      save = null, sectionSpan = {}, headerActions = null, limit = 50, height = 620,
      timestamps = true, deletable, combos = [], labelFields = ['name', 'title', 'subject', 'label'],
    } = config
    Object.assign(this, {
      api, title, subtitle, columns, customFilters, gridActions, formActions,
      rowActions, dialogTitle, editable, loadDetail, validateFn, save, sectionSpan, headerActions, limit, height,
      timestamps, combos, labelFields,
    })
    // `editable` → Save shown in the dialog (edit existing).
    // `creatable` → New button shown (create). Defaults to editable.
    // `deletable` → row delete icon shown. Also defaults to editable.
    this.creatable = creatable ?? editable
    this.deletable = deletable ?? editable
  }

  // Every grid ends with when the record was created and when it was last
  // changed, appended here rather than repeated in each model. A model that
  // already declares one of these fields keeps its own version (e.g. Bookings'
  // "Booked 5 min ago" timer), and `timestamps: false` opts out entirely.
  //
  // Entities with no `updatedAt` column in the schema — append-only ones like
  // AuditLog and Review — simply render "—" in Modified On, which is the truth.
  _timestampColumns(existing) {
    if (!this.timestamps) return []
    const declared = new Set(existing.map((c) => c.field))
    // DataGrid v7 wants a real Date for `type: 'date'` (it warns otherwise), but
    // the API hands back ISO strings — so convert in valueGetter and format from
    // the Date in valueFormatter.
    const col = (field, headerName) => ({
      field, headerName, width: 165, readOnly: true, hideInForm: true,
      type: 'date', filterable: false,
      valueGetter: (v) => (v ? new Date(v) : null),
      valueFormatter: (v) => (v ? dateTime(v) : '—'),
    })
    return [
      ...(declared.has('createdAt') ? [] : [col('createdAt', 'Created On')]),
      ...(declared.has('updatedAt') ? [] : [col('updatedAt', 'Modified On')]),
    ]
  }

  // Grid shows every column except form-only fields (`hideInGrid`). This lets a
  // model carry ALL fields for the form while keeping the table lean.
  getGridColumns() {
    const cols = this.columns.filter((col) => !col.hideInGrid)
    return [...cols, ...this._timestampColumns(cols)]
  }

  // Form shows every column except the actions cell and `hideInForm` fields.
  getFormFields() {
    return this.columns.filter((col) => col.field !== '__actions__' && !col.hideInForm)
  }

  // Group form fields into titled sections (col.section). Preserves column order;
  // fields without a section fall into 'Details'. Drives the card-based layout.
  getFormSections() {
    const order = []
    const map = new Map()
    for (const f of this.getFormFields()) {
      const s = f.section || 'Details'
      if (!map.has(s)) { map.set(s, []); order.push(s) }
      map.get(s).push(f)
    }
    return order.map((section) => ({ section, fields: map.get(section) }))
  }

  getDefaultValues(row = {}) {
    const defaults = {}
    if (row.id != null) defaults.id = row.id
    for (const col of this.getFormFields()) {
      const raw = col.formValue ? col.formValue(row) : row[col.field]
      const value = raw != null ? raw : col.defaultValue
      // Array-valued types (built-in or app-registered) always seed to [].
      if (isArrayFieldType(col.type)) {
        defaults[col.field] = Array.isArray(value) ? value : []
        continue
      }
      switch (col.type) {
        case 'boolean': defaults[col.field] = value ?? false; break
        case 'number': defaults[col.field] = value != null ? String(value) : ''; break
        case 'date': {
          const d = value ? new Date(value) : null
          defaults[col.field] = d && !isNaN(d) ? d.toISOString().slice(0, 10) : ''
          break
        }
        case 'datetime': {
          const dt = value ? new Date(value) : null
          defaults[col.field] = dt && !isNaN(dt) ? dt.toISOString().slice(0, 16) : ''
          break
        }
        default: defaults[col.field] = value != null ? String(value) : ''
      }
    }
    return defaults
  }

  getValidationSchema() {
    const shape = {}
    for (const col of this.getFormFields()) {
      // Read-only fields and types that opt out of validation (uploads,
      // collections, previews — anything that isn't a plain scalar input).
      if (col.readOnly || !isValidatedFieldType(col.type)) continue
      const label = col.formLabel ?? col.headerName ?? col.field
      let schema
      switch (col.type) {
        case 'boolean':
          schema = yup.boolean(); break
        case 'multilookup':
          // Array of lookup codes. `required` means "pick at least one".
          schema = yup.array().of(yup.string())
          if (col.required) schema = schema.min(1, `Select at least one ${label.toLowerCase()}`)
          shape[col.field] = schema.label(label)
          continue
        case 'number':
          schema = yup.number().transform((_, o) => (o === '' ? undefined : Number(o))).typeError(`${label} must be a number`)
          if (col.min != null) schema = schema.min(col.min, `Minimum value is ${col.min}`)
          if (col.max != null) schema = schema.max(col.max, `Maximum value is ${col.max}`)
          break
        case 'email':
          schema = yup.string().email('Invalid email address')
          if (col.minLength != null) schema = schema.min(col.minLength, `Minimum ${col.minLength} characters`)
          if (col.maxLength != null) schema = schema.max(col.maxLength, `Maximum ${col.maxLength} characters`)
          break
        default:
          schema = yup.string()
          if (col.minLength != null) schema = schema.min(col.minLength, `Minimum ${col.minLength} characters`)
          if (col.maxLength != null) schema = schema.max(col.maxLength, `Maximum ${col.maxLength} characters`)
          if (col.pattern) schema = schema.matches(col.pattern, col.patternMessage ?? 'Invalid format')
      }
      schema = schema.label(label)
      if (col.required && col.showIf) {
        // A conditionally-shown field is only required while it's actually on
        // screen — otherwise a hidden field would silently block the save.
        schema = schema.nullable().optional().test(
          'required-when-visible',
          `${label} is required`,
          function (v) { return !col.showIf(this.parent) || (v !== undefined && v !== null && v !== '') },
        )
      } else if (col.required) schema = schema.required(`${label} is required`)
      else if (col.type !== 'boolean') schema = schema.nullable().optional()
      shape[col.field] = schema
    }
    return yup.object(shape)
  }

  getFieldValue(col, row) {
    if (col.formValue) return col.formValue(row)
    const rawVal = row[col.field]
    if (col.valueGetter) return col.valueGetter(rawVal)
    if (col.valueFormatter) return col.valueFormatter(rawVal)
    return rawVal ?? '—'
  }

  // "Users: Emily" — the record's own label after the model title. Which field
  // carries that label varies by entity, so `labelFields` lists the candidates
  // in priority order; `dialogTitle(row)` overrides the whole thing.
  getDialogTitle(row) {
    if (this.dialogTitle) return this.dialogTitle(row)
    const found = this.labelFields
      .map((f) => row?.[f])
      .find((v) => v != null && v !== '')
    const label = found ?? (row?.id ? `#${row.id}` : '')
    return `${this.title}${label ? ': ' + label : ''}`
  }

  // Strip read-only + display-only fields before create/update.
  serialize(values) {
    const out = {}
    if (values.id != null) out.id = values.id
    for (const col of this.getFormFields()) {
      // collection/gallery rows persist through their own endpoints as the user
      // edits them — they are never part of the record's create/update payload.
      if (col.readOnly || !isSerializedFieldType(col.type)) continue
      let v = values[col.field]
      if (col.type === 'number') v = v === '' ? null : Number(v)
      out[col.field] = v
    }
    return out
  }
}
