import express from 'express';
import { getPolls, createPoll, votePoll } from '../controllers/pollController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getPolls);
router.post('/', requireCRorLR, createPoll);
router.post('/:id/vote', votePoll);

export default router;
