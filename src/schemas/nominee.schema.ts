import * as z from 'zod'

export const postNomineesSchema = z.object({
  king: z.coerce.number().positive('Invalid selection'),
  queen: z.coerce.number().positive('Invalid selection'),
  smart: z.coerce.number().positive('Invalid selection'),
  style: z.coerce.number().positive('Invalid selection'),
  popular: z.coerce.number().positive('Invalid selection'),
  token: z.string().min(10, { message: 'Token is required' }),
})
