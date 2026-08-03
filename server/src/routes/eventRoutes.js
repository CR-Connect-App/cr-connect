import express from 'express';
import { getEvents, createEvent, rsvpEvent } from '../controllers/eventController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getEvents);
router.post('/', requireCRorLR, upload.single('banner'), createEvent);
router.post('/:id/rsvp', rsvpEvent);

export default router;
