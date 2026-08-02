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
<Route path="/users"     element={<GridBase  model={UsersModel} />} />
<Route path="/users/:id" element={<ModelPage model={UsersModel} />} />
```

That's the whole screen: list, search, server-side filtering, pagination, row edit/delete,
a full-page form with validation, and create — from the config above.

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

**Classic REST instead?** Pass a ready-made adapter:

```jsx
import { restCrud } from 'ui-kit'
<ModelKitProvider crud={restCrud({ client, connections })}>
```

…or supply your own `crud` with `{ list, load, save, deleteOne }`. Nothing else in the
package touches the network. See [`example/App.jsx`](example/App.jsx) for a `crud` backed by
a plain in-memory array — no server at all.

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

A two-route admin over an in-memory array — grid, filters, full-page form, validation,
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
