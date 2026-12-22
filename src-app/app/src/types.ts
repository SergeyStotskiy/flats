export interface Flat {
  id: string
  price: number
  area: number
  pm: number
  k: number | null
  floor: number
  fl: number | null
  rooms: number
  date: string
  name: string
  district: string | null
  urls: string[]
  score: number
  why: string
  note: string
  kind: '' | 'ok' | 'bad'
  pick: boolean
  ren: boolean
  gas: boolean
  gen: boolean
  brick: boolean
  raw: boolean
  /** latitude, longitude, "approximate" flag */
  geo: [number, number, number?] | null
  photos?: string[]
  /** the seller's description */
  text?: string
  gone?: boolean
}

/** What the user marked: s = favourite or removed, c = called, v = already looked at, t = note. */
export interface Mark {
  s?: '' | 'fav' | 'no'
  c?: number
  v?: number
  t?: string
}

export type Marks = Record<string, Mark>
export type View = 'list' | 'map' | 'fav'
export type Flag =
  'ren' | 'gas' | 'gen' | 'brick' | 'raw' | 'notlast' | 'geo' | 'photos' | 'chk' | 'fav' | 'gone' | 'unseen'

export interface Filters {
  rooms: '' | '2' | '3'
  /** '' = any */
  district: string
  max: number
  /** flat floor range, 0 = any */
  floorMin: number
  floorMax: number
  /** fewest floors in the building, 0 = any */
  flMin: number
  /** listed within the last N days, 0 = any */
  days: number
  q: string
  flags: Flag[]
}
