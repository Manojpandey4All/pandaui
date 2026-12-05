import * as yup from 'yup'
import { dateTime } from '../utils/format.js'
import { isArrayFieldType, isValidatedFieldType, isSerializedFieldType } from '../fields/registry.js'

// One config drives the DataGrid, the form, Yup validation and Formik state.
// Column defs are MUI DataGrid ColDefs plus the extras documented in README.md;
// `crud` overrides data access for this model's resource only.
export class UiModel {
  constructor(config) {
    const {
      api, title = '', subtitle = '', columns = [], customFilters = [],
      gridActions = null, formActions = null, rowActions = null, dialogTitle = null,
      editable = true, creatable, loadDetail = false, validateFn = null,
      save = null, crud = null, sectionSpan = {}, headerActions = null, limit = 50, height = 620,
      timestamps = true, deletable, combos = [], labelFields = ['name', 'title', 'subject', 'label'],
    } = config
    Object.assign(this, {
      api, title, subtitle, columns, customFilters, gridActions, formActions,
      rowActions, dialogTitle, editable, loadDetail, validateFn, save, crud, sectionSpan,
      headerActions, limit, height, timestamps, combos, labelFields,
    })
    this.creatable = creatable ?? editable
    this.deletable = deletable ?? editable
  }

  // Created On / Modified On, appended rather than repeated in every model. A
  // model declaring either field keeps its own; `timestamps: false` opts out.
  _timestampColumns(existing) {
    if (!this.timestamps) return []
    const declared = new Set(existing.map((c) => c.field))
    // DataGrid v7 warns unless `type: 'date'` gets a real Date, but the API hands
    // back ISO strings — so convert in valueGetter and format from the Date.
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

  getGridColumns() {
    const cols = this.columns.filter((col) => !col.hideInGrid)
    return [...cols, ...this._timestampColumns(cols)]
  }

  getFormFields() {
    return this.columns.filter((col) => col.field !== '__actions__' && !col.hideInForm)
  }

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
      // Uploads, collections and previews aren't plain scalars — no Yup rules.
      if (col.readOnly || !isValidatedFieldType(col.type)) continue
      const label = col.formLabel ?? col.headerName ?? col.field
      let schema
      if (isArrayFieldType(col.type)) {
        // multilookup codes or an app-registered array type (e.g. tags) — a string
        // rule would reject [] and silently block save. `required` = at least one.
        schema = yup.array()
        if (col.required) schema = schema.min(1, `Select at least one ${label.toLowerCase()}`)
        shape[col.field] = schema.label(label)
        continue
      }
      switch (col.type) {
        case 'boolean':
          schema = yup.boolean(); break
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
        // Only required while visible — a hidden field would silently block save.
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

  getDialogTitle(row) {
    if (this.dialogTitle) return this.dialogTitle(row)
    const found = this.labelFields
      .map((f) => row?.[f])
      .find((v) => v != null && v !== '')
    const label = found ?? (row?.id ? `#${row.id}` : '')
    return `${this.title}${label ? ': ' + label : ''}`
  }

  serialize(values) {
    const out = {}
    if (values.id != null) out.id = values.id
    for (const col of this.getFormFields()) {
      // collection/gallery rows persist through their own endpoints, so they are
      // never part of the record's create/update payload.
      if (col.readOnly || !isSerializedFieldType(col.type)) continue
      let v = values[col.field]
      if (col.type === 'number') v = v === '' ? null : Number(v)
      out[col.field] = v
    }
    return out
  }
}
