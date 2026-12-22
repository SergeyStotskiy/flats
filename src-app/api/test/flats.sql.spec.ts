import { FlatsQuery } from '../src/flats/flats.query.js'
import { select, where } from '../src/flats/flats.sql.js'

const query = (part: Partial<FlatsQuery>) => Object.assign(new FlatsQuery(), part)

describe('building the SQL', () => {
  it('passes user input only as parameters', () => {
    const { sql, values } = where(query({ q: "  '; DROP TABLE flats; -- ", maxPrice: 60000 }))
    expect(sql).not.toContain('DROP')
    expect(values).toEqual([60000, "'; drop table flats; --"])
  })

  it('counts days back from now', () => {
    expect(where(query({ days: 7 }), Date.parse('2026-12-22T12:00:00Z')).values).toEqual(['2026-12-15'])
  })

  it('has no price limit unless asked', () => {
    expect(where(query({})).sql).not.toContain('price <=')
  })

  it('sorts by score, best first, with a stable order', () => {
    expect(select(query({})).text).toContain('ORDER BY score DESC, flat_no')
  })
})
