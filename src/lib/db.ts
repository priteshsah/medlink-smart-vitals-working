import { PrismaClient } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import path from 'node:path'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Sandbox deployment: Rust-free Prisma client (driver adapter) because the
// Prisma binary CDN is unreachable from this environment.
function makeClient() {
  const rel = (process.env.DATABASE_URL || 'file:../db/custom.db').replace(/^file:/, '')
  const abs = path.isAbsolute(rel) ? rel : path.resolve(process.cwd(), 'prisma', rel)
  const adapter = new PrismaLibSQL({ url: 'file:' + abs })
  return new PrismaClient({ adapter, log: ['error', 'warn'] })
}

export const db = globalForPrisma.prisma ?? makeClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
