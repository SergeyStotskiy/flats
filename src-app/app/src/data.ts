import photos from '../../photos.json'
import raw from '../../data.json'
import texts from '../../texts.json'
import type { Flat } from './types'

const extra = photos as Record<string, { photos: string[]; gone?: boolean }>

// listings the sites have removed are left out
export const FLATS = (raw as unknown as Flat[])
  .filter((d) => !extra[d.id]?.gone)
  .map((d) => ({
  ...d,
  ...extra[d.id],
  text: (texts as Record<string, string>)[d.id],
  pm: Math.round(d.price / d.area),
}))

export const byId = new Map(FLATS.map((d) => [d.id, d]))

export const site = (url: string) =>
  url.includes('olx.') ? 'OLX' : url.includes('rem.ua') ? 'REM.ua' : url.includes('ria') ? 'DOM.RIA' : 'rieltor.ua'

export const money = (n: number) => `${n.toLocaleString('ru')} $`
