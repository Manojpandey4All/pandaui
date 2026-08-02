// ─── Field type registry ──────────────────────────────────────────────────────
// Every form field type — built-in or app-specific — is described here, so
// UiModel can derive defaults, validation and the save payload from data rather
// than from hardcoded switch arms.
//
// Register an app-specific type once at startup:
//
//   import { registerFieldType } from 'ui-kit'
//   import OffDaysField from './OffDaysField'
//
//   registerFieldType('offdays', {
//     component: OffDaysField,   // ({ col, value, values, onChange, onBlur, label, disabled, error, recordId })
//     arrayValue: true,          // seeds [] for a new record
//     validate: false,           // excluded from the Yup schema
//     serialize: false,          // stripped from the create/update payload
//   })
//
// …then use it from any model: { field: 'offDays', type: 'offdays' }.

const registry = new Map()

/**
 * @param {string} type  the value used as `col.type` in a model column
 * @param {object} spec
 * @param {Function} [spec.component]  React component rendering the field
 * @param {boolean}  [spec.arrayValue] default value is [] instead of ''
 * @param {boolean}  [spec.validate]   include in the Yup schema (default true)
 * @param {boolean}  [spec.serialize]  include in the save payload (default true)
 */
export function registerFieldType(type, spec = {}) {
  if (!type) throw new Error('[ui-kit] registerFieldType needs a type name.')
  registry.set(type, {
    component: spec.component ?? null,
    arrayValue: spec.arrayValue ?? false,
    validate: spec.validate ?? true,
    serialize: spec.serialize ?? true,
  })
  return registry.get(type)
}

export const getFieldType = (type) => registry.get(type) ?? null
export const getFieldComponent = (type) => registry.get(type)?.component ?? null
export const isArrayFieldType = (type) => registry.get(type)?.arrayValue === true
export const isValidatedFieldType = (type) => registry.get(type)?.validate !== false
export const isSerializedFieldType = (type) => registry.get(type)?.serialize !== false
export const registeredFieldTypes = () => Array.from(registry.keys())

// ── Built-ins ────────────────────────────────────────────────────────────────
// Components are attached by FormField at import time (registering them here
// would be a circular import). These entries only declare value/validate/
// serialize behaviour, which UiModel needs without pulling in any JSX.
registerFieldType('boolean', {})
registerFieldType('number', {})
registerFieldType('date', {})
registerFieldType('datetime', {})
registerFieldType('time', {})
registerFieldType('email', {})
registerFieldType('textarea', {})
registerFieldType('select', {})
registerFieldType('lookup', {})
registerFieldType('multilookup', { arrayValue: true })
registerFieldType('imageUpload', {})
// Persist through their own endpoints as the user edits them, so they are never
// part of the record's create/update payload and carry no Yup rules.
registerFieldType('image', { validate: false })
registerFieldType('gallery', { arrayValue: true, validate: false, serialize: false })
registerFieldType('collection', { arrayValue: true, validate: false, serialize: false })
// Display-only.
registerFieldType('preview', { validate: false, serialize: false })
