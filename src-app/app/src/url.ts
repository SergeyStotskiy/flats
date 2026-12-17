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
const FLAGS: Flag[] = ['ren', 'gas', 'gen', 'brick', 'chk', 'fav', 'gone']
const PRICES = [75000, 65000, 55000, 45000]

// Flat ids are listing addresses; the query gets only the listing number at the end.
const shortId = (id: string) => id.match(/(?:-ID(\w+)\.html|(\d+)(?:\.html|\/)?)$/)?.slice(1).find(Boolean) ?? id
const fullId = new Map(FLATS.map((d) => [shortId(d.id), d.id]))

/** anything unknown in the address falls back to the default */
export function readUrl(): PageState {
  const p = new URLSearchParams(location.search)
  const view = VIEWS.find((v) => v === p.get('view')) ?? 'list'
  const rooms = p.get('rooms')
  const max = Number(p.get('max'))
  const flags = (p.get('with') ?? '').split(',')
  return {
    view,
    sort: SORTS.find(([value]) => value === p.get('sort'))?.[0] ?? SORTS[0][0],
    filters: {
      rooms: rooms === '2' || rooms === '3' ? rooms : '',
      max: PRICES.includes(max) ? max : NO_FILTERS.max,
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
  if (filters.max !== NO_FILTERS.max) p.set('max', String(filters.max))
  if (filters.q) p.set('q', filters.q)
  if (filters.flags.length) p.set('with', filters.flags.join(','))
  if (sort !== SORTS[0][0]) p.set('sort', sort)
  if (view === 'map') opened.forEach((id) => p.append('flat', shortId(id)))
  const query = p.toString()
  return query ? `?${query}` : ''
}
