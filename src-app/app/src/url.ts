import { FLATS } from './data'
import { NO_FILTERS, SORTS } from './filters'
import type { Filters, Flag, View } from './types'

// The page state lives in the query string, so reload, Back and shared links keep it.
export interface PageState {
  view: View
  filters: Filters
  sort: string
  /** flats shown in the map side panel */
  opened: string[]
}

const VIEWS: View[] = ['list', 'map', 'fav']
const FLAGS: Flag[] = ['ren', 'raw', 'gas', 'gen', 'brick', 'notlast', 'geo', 'photos', 'chk', 'fav', 'gone', 'unseen']
export const AGES = [7, 30, 90]

/** a whole floor number typed by hand; anything else means "any" */
const floorNo = (value: string | null) => {
  const n = Number(value)
  return value && Number.isInteger(n) && n >= 1 && n <= 99 ? n : 0
}

const pick = (value: string | null, list: number[]) => (list.includes(Number(value)) ? Number(value) : 0)

// Flat ids are listing addresses; the query gets only the listing number at the end.
const shortId = (id: string) =>
  id
    .match(/(?:-ID(\w+)\.html|(\d+)(?:\.html|\/)?)$/)
    ?.slice(1)
    .find(Boolean) ?? id

/** anything unknown in the address falls back to the default */
export function readUrl(): PageState {
  const p = new URLSearchParams(location.search)
  const view = VIEWS.find((v) => v === p.get('view')) ?? 'list'
  const rooms = p.get('rooms')
  const max = Number(p.get('max'))
  const flags = (p.get('with') ?? '').split(',')
  const fullId = new Map(FLATS.map((d) => [shortId(d.id), d.id]))
  return {
    view,
    sort: SORTS.find(([value]) => value === p.get('sort'))?.[0] ?? SORTS[0][0],
    filters: {
      rooms: rooms === '2' || rooms === '3' ? rooms : '',
      district: FLATS.find((d) => d.district === p.get('district'))?.district ?? '',
      max: Number.isInteger(max) && max >= 1000 && max <= 1e6 ? max : NO_FILTERS.max,
      floorMin: floorNo(p.get('floor_min')),
      floorMax: floorNo(p.get('floor_max')),
      flMin: floorNo(p.get('fl_min')),
      days: pick(p.get('days'), AGES),
      q: p.get('q') ?? '',
      flags: FLAGS.filter((f) => flags.includes(f)),
    },
    opened: view === 'map' ? p.getAll('flat').flatMap((short) => fullId.get(short) ?? []) : [],
  }
}

export function toQuery({ view, filters, sort, opened }: PageState) {
  const p = new URLSearchParams()
  if (view !== 'list') p.set('view', view)
  if (filters.rooms) p.set('rooms', filters.rooms)
  if (filters.district) p.set('district', filters.district)
  if (filters.max !== NO_FILTERS.max) p.set('max', String(filters.max))
  if (filters.floorMin) p.set('floor_min', String(filters.floorMin))
  if (filters.floorMax) p.set('floor_max', String(filters.floorMax))
  if (filters.flMin) p.set('fl_min', String(filters.flMin))
  if (filters.days) p.set('days', String(filters.days))
  if (filters.q) p.set('q', filters.q)
  if (filters.flags.length) p.set('with', filters.flags.join(','))
  if (sort !== SORTS[0][0]) p.set('sort', sort)
  if (view === 'map') for (const id of opened) p.append('flat', shortId(id))
  const query = p.toString()
  return query ? `?${query}` : ''
}
