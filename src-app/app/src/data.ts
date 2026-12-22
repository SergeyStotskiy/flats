import raw from '../../data.json'
import photos from '../../photos.json'
import texts from '../../texts.json'
import { fetchFlats } from './api'
import type { Flat } from './types'

const extra = photos as Record<string, { photos: string[]; gone?: boolean }>

/** set for `npm run dev:api`; without it the page carries its own data */
export const API_URL: string | undefined = import.meta.env.VITE_API_URL

// filled once, before the first render
export const FLATS: Flat[] = []
export const byId = new Map<string, Flat>()

function fill(flats: Flat[]) {
  for (const d of flats) {
    FLATS.push(d)
    byId.set(d.id, d)
  }
}

// listings the sites have removed are left out
if (!API_URL)
  fill(
    (raw as unknown as Flat[])
      .filter((d) => !extra[d.id]?.gone)
      .map((d) => ({
        ...d,
        ...extra[d.id],
        text: (texts as Record<string, string>)[d.id],
        pm: Math.round(d.price / d.area),
        district: d.name.match(/\[([^\]]*)\]\s*$/)?.[1] ?? null,
      })),
  )

export async function loadFlats() {
  if (API_URL) fill(await fetchFlats(new URLSearchParams()))
}

export const site = (url: string) =>
  url.includes('olx.') ? 'OLX' : url.includes('rem.ua') ? 'REM.ua' : url.includes('ria') ? 'DOM.RIA' : 'rieltor.ua'

export const money = (n: number) => `${n.toLocaleString('ru')} $`
