import { createContext, useContext, useMemo } from 'react'
import { ToastProvider } from '../components/Toast.jsx'
import { makeCrud } from '../api/crud.js'

// ─── ModelKitProvider ─────────────────────────────────────────────────────────
// The single seam between this package and your app. Everything the framework
// needs from the outside world arrives here; nothing inside imports an app file.
//
//   <ModelKitProvider
//     client={adminApi}                  // axios instance (see createApiClient)
//     connections={{ users: '/users' }}   // resource key → path
//     getLookupValues={(key, params) => …}   // optional: `lookup` field types
//     uploadImage={(formData) => …}          // optional: `imageUpload` field type
//     crud={{ list, load, save, deleteOne }} // optional: replace the whole data layer
//   >
//
// `client` + `connections` are enough for the default REST convention. Supply
// `crud` instead when your backend does not match it (see api/crud.js).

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
    // A caller-supplied crud wins outright; otherwise build the default
    // convention over the axios instance. Both are validated lazily, so a page
    // that never touches the network works without a client at all.
    crud: crud ?? makeCrud({ client, connections }),
    getLookupValues,
    uploadImage,
  }), [client, connections, crud, getLookupValues, uploadImage])

  const inner = <ModelKitContext.Provider value={value}>{children}</ModelKitContext.Provider>
  // Toast is bundled by default because every framework component reports
  // errors through it. Pass toast={false} if your app already mounts its own
  // ToastProvider higher up.
  return toast ? <ToastProvider>{inner}</ToastProvider> : inner
}

export function useModelKit() {
  const ctx = useContext(ModelKitContext)
  if (!ctx) throw new Error('[ui-kit] Wrap your app in <ModelKitProvider>.')
  return ctx
}

// Convenience accessors used by the components — they throw a pointed error
// rather than a generic "not a function" when a capability wasn't wired up.
export function useCrud() {
  return useModelKit().crud
}

// Both reject rather than throw synchronously: they are called from effects and
// handlers that already funnel failures into a toast, so a missing capability
// surfaces as a visible message instead of an unhandled render crash.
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
