import express from 'express';
import {
  getAnnouncements,
  createAnnouncement,
  togglePinAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcementController.js';
import { protect, requireCRorLR } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/', getAnnouncements);
router.post('/', requireCRorLR, upload.array('attachments', 5), createAnnouncement);
router.put('/:id/pin', requireCRorLR, togglePinAnnouncement);
router.delete('/:id', requireCRorLR, deleteAnnouncement);

export default router;
