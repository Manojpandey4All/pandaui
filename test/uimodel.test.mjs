// Runtime checks for the parts of the kit that are pure JS: UiModel's derivation
// of defaults, Yup schema and save payload, and the field-type registry that
// drives all three.  Run with:  node --test test/
import test from 'node:test'
import assert from 'node:assert/strict'
import { UiModel } from '../src/model/UiModel.js'
import { registerFieldType, isArrayFieldType, isSerializedFieldType } from '../src/fields/registry.js'
import { makeCrud, restCrud } from '../src/api/crud.js'

// An app-specific type, exactly as a consuming app would declare it.
registerFieldType('offdays', { arrayValue: true, validate: false, serialize: false })
registerFieldType('blocks', { arrayValue: true, validate: false })

const model = new UiModel({
  api: 'things',
  title: 'Thing',
  columns: [
    { field: 'id', headerName: 'ID', hideInForm: true },
    { field: 'name', headerName: 'Name', required: true, minLength: 2 },
    { field: 'price', headerName: 'Price', type: 'number', min: 0 },
    { field: 'live', headerName: 'Live', type: 'boolean' },
    { field: 'email', headerName: 'Email', type: 'email' },
    { field: 'photo', headerName: 'Photo', type: 'image' },
    { field: 'pets', headerName: 'Pets', type: 'collection' },
    { field: 'offDays', headerName: 'Off days', type: 'offdays' },
    { field: 'blocks', headerName: 'Blocks', type: 'blocks' },
    { field: 'events', headerName: 'Events', type: 'multilookup', required: true },
    { field: 'internal', headerName: 'Internal', readOnly: true },
    { field: 'note', headerName: 'Note', hideInGrid: true },
  ],
})

test('grid hides form-only fields and appends timestamps', () => {
  const fields = model.getGridColumns().map((c) => c.field)
  assert.ok(!fields.includes('note'), 'hideInGrid column must not reach the grid')
  assert.deepEqual(fields.slice(-2), ['createdAt', 'updatedAt'])
})

test('timestamps: false opts out; a declared column keeps its own', () => {
  assert.equal(new UiModel({ api: 'x', columns: [], timestamps: false }).getGridColumns().length, 0)
  const own = new UiModel({ api: 'x', columns: [{ field: 'createdAt', headerName: 'Booked' }] })
  const cols = own.getGridColumns()
  assert.equal(cols.filter((c) => c.field === 'createdAt').length, 1)
  assert.equal(cols[0].headerName, 'Booked')
})

test('array-valued types seed to [] — built-in and app-registered alike', () => {
  const d = model.getDefaultValues({ id: 7, name: 'x' })
  for (const f of ['pets', 'offDays', 'blocks', 'events']) {
    assert.deepEqual(d[f], [], `${f} should default to []`)
  }
  assert.equal(d.live, false)
  assert.equal(d.price, '')
  assert.equal(d.id, 7)
})

test('registry flags are what UiModel reads', () => {
  assert.equal(isArrayFieldType('offdays'), true)
  assert.equal(isArrayFieldType('number'), false)
  assert.equal(isSerializedFieldType('offdays'), false)
  assert.equal(isSerializedFieldType('blocks'), true)
})

test('serialize strips read-only and non-serialized types, coerces numbers', () => {
  const out = model.serialize({
    id: 3, name: 'A', price: '42', live: true, email: 'a@b.c',
    photo: 'u.jpg', pets: [1], offDays: [2], blocks: [3], events: ['e'], internal: 'secret', note: 'n',
  })
  assert.equal(out.price, 42)
  assert.equal(out.id, 3)
  assert.ok(!('pets' in out) && !('offDays' in out), 'collection/offdays persist via their own endpoints')
  assert.ok(!('internal' in out), 'readOnly fields are never sent')
  assert.deepEqual(out.blocks, [3], 'blocks serialize: true must be included')
  assert.equal(out.photo, 'u.jpg', 'image is display-only for validation but still saved')
})

test('validation: required + rules apply, opted-out types carry none', async () => {
  const schema = model.getValidationSchema()
  assert.ok(!('pets' in schema.fields) && !('photo' in schema.fields) && !('offDays' in schema.fields))
  await assert.rejects(() => schema.validateAt('name', { name: '' }))
  await assert.rejects(() => schema.validateAt('events', { events: [] }), /at least one/i)
  await assert.rejects(() => schema.validateAt('email', { email: 'nope' }))
  await schema.validateAt('name', { name: 'ok' })
})

test('app-registered array types validate as arrays, not strings', async () => {
  registerFieldType('tags', { arrayValue: true })
  const m = new UiModel({ api: 'x', columns: [
    { field: 'tags', headerName: 'Tags', type: 'tags' },
    { field: 'labels', headerName: 'Labels', type: 'tags', required: true },
  ] })
  const s = m.getValidationSchema()
  await s.validate({ tags: [], labels: ['a'] })
  await assert.rejects(() => s.validate({ tags: [], labels: [] }), /at least one/i)
})

test('showIf fields are only required while visible', async () => {
  const m = new UiModel({
    api: 'x',
    columns: [
      { field: 'mode', headerName: 'Mode' },
      { field: 'mins', headerName: 'Mins', required: true, showIf: (v) => v.mode === 'time' },
    ],
  })
  const s = m.getValidationSchema()
  await s.validate({ mode: 'flat', mins: '' })
  await assert.rejects(() => s.validate({ mode: 'time', mins: '' }))
})

test('dialog title falls back through labelFields, then id', () => {
  assert.equal(model.getDialogTitle({ name: 'Rex' }), 'Thing: Rex')
  assert.equal(model.getDialogTitle({ id: 9 }), 'Thing: #9')
  const m = new UiModel({ api: 'x', title: 'Biz', labelFields: ['businessName'] })
  assert.equal(m.getDialogTitle({ businessName: 'Paws', name: 'ignored' }), 'Biz: Paws')
})

test('sections preserve column order and default to Details', () => {
  const m = new UiModel({
    api: 'x',
    columns: [
      { field: 'a', section: 'One' }, { field: 'b' }, { field: 'c', section: 'One' },
    ],
  })
  assert.deepEqual(m.getFormSections().map((s) => s.section), ['One', 'Details'])
  assert.deepEqual(m.getFormSections()[0].fields.map((f) => f.field), ['a', 'c'])
})

test('creatable/deletable default to editable and override independently', () => {
  const ro = new UiModel({ api: 'x', editable: false })
  assert.equal(ro.creatable, false)
  assert.equal(ro.deletable, false)
  const mixed = new UiModel({ api: 'x', deletable: false })
  assert.equal(mixed.editable, true)
  assert.equal(mixed.deletable, false)
})

test('default crud uses id-in-query for reads and id-in-body for mutations', async () => {
  const calls = []
  const client = {
    get: (u, c) => (calls.push(['GET', u, c]), Promise.resolve({})),
    post: (u, b) => (calls.push(['POST', u, b]), Promise.resolve({})),
    put: (u, b) => (calls.push(['PUT', u, b]), Promise.resolve({})),
    delete: (u, c) => (calls.push(['DELETE', u, c]), Promise.resolve({})),
  }
  const crud = makeCrud({ client, connections: { things: '/things' } })
  await crud.load('things', 5)
  await crud.save('things', { name: 'new' })
  await crud.save('things', { id: 5, name: 'edit' })
  await crud.deleteOne('things', 5)
  assert.deepEqual(calls[0], ['GET', '/things', { params: { id: 5 } }])
  assert.deepEqual(calls[1], ['POST', '/things', { name: 'new' }])
  assert.deepEqual(calls[2], ['PUT', '/things', { id: 5, name: 'edit' }])
  assert.deepEqual(calls[3], ['DELETE', '/things', { data: { id: 5 } }])
})

test('unknown resource fails loudly instead of hitting undefined', () => {
  const crud = makeCrud({ client: {}, connections: {} })
  assert.throws(() => crud.list('nope'), /No connection for "nope"/)
})

test('restCrud puts the id in the path', async () => {
  const calls = []
  const client = {
    get: (u) => (calls.push(u), Promise.resolve({})),
    put: (u, b) => (calls.push([u, b]), Promise.resolve({})),
    post: () => Promise.resolve({}), delete: (u) => (calls.push(u), Promise.resolve({})),
  }
  const crud = restCrud({ client, connections: {} })
  await crud.load('things', 5)
  await crud.save('things', { id: 5, name: 'x' })
  await crud.deleteOne('things', 5)
  assert.equal(calls[0], '/things/5')
  assert.deepEqual(calls[1], ['/things/5', { name: 'x' }])
  assert.equal(calls[2], '/things/5')
})

// The provider composes its crud the same way, so this is the resolution order
// a consumer gets: framework default → provider `crud` → model `crud`.
const resolveCrud = (client, connections, provider, model) => ({
  ...makeCrud({ client, connections }),
  ...(provider ?? {}),
  ...(model?.crud ?? {}),
})

test('a partial crud overrides one method and keeps the framework default', async () => {
  const calls = []
  const client = {
    get: (u, c) => (calls.push(['get', u, c?.params]), Promise.resolve({ data: [] })),
    post: () => Promise.resolve({}), put: () => Promise.resolve({}), delete: () => Promise.resolve({}),
  }
  const saved = []
  const crud = resolveCrud(client, { things: '/things' }, { save: (r, v) => (saved.push([r, v]), Promise.resolve({})) })

  await crud.save('things', { name: 'x' })
  await crud.list('things', { page: 1 })

  assert.deepEqual(saved, [['things', { name: 'x' }]], 'the supplied save must be used')
  assert.deepEqual(calls, [['get', '/things', { page: 1 }]], 'list must still be the framework default')
})

test('a model crud wins over the provider crud for that model only', async () => {
  const hits = []
  const provider = { load: () => (hits.push('provider'), Promise.resolve({})) }
  const model = new UiModel({
    api: 'things', columns: [],
    crud: { load: () => (hits.push('model'), Promise.resolve({})) },
  })
  const plain = new UiModel({ api: 'others', columns: [] })

  await resolveCrud(null, {}, provider, model).load('things', 1)
  await resolveCrud(null, {}, provider, plain).load('others', 1)

  assert.deepEqual(hits, ['model', 'provider'])
})
