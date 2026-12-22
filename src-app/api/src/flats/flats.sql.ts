import type { FlatsQuery } from './flats.query.js'

// The only column names that can reach ORDER BY: user input is never put into the SQL text.
const ORDER_BY = { score: 'score', price: 'price', pm: 'pm', area: 'area', date: 'date' }

const FLAG_SQL = {
  ren: 'ren',
  raw: 'raw',
  gas: 'gas',
  gen: 'gen',
  brick: 'brick',
  notlast: '(fl IS NULL OR floor < fl)',
  geo: 'geo IS NOT NULL',
  photos: 'cardinality(photos) > 3',
  chk: "kind <> ''",
}

/** FROM and WHERE for the filters, with the values kept apart as $1, $2... */
export function where(query: FlatsQuery, now = Date.now()) {
  const values: unknown[] = []
  const conditions: string[] = []
  /** adds a condition only if the filter was given */
  const add = (value: unknown, condition: (param: string) => string) => {
    if (value !== undefined && value !== '') conditions.push(condition(`$${values.push(value)}`))
  }
  const since = query.days && new Date(now - query.days * 864e5).toISOString().slice(0, 10)

  add(query.rooms, (p) => `rooms = ${p}`)
  add(query.district, (p) => `district = ${p}`)
  add(query.maxPrice, (p) => `price <= ${p}`)
  add(query.floorMin, (p) => `floor >= ${p}`)
  add(query.floorMax, (p) => `floor <= ${p}`)
  add(query.floorsMin, (p) => `(fl IS NULL OR fl >= ${p})`)
  add(since, (p) => `date >= ${p}`)
  add(query.q?.trim().toLowerCase(), (p) => `strpos(lower(concat(name, ' ', note)), ${p}) > 0`)
  for (const flag of query.flags ?? []) conditions.push(FLAG_SQL[flag])

  const filter = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : ''
  return { sql: `FROM flat_cards${filter}`, values }
}

/** one page of flats */
export function select(query: FlatsQuery) {
  const { sql, values } = where(query)
  const direction = query.order === 'asc' ? 'ASC' : 'DESC'
  const limit = `$${values.push(query.limit)}`
  const offset = `$${values.push(query.offset)}`
  const text = `SELECT * ${sql} ORDER BY ${ORDER_BY[query.sort]} ${direction}, flat_no LIMIT ${limit} OFFSET ${offset}`
  return { text, values }
}
