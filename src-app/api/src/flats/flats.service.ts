import { Inject, Injectable } from '@nestjs/common'
import type pg from 'pg'
import { DB } from '../db.js'
import type { FlatsQuery } from './flats.query.js'
import { select, where } from './flats.sql.js'

@Injectable()
export class FlatsService {
  constructor(@Inject(DB) private readonly db: pg.Pool) {}

  /** total counts every match, items holds one page of them */
  async find(query: FlatsQuery) {
    const count = where(query)
    const [total, page] = await Promise.all([
      this.db.query(`SELECT count(*)::int AS total ${count.sql}`, count.values),
      this.db.query(select(query)),
    ])
    const items = page.rows.map(({ flat_no, ...flat }) => flat)
    return { total: total.rows[0].total as number, items }
  }
}
