import type { Filters, Flag, Flat } from './types'

const PAGE = 500
// these depend on the marks, which stay in the browser until there are accounts
const LOCAL: Flag[] = ['fav', 'gone', 'unseen']

/** the query of GET /flats for the current filters and sort */
export function toParams(f: Filters, sort: string) {
  const [key, dir] = sort.split(':')
  const p = new URLSearchParams({ sort: key, order: dir === '1' ? 'asc' : 'desc', maxPrice: String(f.max) })
  if (f.rooms) p.set('rooms', f.rooms)
  if (f.district) p.set('district', f.district)
  if (f.floorMin) p.set('floorMin', String(f.floorMin))
  if (f.floorMax) p.set('floorMax', String(f.floorMax))
  if (f.flMin) p.set('floorsMin', String(f.flMin))
  if (f.days) p.set('days', String(f.days))
  if (f.q.trim()) p.set('q', f.q.trim())
  const flags = f.flags.filter((x) => !LOCAL.includes(x))
  if (flags.length) p.set('flags', flags.join(','))
  return p
}

/** every match: the map needs all of them, so the pages are read one after another */
export async function fetchFlats(params: URLSearchParams, signal?: AbortSignal, base = import.meta.env.VITE_API_URL) {
  const flats: Flat[] = []
  let total = 0
  do {
    const query = new URLSearchParams(params)
    query.set('limit', String(PAGE))
    query.set('offset', String(flats.length))
    const response = await fetch(`${base}/flats?${query}`, { signal })
    if (!response.ok) throw new Error(`API: ${response.status}`)
    const page: { total: number; items: Flat[] } = await response.json()
    total = page.total
    if (!page.items.length) break
    flats.push(...page.items)
  } while (flats.length < total)
  return flats
}
