// ─── ui-kit ──────────────────────────────────────────────────────
// Model-driven admin CRUD for React + MUI. One UiModel config drives a
// server-paginated DataGrid, a sectioned form, Yup validation and Formik state.

// Wiring
export { ModelKitProvider, useModelKit, useCrud, useLookupSource, useImageUploader } from './context/ModelKitProvider.jsx'
export { createApiClient, createTokenStore, multipart } from './api/createApiClient.js'
export { makeCrud, restCrud } from './api/crud.js'

// The model
export { UiModel } from './model/UiModel.js'

// Screens
export { default as GridBase } from './components/GridBase.jsx'
export { default as ModelPage } from './components/ModelPage.jsx'
export { default as ModelDialog } from './components/ModelDialog.jsx'
export { default as ModelForm } from './components/ModelForm.jsx'
export { default as GridToolbar } from './components/GridToolbar.jsx'

// Fields
export { default as FormField } from './fields/FormField.jsx'
export { default as CollectionField } from './fields/CollectionField.jsx'
export { default as ImageUploadField } from './fields/ImageUploadField.jsx'
export { default as CropDialog } from './fields/CropDialog.jsx'
export {
  registerFieldType, getFieldType, getFieldComponent,
  isArrayFieldType, isValidatedFieldType, isSerializedFieldType, registeredFieldTypes,
} from './fields/registry.js'

// Shared UI (also usable on your own pages)
export { ToastProvider, useToast } from './components/Toast.jsx'
export { PageHeader, Loading, EmptyState, StatusChip, ConfirmDialog } from './components/ui.jsx'
export { configureFormats, money, dateTime, dateOnly } from './utils/format.js'
