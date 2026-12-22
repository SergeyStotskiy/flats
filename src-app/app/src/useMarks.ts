import { useEffect, useState } from 'react'
import type { Mark, Marks } from './types'

// Same key as the previous page, so saved marks and notes are kept.
const KEY = 'odesa-flats'

function load(): Marks {
  try {
    const marks = (JSON.parse(localStorage.getItem(KEY) ?? '{}') || {}) as Record<
      string,
      Omit<Mark, 's'> & { s?: string }
    >
    for (const m of Object.values(marks))
      if (m.s === 'seen') {
        m.c = 1
        m.s = ''
      }
    return marks as Marks
  } catch {
    return {}
  }
}

export function useMarks() {
  const [marks, setMarks] = useState<Marks>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(marks))
    } catch {
      // private mode or full storage: marks live until the page is closed
    }
  }, [marks])

  const update = (id: string, patch: Mark) => setMarks((all) => ({ ...all, [id]: { ...all[id], ...patch } }))

  return [marks, update] as const
}
