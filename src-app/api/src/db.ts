import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Global, Inject, Module, OnModuleDestroy } from '@nestjs/common'
import pg from 'pg'

export const DB = Symbol('DB')

// the same .env as Docker Compose; variables already set win
const envFile = fileURLToPath(new URL('../../.env', import.meta.url))

function createPool() {
  if (existsSync(envFile)) process.loadEnvFile(envFile)
  return new pg.Pool({
    host: process.env.POSTGRES_HOST ?? '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT ?? 5432),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  })
}

/** one connection pool for the whole application */
@Global()
@Module({ providers: [{ provide: DB, useFactory: createPool }], exports: [DB] })
export class DbModule implements OnModuleDestroy {
  constructor(@Inject(DB) private readonly pool: pg.Pool) {}

  async onModuleDestroy() {
    await this.pool.end()
  }
}
