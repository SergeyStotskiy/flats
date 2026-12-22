import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'

let vite, stats

before(async () => {
  vite = await createServer({ server: { middlewareMode: true, ws: false }, logLevel: 'error' })
  stats = await vite.ssrLoadModule('/src/stats.ts')
})
after(() => vite.close())

const flats = (district, ...prices) => prices.map((pm) => ({ district, pm }))

test('median per district, only with enough flats', () => {
  const medians = stats.districtMedians([
    ...flats('A', 900, 700, 800, 1000, 600),
    ...flats('B', 500),
    ...flats(null, 1),
  ])
  assert.deepEqual([...medians], [['A', 800]])
})

test('comparison with the district', () => {
  const medians = new Map([['A', 1000]])
  assert.equal(stats.fromMedian({ district: 'A', pm: 880 }, medians), 'на 12% дешевле, чем в среднем по району')
  assert.equal(stats.fromMedian({ district: 'A', pm: 1100 }, medians), 'на 10% дороже, чем в среднем по району')
  assert.equal(stats.fromMedian({ district: 'A', pm: 1001 }, medians), 'как в среднем по району')
  assert.equal(stats.fromMedian({ district: 'B', pm: 1 }, medians), null)
})

test('age of a listing', () => {
  const now = Date.parse('2026-12-22T15:00:00Z')
  assert.equal(stats.listedAgo('2026-12-22', now), 'сегодня')
  assert.equal(stats.listedAgo('2026-12-21', now), 'вчера')
  assert.equal(stats.listedAgo('2026-12-12', now), '10 дней назад')
})
