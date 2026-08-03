import express from 'express';
import {
  getSubjects,
  createSubject,
  getNotes,
  uploadNote,
  reviewNote,
  trackDownload,
  toggleBookmark,
} from '../controllers/noteController.js';
import { protect, requireCRorLR, requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/subjects', getSubjects);
router.post('/subjects', requireAdmin, createSubject);

router.get('/', getNotes);
router.post('/', upload.single('file'), uploadNote);
router.post('/upload', upload.single('file'), uploadNote);
router.put('/:id/review', requireCRorLR, reviewNote);
router.post('/:id/download', trackDownload);
router.post('/bookmark', toggleBookmark);

export default router;
