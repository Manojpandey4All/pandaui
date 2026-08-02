import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import GridBase from './GridBase.jsx'
import ModelPage from './ModelPage.jsx'

// One route, both surfaces:
//   <Route path="/users/*" element={<ModelScreen model={UsersModel} />} />
//
// How the route is declared picks the mode, so neither spelling needs a prop:
//   path="/users/*"  → 'url' mode: the open record lives in the URL (/users/5,
//                      /users/new), so deep links and Back work.
//   path="/users"    → 'state' mode: no child path can match, so the record is
//                      component state and the URL never changes.
// mode="url" | "state" forces one regardless of the route.
export default function ModelScreen({ model, mode }) {
  // A splat route always supplies params['*'] — "" on the index path, "5" on
  // /users/5. A plain route never defines it, and that absence is the signal
  // that no child path can reach us.
  const splat = useParams()['*']
  const resolved = mode ?? (splat === undefined ? 'state' : 'url')
  return resolved === 'url'
    ? <UrlScreen model={model} splat={splat ?? ''} />
    : <StateScreen model={model} />
}

// Everything after the mount path is the record id, so the grid is simply "no
// id". The mount path comes from the URL rather than model.api, so the screen
// works mounted anywhere (/admin/users/*, /settings/team/*, …).
function UrlScreen({ model, splat }) {
  const { pathname } = useLocation()
  const base = (splat ? pathname.slice(0, pathname.length - splat.length) : pathname).replace(/\/+$/, '')
  const id = splat.split('/')[0] || null

  return id
    ? <ModelPage model={model} id={id} basePath={base} />
    : <GridBase model={model} basePath={base} />
}

// The same swap, held in state. GridBase and ModelPage never navigate here —
// they call these handlers instead, so the URL stays put.
function StateScreen({ model }) {
  const [openId, setOpenId] = useState(null)
  const close = () => setOpenId(null)

  return openId
    ? <ModelPage model={model} id={openId} onClose={close} />
    : (
      <GridBase
        model={model}
        onOpen={(row) => setOpenId(String(row.id))}
        onNew={() => setOpenId('new')}
      />
    )
}
