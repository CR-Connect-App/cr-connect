import express from 'express';
import {
  getSubjects,
  createSubject,
  getNotes,
  uploadNote,
  reviewNote,
  trackDownload,
  toggleBookmark,
  updateNote,
  deleteNote,
  togglePinNote,
} from '../controllers/noteController.js';
import { protect, requireCRorLR, requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.get('/subjects', getSubjects);
router.post('/subjects', requireAdmin, createSubject);

router.get('/', getNotes);
router.post('/', requireCRorLR, upload.single('file'), uploadNote);
router.post('/upload', requireCRorLR, upload.single('file'), uploadNote);
router.put('/:id/review', requireCRorLR, reviewNote);
router.put('/:id', requireCRorLR, updateNote);
router.delete('/:id', requireCRorLR, deleteNote);
router.put('/:id/pin', requireCRorLR, togglePinNote);
router.post('/:id/download', trackDownload);
router.post('/bookmark', toggleBookmark);

export default router;
