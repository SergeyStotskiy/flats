// GET /flats against a real PostgreSQL, in its own database. The container must be running.

import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import pg from 'pg'
import request from 'supertest'

const TEST_DB = 'flats_test_api'
const srcApp = fileURLToPath(new URL('../..', import.meta.url))
process.loadEnvFile(`${srcApp}/.env`)

const client = (database: string) =>
  new pg.Client({
    host: '127.0.0.1',
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database,
  })

async function run(database: string, ...statements: string[]) {
  const db = client(database)
  await db.connect()
  for (const sql of statements) await db.query(sql)
  await db.end()
}

describe('GET /flats', () => {
  const mainDb = process.env.POSTGRES_DB!
  let app: INestApplication

  const get = (url: string) => request(app.getHttpServer()).get(url)
  const ids = async (query: string) =>
    (await get(`/flats?${query}`).expect(200)).body.items.map((d: { id: string }) => d.id)

  beforeAll(async () => {
    await run(mainDb, `DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`, `CREATE DATABASE ${TEST_DB}`)
    execFileSync('python3', ['-c', `from migrate import migrate; migrate('${TEST_DB}')`], { cwd: srcApp })
    // a: cheap, b: expensive and renovated, c: removed from the site
    await run(
      TEST_DB,
      `INSERT INTO cities (name) VALUES ('Одеса')`,
      `INSERT INTO districts (city_id, name) VALUES (1, 'Таїрова')`,
      `INSERT INTO flats (old_id, city_id, name, original_name, rooms, area, floor, floors, score, renovated) VALUES
         ('a', 1, 'Перлинна', 'Перлинна [Таїрова]', 2, 50, 9, 9, 40, false),
         ('b', 1, 'Костанди', 'Костанди  [Київський]', 3, 70, 2, NULL, 80, true),
         ('c', 1, 'Марсельська', 'Марсельська', 3, 60, 3, 9, 90, true)`,
      `UPDATE flats SET district_id = 1 WHERE old_id = 'a'`,
      `INSERT INTO listings (flat_id, source, url, price, published_on, position, removed_at) VALUES
         (1, 's', 'a', 40000, '2026-01-01', 0, NULL),
         (2, 's', 'b', 80000, '2026-02-01', 0, NULL),
         (2, 's', 'b2', NULL, NULL, 1, NULL),
         (3, 's', 'c', 50000, '2026-03-01', 0, now())`,
    )
    process.env.POSTGRES_DB = TEST_DB
    const { AppModule } = await import('../src/app.module.js')
    const { setup } = await import('../src/setup.js')
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = module.createNestApplication()
    setup(app)
    await app.init()
  })

  afterAll(async () => {
    await app?.close()
    await run(mainDb, `DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE)`)
  })

  it('hides removed flats and puts the best score first', async () => {
    expect(await ids('')).toEqual(['b', 'a'])
  })

  it('returns the fields the app needs', async () => {
    const { body } = await get('/flats?maxPrice=90000&rooms=3').expect(200)
    expect(body.items[0]).toMatchObject({
      id: 'b',
      price: 80000,
      pm: 1143,
      fl: null,
      geo: null,
      urls: ['b', 'b2'],
      photos: [],
    })
  })

  it('filters', async () => {
    expect(await ids('maxPrice=50000')).toEqual(['a'])
    expect(await ids('flags=ren')).toEqual(['b'])
    expect(await ids('flags=notlast')).toEqual(['b'])
    expect(await ids('floorsMin=10')).toEqual(['b'])
    expect(await ids(`q=${encodeURIComponent('таїр')}`)).toEqual(['a'])
  })

  it('filters by district and sorts by price per m²', async () => {
    expect(await ids(`district=${encodeURIComponent('Таїрова')}`)).toEqual(['a'])
    expect(await ids('sort=pm&order=asc')).toEqual(['a', 'b'])
  })

  it('paginates and reports the total', async () => {
    const { body } = await get('/flats?sort=price&order=asc&limit=1&offset=1').expect(200)
    expect(body.total).toBe(2)
    expect(body.items.map((d: { id: string }) => d.id)).toEqual(['b'])
  })

  it.each(['limit=501', 'rooms=two', 'sort=id', 'flags=nope', 'unknown=1'])('rejects %s', async (query) => {
    await get(`/flats?${query}`).expect(400)
  })
})
