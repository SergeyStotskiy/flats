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

/** What the user marked: s = favourite or removed, c = called, t = note. */
export interface Mark {
  s?: '' | 'fav' | 'no'
  c?: number
  t?: string
}

export type Marks = Record<string, Mark>
export type View = 'list' | 'map' | 'fav'
export type Flag = 'ren' | 'gas' | 'gen' | 'brick' | 'chk' | 'fav' | 'gone'

export interface Filters {
  rooms: '' | '2' | '3'
  max: number
  q: string
  flags: Flag[]
}
