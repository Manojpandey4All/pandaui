# ui-kit

Model-driven admin CRUD for **React + MUI**. One config object drives a server-paginated
DataGrid, a sectioned create/edit form, Yup validation and Formik state.

```js
export default new UiModel({
  api: 'users',
  title: 'User',
  columns: [
    { field: 'name',  headerName: 'Name',  flex: 1, required: true },
    { field: 'email', headerName: 'Email', flex: 1, type: 'email', required: true },
    { field: 'role',  headerName: 'Role',  type: 'lookup', lookupKey: 'UserRole' },
    { field: 'active', headerName: 'Active', type: 'boolean' },
  ],
})
```

```jsx
<Route path="/users/*" element={<ModelScreen model={UsersModel} />} />
```

That's the whole screen: list, search, server-side filtering, pagination, row edit/delete,
a full-page form with validation, and create — from the config above.

---

## One route, two surfaces

`ModelScreen` owns the grid↔form switch, so the app declares the screen once:

| URL | What renders |
|---|---|
| `/users` | the grid |
| `/users/5` | the form for record 5 (row double-click, or the row's edit icon) |
| `/users/new` | the empty form (the **New User** button) |

Save and Cancel go back to `/users`, and because the open record lives in the URL, deep
links and the browser Back button work. The trailing `/*` is what lets the one route match
those child paths.

**Prefer the URL to never change?** Declare it without the splat:

```jsx
<Route path="/users" element={<ModelScreen model={UsersModel} />} />
```

With no `/*` no child path can match, so `ModelScreen` holds the open record in component
state instead — the grid swaps to the form in place and the URL stays `/users` throughout.
The trade-off is that Back leaves the screen rather than closing the form, and a refresh
returns to the grid. Pass `mode="url"` or `mode="state"` to pick explicitly instead of
letting the route decide.

`GridBase` and `ModelPage` are still exported and still work on their own two routes if you
want to place them separately — `ModelScreen` just wires them together for you.

---

## Install

```bash
yarn add github:Manojpandey4All/pandaui#v1.0.0
```

`dist/` is committed, so there is no build step on install. Pin a tag (`#v1.0.0`) rather than
tracking a branch, so an upstream change never lands in your app unannounced.

### Peer dependencies

Your app supplies these — none are bundled:

```bash
yarn add react react-dom react-router-dom @tanstack/react-query \
         @mui/material @mui/icons-material @mui/x-data-grid @emotion/react @emotion/styled \
         formik yup axios react-easy-crop
```

Minimums: React 18, MUI 7 (`@mui/material`, `@mui/icons-material`) and `@mui/x-data-grid` 8 —
the forms use MUI 7's `Grid` `size` prop. Developed and tested on React 19, MUI 9 and data grid 9.

`axios` is only needed if you use `createApiClient`; `react-easy-crop` only if you use
`type: 'image'` (it opens a crop dialog before upload).

---

## Setup

Mount the provider inside your Router and QueryClientProvider:

```jsx
import { ModelKitProvider, createApiClient } from 'ui-kit'

const adminApi = createApiClient({
  baseURL: '/api/admin',
  refresh: { url: '/api/auth/refresh' },      // optional silent 401 refresh
  onUnauthorized: () => location.assign('/login'),
})

const connections = {
  users:    '/users',
  products: '/products',
}

<QueryClientProvider client={qc}>
  <ModelKitProvider
    client={adminApi}
    connections={connections}
    getLookupValues={(key, params) => adminApi.get('/lookup-values', { params: { key, ...params } })}
    uploadImage={(formData) => adminApi.post('/upload', formData, multipart)}
  >
    <BrowserRouter>…</BrowserRouter>
  </ModelKitProvider>
</QueryClientProvider>
```

`getLookupValues` and `uploadImage` are optional — wire them only if you use `lookup`,
`multilookup`, or `imageUpload` fields.

### Theme

Nothing here hardcodes a color. Every component styles itself from palette tokens
(`primary`, `divider`, `text.secondary`, `background.paper`), so it already follows whatever
MUI theme your app has — including dark mode. **You can ignore `createUiKitTheme` entirely.**

If you want the look the components were designed against, it's a light-or-dark theme with
softer dividers, tighter headings and unshouty buttons:

```jsx
import { createUiKitTheme } from 'ui-kit'

const theme = createUiKitTheme({ mode: 'light', primary: '#4F46E5', radius: 10 })
<ThemeProvider theme={theme}><CssBaseline />…</ThemeProvider>
```

Customise it at whichever level suits you:

| Level | How |
|---|---|
| the four knobs | `createUiKitTheme({ mode, primary, radius, fontFamily })` |
| any MUI theme option | pass it too — it's **deep-merged**, so `{ typography: { fontSize: 15 } }` changes the font size and keeps everything else |
| component defaults | `{ components: { MuiButton: { styleOverrides: { root: { borderRadius: 999 } } } } }` merges into the kit's own overrides |
| your own theme | skip `createUiKitTheme` and pass any MUI theme — or wrap the kit's output in your existing `createTheme` |
| one screen | `model.height`, `model.sectionSpan`, and per-column `flex`/`width`/`renderCell` |

```jsx
// Adds a secondary color and rounds the buttons; the kit's palette,
// typography and every other component default survive.
createUiKitTheme({
  primary: '#0EA5E9',
  palette: { secondary: { main: '#F43F5E' } },
  components: { MuiButton: { styleOverrides: { root: { borderRadius: 999 } } } },
})
```

### The default API convention

`client` + `connections` gives you this out of the box (ids travel in the query for reads
and in the **body** for mutations — no `/:id` path params):

| Operation | Request |
|---|---|
| list   | `GET /users?page=1&limit=50&…filters` |
| load   | `GET /users?id=5` |
| create | `POST /users { …data }` |
| update | `PUT /users { id, …data }` |
| delete | `DELETE /users { id }` |

Responses are expected as `{ success, data, pagination?: { total }, combos? }`.

### Overriding it

The framework convention is always the base. Anything you pass as `crud` overrides it
**one method at a time**, so you replace only what doesn't fit:

```jsx
// Everything default, except that saving goes through a custom endpoint.
<ModelKitProvider client={adminApi} connections={connections}
  crud={{ save: (resource, values) => adminApi.post(`/${resource}/upsert`, values) }}>
```

Three layers resolve in order, each overriding the one before:

| Layer | Scope |
|---|---|
| framework default (`makeCrud`) | every model |
| `crud` on `<ModelKitProvider>` | every model |
| `crud` on a `UiModel` | that model only |

So one resource on a different backend costs one line on that model:

```js
new UiModel({ api: 'reports', crud: { list: (r, params) => reportingApi.get('/reports', { params }) } })
```

**Classic REST instead?** Pass the ready-made adapter for all four methods:

```jsx
import { restCrud } from 'ui-kit'
<ModelKitProvider crud={restCrud({ client, connections })}>
```

Nothing else in the package touches the network. See [`example/App.jsx`](example/App.jsx)
for a `crud` backed by a plain in-memory array — no server at all.

---

## Column reference

Everything MUI DataGrid's `ColDef` accepts, plus:

| Key | Meaning |
|---|---|
| `type` | `string`(default) `email` `number` `boolean` `date` `datetime` `time` `textarea` `select` `lookup` `multilookup` `image` `gallery` `imageUpload` `collection` `preview` — or any type you register |
| `required` `minLength` `maxLength` `min` `max` `pattern` `patternMessage` | become Yup rules |
| `readOnly` | shown in the form but disabled, and never sent on save |
| `hideInForm` / `hideInGrid` | drop the column from one surface, keep it in the other |
| `section` | groups the field into a titled card in the form |
| `formLabel` `formXs` `formSm` | form label and MUI Grid sizing |
| `showIf(values)` | conditional field — only required while visible |
| `defaultValue` `formValue(row)` | seed / override the form value |
| `headerFilter` | `true` + `lookupKey` renders a dropdown filter above the grid; `false` disables filtering on the column |
| `options` | `{value,label}[]` for `type: 'select'` |
| `upload(file, recordId)` `onDelete(id, recordId)` | for `image` / `gallery` |

### Model reference

| Key | Default | Meaning |
|---|---|---|
| `api` | — | resource key from `connections` |
| `title` `subtitle` | `''` | header text; `title` also names the New button |
| `columns` | `[]` | the column defs above |
| `customFilters` | `[]` | `{ type: 'search'\|'select', field, label?, options? }` toolbar filters |
| `editable` | `true` | show Save / allow edit |
| `creatable` `deletable` | = `editable` | New button / row delete icon |
| `loadDetail` | `false` | fetch the full record before opening the dialog |
| `save(values, {isNew})` | — | custom persistence for non-REST endpoints |
| `crud` | — | `{ list, load, save, deleteOne }` — override any of them for this model only |
| `validateFn(values)` | — | cross-field validation → `{ field: message }` |
| `timestamps` | `true` | append Created On / Modified On columns |
| `sectionSpan` | `{}` | `{ Basics: 8, Pricing: 4 }` — 12-col widths per section |
| `labelFields` | `['name','title','subject','label']` | tried in order for the page title |
| `combos` | `[]` | lookup keys to request alongside the list |
| `gridActions` `rowActions` `formActions` `headerActions` | — | your own components |
| `limit` `height` | `50` / `620` | page size, grid height |

---

## Custom field types

Types the package doesn't ship stay in *your* app and register themselves. This is the
seam that keeps app-specific fields out of the framework:

```jsx
import { registerFieldType } from 'ui-kit'
import OffDaysField from './OffDaysField'

registerFieldType('offdays', {
  component: OffDaysField,   // ({ col, value, values, onChange, onBlur, label, disabled, error, recordId })
  arrayValue: true,          // seed [] for a new record
  validate: false,           // skip in the Yup schema
  serialize: false,          // strip from the create/update payload
})
```

Then just `{ field: 'offDays', type: 'offdays' }` in any model. Registered types are
resolved before the built-ins, so the same call overrides one that ships here.

---

## Run the example

```bash
yarn install
npx vite --config example/vite.config.js
```

A one-route admin over an in-memory array — grid, filters, full-page form, validation,
a custom `chips` field type. It runs against `src/` directly, so it doubles as a smoke test.

```bash
node --test test/*.test.mjs     # UiModel + crud adapter unit tests
yarn build                      # rebuild dist/ (commit it before tagging a release)
```

---

## Releasing

```bash
yarn build
git add -A dist && git commit -m "Release v1.0.1"
git tag v1.0.1 && git push --follow-tags
```

Consumers bump the `#v1.0.1` fragment in their `package.json`.

## License

MIT
