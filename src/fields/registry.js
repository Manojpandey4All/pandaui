// Every field type — built-in or app-registered — is described here, so UiModel
// can derive defaults, validation and the save payload from data instead of
// hardcoded switch arms.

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

// Built-ins. FormField renders these itself — registering components here would
// be a circular import — so the entries carry only the value/validate/serialize
// behaviour UiModel needs without pulling in any JSX.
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
registerFieldType('image', { validate: false })
registerFieldType('gallery', { arrayValue: true, validate: false, serialize: false })
registerFieldType('collection', { arrayValue: true, validate: false, serialize: false })
registerFieldType('preview', { validate: false, serialize: false })
