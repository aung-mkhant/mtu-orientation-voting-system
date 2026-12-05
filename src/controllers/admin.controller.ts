import type { Request, Response } from 'express'
import {
  authenticateAdmin,
  getNomineesWithVotes,
} from '../services/admin.services.js'
import { getNomineesByCategory } from '../services/admin.services.js'
import { votes } from '../db/schema.js'

export const categoryMap = Object.freeze({
  king: votes.kingNomineeId,
  queen: votes.queenNomineeId,
  smart: votes.smartNomineeId,
  style: votes.styleNomineeId,
  popular: votes.popularNomineeId,
})
export const adminLogin = async (req: Request, res: Response) => {
  const { username, password } = req.body
  const authResult = await authenticateAdmin(username, password)
  if (!authResult) {
    return res.status(401).render('pages/admin/login', {
      error: 'Invalid username or password',
    })
  }
  res.cookie('token', authResult.token, { httpOnly: true })
  return res.redirect('/admin/dashboard')
}
export const renderDashboard = async (_req: Request, res: Response) => {
  const [kings, queens, smart, style, popular] = await Promise.all([
    getNomineesByCategory(categoryMap.king),
    getNomineesByCategory(categoryMap.queen),
    getNomineesByCategory(categoryMap.smart),
    getNomineesByCategory(categoryMap.style),
    getNomineesByCategory(categoryMap.popular),
  ])
  return res.render('pages/admin/dashboard', {
    layout: '../views/layouts/admin.layout.ejs',
    nominees: { kings, queens, smart, style, popular },
  })
}

export const handleNomineeCreation = (req: Request, res: Response) => {
  const { name } = req.body
  return res
    .status(200)
    .json({ message: `Nominee ${name} created successfully` })
}
export const renderNomineeCreationForm = async (
  _req: Request,
  res: Response,
) => {
  const nominees = await getNomineesWithVotes()
  return res.render('pages/admin/nominees/new', {
    layout: '../views/layouts/admin.layout.ejs',
    nominees,
  })
}
