import express from 'express'
const router = express.Router()
import {
  postNominees,
  renderNominees,
} from '../controllers/nominee.controller.js'
import checkVotingStatus from '../middlewares/nominee.middleware.js'

router.get('/', renderNominees)
router.post('/', checkVotingStatus, postNominees)

export default router
