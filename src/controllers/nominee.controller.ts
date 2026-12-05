import type { Request, Response } from 'express'
import {
  createVote,
  getNominees,
  UsedTokenError,
} from '../services/nominee.services.js'
import { postNomineesSchema } from '../schemas/nominee.schema.js'
import { ZodError } from 'zod'
import type z from 'zod'

export const renderNominees = async (req: Request, res: Response) => {
  const nominees = await getNominees()
  return res.status(200).render('pages/nominees', {
    nominees,
    formData: {
      token: req.query.token || null,
      king: req.query.king || null,
      queen: req.query.queen || null,
      smart: req.query.smart || null,
      style: req.query.style || null,
      popular: req.query.popular || null,
      error: undefined,
    },
    layout: '../views/layouts/public.layout.ejs',
  })
}
export const postNominees = async (req: Request, res: Response) => {
  try {
    const result = postNomineesSchema.parse(req.body)
    await createVote(result)
    return res.redirect('/success')
  } catch (error) {
    if (error instanceof ZodError) {
      return returnNomineesWithError(res, {
        status: 400,
        formData: { ...req.body, error: error.issues.map((i) => i.message)[0] },
      })
    }
    if (error instanceof UsedTokenError) {
      return returnNomineesWithError(res, {
        status: 409,
        formData: { ...req.body, error: 'Token already used' },
      })
    }
    return returnNomineesWithError(res, {
      status: 500,
      formData: {
        ...req.body,
        error: 'An error occurred while processing your request.',
      },
    })
  }
}
// Helper function for rendering nominees page with error message
const returnNomineesWithError = async (
  res: Response,
  {
    status = 200,
    formData,
  }: {
    status: number
    formData: Record<
      keyof z.infer<typeof postNomineesSchema>,
      number | null
    > & { error: string | undefined }
  },
) => {
  const nominees = await getNominees()
  return res.status(status).render('pages/nominees', {
    nominees,
    formData,
    layout: '../views/layouts/public.layout.ejs',
  })
}
