import { admins } from '../db/schema.js'
import { nominees, votes } from '../db/schema.js'
import db from '../db/index.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../config/config.js'
import { eq, count, desc, isNotNull, sql, and, or, asc } from 'drizzle-orm'
import type { PgColumn } from 'drizzle-orm/pg-core'

export const authenticateAdmin = async (username: string, password: string) => {
  const admin = await getAdminByUsername(username)
  if (!admin) return null
  const isMatch = await bcrypt.compare(password, admin.password)
  if (!isMatch) return null
  const token = jwt.sign({ userId: admin.id }, JWT_SECRET!, {
    expiresIn: '1h',
  })
  const { password: _password, ...safeAdmin } = admin
  return { admin: safeAdmin, token }
}
export const getAdminByUsername = async (username: string) => {
  const [admin] = await db
    .select()
    .from(admins)
    .where(eq(admins.username, username))
    .limit(1)
  return admin
}
export const getNomineesByCategory = async (nomineeColumn: PgColumn) => {
  const voteCountExpr = count(nomineeColumn).as('votes')
  const rankExpr =
    sql<number>`rank() over (order by ${count(nomineeColumn)} desc)`.as('rnk')
  const ranked = await db
    .select({
      nomineeId: nomineeColumn,
      name: nominees.name,
      number: nominees.number,
      major: nominees.major,
      votes: voteCountExpr,
      rnk: rankExpr,
    })
    .from(votes)
    .leftJoin(nominees, eq(nomineeColumn, nominees.id))
    .where(isNotNull(nomineeColumn))
    .groupBy(nomineeColumn, nominees.name, nominees.number, nominees.major)
    .orderBy(desc(count(nomineeColumn)))
    .as('ranked')
  return await db
    .select({
      nomineeId: ranked.nomineeId,
      name: ranked.name,
      number: ranked.number,
      major: ranked.major,
      votes: ranked.votes,
    })
    .from(ranked)
    .where(and(isNotNull(ranked.nomineeId), eq(ranked.rnk, 1)))
}
export const getNomineesWithVotes = async () => {
  return await db
    .select({
      id: nominees.id,
      name: nominees.name,
      number: nominees.number,
      gender: nominees.gender,
      title: nominees.title,
      major: nominees.major,
      kingVotes: sql<number>`count(case when ${votes.kingNomineeId} = ${nominees.id} then 1 end)::int`,
      queenVotes: sql<number>`count(case when ${votes.queenNomineeId} = ${nominees.id} then 1 end)::int`,
      smartVotes: sql<number>`count(case when ${votes.smartNomineeId} = ${nominees.id} then 1 end)::int`,
      styleVotes: sql<number>`count(case when ${votes.styleNomineeId} = ${nominees.id} then 1 end)::int`,
      popularVotes: sql<number>`count(case when ${votes.popularNomineeId} = ${nominees.id} then 1 end)::int`,
    })
    .from(nominees)
    .leftJoin(
      votes,
      or(
        eq(nominees.id, votes.kingNomineeId),
        eq(nominees.id, votes.queenNomineeId),
        eq(nominees.id, votes.smartNomineeId),
        eq(nominees.id, votes.styleNomineeId),
        eq(nominees.id, votes.popularNomineeId),
      ),
    )
    .groupBy(
      nominees.id,
      nominees.name,
      nominees.number,
      nominees.gender,
      nominees.title,
      nominees.major,
    )
    .orderBy(asc(nominees.gender), asc(nominees.number))
}
