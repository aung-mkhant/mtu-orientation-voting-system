import db from '../db/index.js'
import { nominees, votes } from '../db/schema.js'
import { STATIC_URL } from '../config/config.js'
import type z from 'zod'
import type { postNomineesSchema } from '../schemas/nominee.schema.js'

// Attach image path to each nominee
export const withImagePath = (nominee: typeof nominees.$inferSelect) => ({
  ...nominee,
  imagePath: nominee.gender
    ? `${STATIC_URL}/${nominee.gender.toLowerCase() === 'male' ? 'males' : 'females'}/${nominee.number}.jpg`
    : null,
})
export const getNominees = async () => {
  const nominees = await db.query.nominees.findMany()
  const nomineesWithImagePath = nominees.map((nominee) =>
    withImagePath(nominee),
  )
  return nomineesWithImagePath
}
export class UsedTokenError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UsedTokenError'
  }
}
export const createVote = async (
  voteData: z.infer<typeof postNomineesSchema>,
) => {
  const [inserted] = await db
    .insert(votes)
    .values({
      id: voteData.token,
      kingNomineeId: voteData.king,
      queenNomineeId: voteData.queen,
      smartNomineeId: voteData.smart,
      styleNomineeId: voteData.style,
      popularNomineeId: voteData.popular,
    })
    .onConflictDoNothing({ target: votes.id })
    .returning({ token: votes.id })
  if (!inserted) throw new UsedTokenError('Token already used')
  return inserted
}
