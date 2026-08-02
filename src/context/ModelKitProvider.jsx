import { createContext, useContext, useMemo } from 'react'
import { ToastProvider } from '../components/Toast.jsx'
import { makeCrud } from '../api/crud.js'

// The single seam between this package and your app — nothing inside imports an
// app file.
//
//   <ModelKitProvider
//     client={adminApi}                    // axios instance (see createApiClient)
//     connections={{ users: '/users' }}    // resource key → path
//     getLookupValues={(key, params) => …} // optional: `lookup` field types
//     uploadImage={(formData) => …}        // optional: `imageUpload` field type
//     crud={{ save: mySave }}              // optional: override any crud method
//   >
const ModelKitContext = createContext(null)

export function ModelKitProvider({
  children,
  client = null,
  connections = {},
  crud = null,
  getLookupValues = null,
  uploadImage = null,
  toast = true,
}) {
  const value = useMemo(() => ({
    // The framework's convention is always the base; a caller-supplied `crud`
    // overrides method by method, so `{ save }` alone keeps the default list,
    // load and deleteOne. Everything is resolved lazily, so a screen that never
    // hits the network works without a client at all.
    crud: { ...makeCrud({ client, connections }), ...(crud ?? {}) },
    getLookupValues,
    uploadImage,
  }), [client, connections, crud, getLookupValues, uploadImage])

  const inner = <ModelKitContext.Provider value={value}>{children}</ModelKitContext.Provider>
  // Bundled by default because every component here reports errors through it.
  // Pass toast={false} if your app mounts its own ToastProvider higher up.
  return toast ? <ToastProvider>{inner}</ToastProvider> : inner
}

export function useModelKit() {
  const ctx = useContext(ModelKitContext)
  if (!ctx) throw new Error('[ui-kit] Wrap your app in <ModelKitProvider>.')
  return ctx
}

// A model may override crud methods for its own resource (`model.crud`), which
// wins over the provider's, which wins over the framework default.
export function useCrud(model) {
  const { crud } = useModelKit()
  const own = model?.crud
  return useMemo(() => (own ? { ...crud, ...own } : crud), [crud, own])
}

// These reject rather than throw synchronously: they are called from effects and
// handlers that already funnel failures into a toast, so a missing capability
// surfaces as a message instead of an unhandled render crash.
const missing = (what, prop) => () =>
  Promise.reject({ message: `[ui-kit] \`${what}\` fields need \`${prop}\` on <ModelKitProvider>.` })

export function useLookupSource() {
  const { getLookupValues } = useModelKit()
  return getLookupValues ?? missing('lookup/multilookup', 'getLookupValues')
}

export function useImageUploader() {
  const { uploadImage } = useModelKit()
  return uploadImage ?? missing('imageUpload', 'uploadImage')
}
