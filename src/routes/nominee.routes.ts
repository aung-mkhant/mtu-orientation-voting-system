import express from 'express'
const router = express.Router()
import { postNominees, renderNominees } from '../controllers/nominee.controller.js'

router.get('/', renderNominees)
router.post('/', postNominees)

export default router
