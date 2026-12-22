import type { Flat } from './types'

// a median of fewer flats says little
const MIN_FLATS = 5

/** median price per m² of each district */
export function districtMedians(flats: Pick<Flat, 'district' | 'pm'>[]) {
  const prices = new Map<string, number[]>()
  for (const { district, pm } of flats) {
    if (!district) continue
    const list = prices.get(district)
    if (list) list.push(pm)
    else prices.set(district, [pm])
  }
  const medians = new Map<string, number>()
  for (const [district, list] of prices) {
    if (list.length < MIN_FLATS) continue
    list.sort((a, b) => a - b)
    const middle = Math.floor(list.length / 2)
    medians.set(district, list.length % 2 ? list[middle] : (list[middle - 1] + list[middle]) / 2)
  }
  return medians
}

/** how the flat's price per m² compares with its district; null if there is nothing to compare with */
export function fromMedian(flat: Pick<Flat, 'district' | 'pm'>, medians: Map<string, number>) {
  const median = flat.district ? medians.get(flat.district) : undefined
  if (!median) return null
  const percent = Math.round((flat.pm / median - 1) * 100)
  if (!percent) return 'как в среднем по району'
  return `на ${Math.abs(percent)}% ${percent < 0 ? 'дешевле' : 'дороже'}, чем в среднем по району`
}

const relative = new Intl.RelativeTimeFormat('ru', { numeric: 'auto' })

/** "сегодня", "вчера", "5 дней назад"; date is YYYY-MM-DD */
export function listedAgo(date: string, now = Date.now()) {
  const today = new Date(now).toISOString().slice(0, 10)
  return relative.format(-Math.round((Date.parse(today) - Date.parse(date)) / 864e5), 'day')
}
