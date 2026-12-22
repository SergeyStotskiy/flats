import { FLATS } from './data'
import type { Filters, Flat, Marks, View } from './types'

export const NO_FILTERS: Filters = {
  rooms: '',
  district: '',
  max: 95000,
  floorMin: 0,
  floorMax: 0,
  flMin: 0,
  days: 0,
  q: '',
  flags: [],
}

export const SORTS = [
  ['score:-1', 'Сначала лучшие'],
  ['price:1', 'Сначала дешёвые'],
  ['price:-1', 'Сначала дорогие'],
  ['pm:1', 'Дешевле за м²'],
  ['area:-1', 'Сначала просторные'],
  ['date:-1', 'Сначала новые'],
] as const

/** the filters that depend on what the user marked */
export function matchesMarks(d: Flat, f: Filters, marks: Marks, view: View) {
  const has = (flag: Filters['flags'][number]) => f.flags.includes(flag)
  const s = marks[d.id]?.s
  return (
    (!(has('fav') || view === 'fav') || s === 'fav') &&
    (!has('unseen') || !marks[d.id]?.v) &&
    (has('gone') || s !== 'no')
  )
}

export function findFlats(f: Filters, marks: Marks, view: View, sort: string) {
  const q = f.q.trim().toLowerCase()
  const has = (flag: Filters['flags'][number]) => f.flags.includes(flag)
  const since = f.days ? new Date(Date.now() - f.days * 864e5).toISOString().slice(0, 10) : ''
  const [key, dir] = sort.split(':') as ['score' | 'price' | 'pm' | 'area' | 'date', string]

  return FLATS.filter((d) => {
    return (
      d.price <= f.max &&
      (!f.district || d.district === f.district) &&
      d.floor >= f.floorMin &&
      (!f.floorMax || d.floor <= f.floorMax) &&
      // a building with an unknown number of floors is kept
      (!f.flMin || !d.fl || d.fl >= f.flMin) &&
      (!f.rooms || d.rooms === Number(f.rooms)) &&
      (['ren', 'gas', 'gen', 'brick'] as const).every((x) => !has(x) || d[x]) &&
      (!since || d.date >= since) &&
      (!has('raw') || d.raw) &&
      (!has('notlast') || !d.fl || d.floor < d.fl) &&
      (!has('geo') || d.geo) &&
      (!has('photos') || (d.photos?.length ?? 0) > 3) &&
      (!has('chk') || d.kind) &&
      matchesMarks(d, f, marks, view) &&
      (!q || `${d.name} ${d.note}`.toLowerCase().includes(q))
    )
  }).sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * Number(dir))
}
