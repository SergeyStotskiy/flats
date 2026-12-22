import { useEffect, useMemo, useState } from 'react'
import { fetchFlats, toParams } from './api'
import { API_URL } from './data'
import { findFlats, matchesMarks } from './filters'
import type { Filters, Flat, Marks, View } from './types'

/**
 * The flats to show. With the API it filters and sorts on the server, then applies the marks here.
 * `stale` is true while the answer for the current filters has not arrived.
 */
export function useFound(filters: Filters, marks: Marks, view: View, sort: string) {
  const query = API_URL ? toParams(filters, sort).toString() : ''
  const [answer, setAnswer] = useState<{ query: string; flats: Flat[]; error?: string }>({ query: '?', flats: [] })

  useEffect(() => {
    if (!API_URL) return
    const abort = new AbortController()
    fetchFlats(new URLSearchParams(query), abort.signal).then(
      (flats) => setAnswer({ query, flats }),
      (error: Error) => {
        if (!abort.signal.aborted) setAnswer({ query, flats: [], error: error.message })
      },
    )
    return () => abort.abort()
  }, [query])

  const found = useMemo(
    () =>
      API_URL
        ? answer.flats.filter((d) => matchesMarks(d, filters, marks, view))
        : findFlats(filters, marks, view, sort),
    [answer, filters, marks, view, sort],
  )
  return { found, stale: !!API_URL && answer.query !== query, error: answer.error }
}
