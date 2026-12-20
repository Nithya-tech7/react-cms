import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../generated/prisma/client.js'
import { env } from './env.js'

const dbUrl = new URL(env.DATABASE_URL)

const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  port: Number(dbUrl.port || 3306),
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  database: dbUrl.pathname.slice(1),
  connectionLimit: 5,
  allowPublicKeyRetrieval: true,
  // Cloud databases (TiDB Cloud) need an encrypted connection. Their URL ends with
  // ?sslaccept=strict, which Prisma's migrate command understands too.
  ssl: dbUrl.searchParams.has('sslaccept') ? { rejectUnauthorized: true } : undefined,
})

export const prisma = new PrismaClient({ adapter })