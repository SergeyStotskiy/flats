// The API must give the same results as the old filtering in the page, on the real data.
// Needs the database imported and the API running:  npm run test:parity
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

const API = process.env.API_URL ?? 'http://127.0.0.1:3000'
let vite, filters, api, data

before(async () => {
  vite = await createServer({ server: { middlewareMode: true, ws: false }, logLevel: 'error' })
  filters = await vite.ssrLoadModule('/src/filters.ts')
  api = await vite.ssrLoadModule('/src/api.ts')
  data = await vite.ssrLoadModule('/src/data.ts')
})
after(() => vite.close())

const CASES = [
  {},
  { rooms: '2' },
  { district: 'Таїрова' },
  { district: 'Чубаївка', rooms: '3', max: 70000 },
  { rooms: '3', max: 60000 },
  { max: 45000 },
  { floorMin: 3, floorMax: 7 },
  { flMin: 10 },
  { days: 7 },
  { days: 90 },
  { q: 'перлинна' },
  { q: '  Таїрова ' },
  { q: ' [' },
  ...['ren', 'raw', 'gas', 'gen', 'brick', 'notlast', 'geo', 'photos', 'chk'].map((flag) => ({ flags: [flag] })),
  { rooms: '2', max: 70000, floorMin: 2, flags: ['ren', 'gas', 'notlast', 'photos'] },
]

const ask = async (f, sort) => api.fetchFlats(api.toParams(f, sort), undefined, API)

test('the same flats in the same order for every filter and sort', async () => {
  for (const part of CASES) {
    const f = { ...filters.NO_FILTERS, ...part }
    for (const [sort] of filters.SORTS) {
      const expected = filters.findFlats(f, {}, 'list', sort).map((d) => d.id)
      const actual = (await ask(f, sort)).map((d) => d.id)
      assert.deepEqual(actual, expected, `${JSON.stringify(part)} ${sort}`)
    }
  }
})

test('every field of every flat is the same', async () => {
  const served = new Map((await ask({ ...filters.NO_FILTERS, max: 1e6 }, 'score:-1')).map((d) => [d.id, d]))
  assert.equal(served.size, data.FLATS.length)
  const KEYS = [
    'id',
    'district',
    'price',
    'area',
    'pm',
    'k',
    'floor',
    'fl',
    'rooms',
    'date',
    'name',
    'urls',
    'score',
    'why',
    'note',
    'kind',
    'pick',
    'ren',
    'gas',
    'gen',
    'brick',
    'raw',
    'geo',
    'photos',
    'text',
  ]
  const shape = (d) =>
    Object.fromEntries(
      KEYS.map((key) => [
        key,
        key === 'photos'
          ? (d.photos ?? [])
          : key === 'geo' && d.geo
            ? [d.geo[0], d.geo[1], d.geo[2] ?? 0]
            : (d[key] ?? null),
      ]),
    )
  for (const old of data.FLATS) assert.deepEqual(shape(served.get(old.id)), shape(old), old.id)
})
